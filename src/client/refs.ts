/**
 * MindGraph reference model + codec. A "reference" is a link from the
 * composer draft back to a canvas node (whole node) or a line range inside
 * a node (paragraph selection). The `ref` string is self-contained JSON
 * (encodeURIComponent'd) so the reference codec can render the model text
 * without session state — the canvas snapshot lives inside the ref at
 * insertion time.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { InputTriggerSource, ReferenceInsert } from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import { shortIdOf } from './node-tag.ts'

/**
 * A canvas reference target.
 * `startLine` undefined means "whole node"; otherwise [startLine, endLine]
 * is the 1-based inclusive paragraph range the reference pinned.
 */
export interface MindRef {
  /** Canvas node id (ReactFlow node id, e.g. `node-...`). */
  nodeId: string
  /** Node label at insertion time (navigable fallback). */
  label: string
  /** Node content revision captured at reference time (snapshot id). */
  revision?: number
  /** 1-based inclusive first pinned line. Absent = whole node. */
  startLine?: number
  /** 1-based inclusive last pinned line. Absent = whole node. */
  endLine?: number
  /** The exact selected text (paragraph refs only). */
  text?: string
}

/** Source name under which the reference codec is registered. */
export const MINDGRAPH_REF_SOURCE = 'mindgraph'

const REF_PREFIX = 'mg:'

/** Encode a MindRef into the opaque `ref` string carried by a chip. */
export function encodeRef(ref: MindRef): string {
  return REF_PREFIX + encodeURIComponent(JSON.stringify(ref))
}

/** Decode a chip's `ref` string back into a MindRef. */
export function decodeRef(ref: string): MindRef | undefined {
  if (!ref.startsWith(REF_PREFIX)) return undefined
  try {
    const parsed = JSON.parse(decodeURIComponent(ref.slice(REF_PREFIX.length))) as Partial<MindRef>
    if (typeof parsed.nodeId !== 'string') return undefined
    return {
      nodeId: parsed.nodeId,
      label: typeof parsed.label === 'string' ? parsed.label : '',
      ...(typeof parsed.revision === 'number' ? { revision: parsed.revision } : {}),
      ...(typeof parsed.startLine === 'number' ? { startLine: parsed.startLine } : {}),
      ...(typeof parsed.endLine === 'number' ? { endLine: parsed.endLine } : {}),
      ...(typeof parsed.text === 'string' ? { text: parsed.text } : {}),
    }
  } catch {
    return undefined
  }
}

/** Truncate a string for chip display, keeping the head + tail. */
function clip(text: string, max = 24): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  return `${flat.slice(0, max - 1)}…`
}

/**
 * Infer a node's display title from its markdown body: the first `#` heading,
 * or '未命名' when the body has none. Nodes have no separate label row — the
 * title lives in the markdown.
 */
export function headingOf(lines: readonly string[] | undefined): string {
  for (const line of lines ?? []) {
    const match = line.match(/^\s*#{1,6}\s+(.*)$/)
    if (match && match[1]?.trim()) return match[1].trim()
  }
  return '未命名'
}

/** Human-readable label shown on the chip. */
export function refLabel(ref: MindRef): string {
  const name = ref.label.trim() || '未命名'
  if (ref.startLine !== undefined) return `${name}·${ref.startLine}`
  return name
}

/** Clipboard / persistence projection of one reference. */
export function refClipboardText(ref: MindRef): string {
  const name = ref.label.trim() || '未命名'
  if (ref.startLine !== undefined && ref.text) {
    return `${name}:${ref.startLine} ${clip(ref.text, 40)}`
  }
  return name
}

/**
 * Remove the draft's reference chips from its clipboard projection, leaving
 * the typed question. A canvas ask that continues the official conversation
 * sends only what the user wrote (the transcript already holds the block the
 * chip pointed at), not the chip's protocol text.
 * @param draft - the composer's clipboard-text projection.
 * @param occurrences - the draft's chips, in clipboard-text coordinates.
 * @returns the draft without canvas reference chips.
 */
export function stripReferenceChips(
  draft: string,
  occurrences: readonly { readonly source: string; readonly offset: number; readonly length: number }[],
): string {
  const spans = occurrences
    .filter(occurrence => occurrence.source === MINDGRAPH_REF_SOURCE)
    .map(occurrence => ({ start: occurrence.offset, end: occurrence.offset + occurrence.length }))
    // Right to left: removing a later span never invalidates an earlier offset.
    .sort((a, b) => b.start - a.start)
  let text = draft
  for (const span of spans) {
    if (span.start < 0 || span.end > text.length || span.end <= span.start) continue
    text = text.slice(0, span.start) + text.slice(span.end)
  }
  return text.replace(/[ \t]{2,}/gu, ' ').replace(/\n{3,}/gu, '\n\n').trim()
}

/** Compose the model-facing reference source. Protocol text, not UI copy:
      the ask loop round-trips it to the model and the canvas re-renders the
      same token as a jump chip, so it stays identical in every locale. */
function formatRefSource(ref: MindRef): string {
  const shortId = shortIdOf(ref.nodeId)
  const rev = ref.revision !== undefined && ref.revision > 0 ? ` @v${ref.revision}` : ''
  if (ref.startLine !== undefined) {
    const range = ref.endLine !== undefined && ref.endLine > ref.startLine
      ? `${ref.startLine}-${ref.endLine}`
      : String(ref.startLine)
    const content = ref.text ? `: ${ref.text.trim()}` : ''
    return `[[画布节点 ${shortId}${rev} 第${range}行] ${ref.label.trim() || '画布节点'}${content}]`
  }
  return `[[画布节点 ${shortId}${rev}] ${ref.label.trim() || '画布节点'}]`
}

/** The model-form text handed to the LLM at submission. Emits the node-tag
      label syntax (short id + optional revision + line range) so the AI can
      mirror it in answers, and the canvas renders it back as a jump chip. */
export function refModelText(ref: MindRef): string {
  return formatRefSource(ref)
}

/** Build a ReferenceInsert (composer chip payload) from a MindRef. */
export function buildReferenceInsert(ref: MindRef): ReferenceInsert {
  return {
    source: MINDGRAPH_REF_SOURCE,
    ref: encodeRef(ref),
    label: refLabel(ref),
    appearance: 'session',
    clipboardText: refClipboardText(ref),
  }
}

/** Reference codec / source registration (root ctx, once per plugin). */
export function registerMindGraphReferenceSource(ctx: ClientContext): void {
  const source: InputTriggerSource = {
    trigger: '/',
    name: MINDGRAPH_REF_SOURCE,
    // No candidates: this source only provides the codec for chips that
    // were inserted from the canvas. It deliberately has no menu entry.
    candidates: async () => [],
    onPick: () => undefined,
    codec: {
      clipboardText: (ref) => {
        const parsed = decodeRef(ref)
        return parsed ? refClipboardText(parsed) : ref
      },
      serialize: (ref) => {
        const parsed = decodeRef(ref)
        if (!parsed) return Promise.resolve(ref)
        return Promise.resolve(refModelText(parsed))
      },
    },
  }
  ctx.effect(() => ctx.inputTriggers.registerSource(source), 'dsh-mindgraph: reference codec')
}
