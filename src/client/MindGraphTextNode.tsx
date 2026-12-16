/**
 * DSH-style text node: a card with markdown content and one source handle
 * pair per rendered block (handle-p-left-N / handle-p-right-N) so the AI can
 * connect to a specific paragraph. The title lives in the markdown body as
 * the first # heading — there is no separate label row. Lifting a text
 * selection inside the content pushes a NodeSelection to the canvas
 * (reference insert); AI nodes render a thinking timeline recovered from
 * their persisted steps.
 */
import { Fragment, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Handle, Position, useReactFlow, useStore, type NodeProps } from 'reactflow'
import {
  Menu,
  MenuSurface,
  Switch,
  parseGfm,
  createReferenceTargets,
  collectReferenceTargets,
  type MarkdownRenderContext,
  type MenuEntry,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { Root } from 'mdast'
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react'
import type { AIReportStep, MindNodeData, MindNodeFlowPart } from '../types.ts'
import { useMindGraphLocale } from './locale-context.ts'
import { useMindGraphNode } from './node-context.tsx'
import { scanNodeTags, resolveShortId, tagLabel } from './node-tag.ts'
import { blockKind, leadingQuestion } from './node-output.ts'
import { nodeActionLabel, nodeActions } from './node-actions.ts'
import { MarkdownBlock, ProcessGroup, QuestionHead, type Block } from './NodeFlow.tsx'
import type { AskStep } from './graph-api.ts'

interface TextNodeData extends MindNodeData {
  width?: number
  /** UI content string (server `lines` joined by newline). */
  content?: string
  /** AI reasoning steps (UI-side mirror, saved into data.ai on demand). */
  steps?: AskStep[]
  /** True on the provisional streaming node while `/ask` is producing.
      The node never persists — the host materializes a real ai-response
      node on settle and reloadGraph swaps the document. */
  streaming?: boolean
  /** Set once a run settles with an error; the provisional node keeps the
      failure visible (streaming:false then). */
  terminal?: boolean
}

const NODE_MIN_WIDTH = 240
const NODE_MAX_WIDTH = 1200

/** User-selectable card background colors for the node settings popover. */
const BG_OPTIONS = [
  '#272729', // default card
  '#3b2f2f', // warm brick
  '#2f3b3b', // teal slate
  '#34343f', // indigo slate
  '#3b3b2f', // olive
  '#4a3140', // plum
]

function IconPencil({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  )
}

function IconCopy({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function IconGear({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}

/** Footer of the node settings popover: snapshot the card's current lines as a
    new revision (idempotent on the host), show how that went, and offer the
    reset link while any presentation override is in effect. */
function SettingsFooter({ nodeId, lines, customised, onReset }: {
  nodeId: string
  lines: string[]
  customised: boolean
  onReset: () => void
}) {
  const t = useMindGraphLocale()
  const canvas = useMindGraphNode()
  const [outcome, setOutcome] = useState<'idle' | 'saved' | 'failed'>('idle')
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  // Success is an acknowledgement, not state: clear it so the panel does not
  // keep a stale "saved vN" line under the next edit.
  useEffect(() => {
    if (outcome !== 'saved') return
    const timer = setTimeout(() => setOutcome('idle'), 2600)
    return () => clearTimeout(timer)
  }, [outcome])
  const save = () => {
    setBusy(true)
    setOutcome('idle')
    canvas.saveNodeVersion(nodeId, lines)
      .then((next) => { setRevision(next); setOutcome('saved') })
      .catch(() => setOutcome('failed'))
      .finally(() => setBusy(false))
  }
  return (
    <>
      <div className="mg-node-settings-footer">
        <button type="button" className="mg-node-settings-link" disabled={busy} onClick={save}>
          {t('node.settings.saveVersion')}
        </button>
        {customised && (
          <button type="button" className="mg-node-settings-link mg-node-settings-link-danger" onClick={onReset}>
            {t('node.settings.reset')}
          </button>
        )}
      </div>
      {outcome !== 'idle' && (
        <div className="mg-node-settings-status" data-tone={outcome}>
          {outcome === 'saved'
            ? t('node.settings.versionSaved', { revision })
            : t('node.settings.versionFail')}
        </div>
      )}
    </>
  )
}

/** A non-text body part: the rows that interleave with markdown blocks. */
type FlowRow = Exclude<MindNodeFlowPart, { kind: 'text' }>

/** Line range a tag/jump highlight covers; an absent start means whole card. */
interface HighlightRange {
  readonly startLine?: number
  readonly endLine?: number
}

/** Whether a block's first line falls inside the highlight range. */
function inHighlight(block: Block, highlight: HighlightRange | null): boolean {
  if (highlight === null) return false
  if (highlight.startLine === undefined) return true
  return block.startLine >= highlight.startLine
    && block.startLine <= (highlight.endLine ?? highlight.startLine)
}

/**
 * Normalize the two process shapes (live ask steps / persisted transcript
 * report steps) into ordered body rows.
 * @param steps - `data.steps`, `data.thinking`, or `ai.steps`, in precedence order.
 * @returns reasoning and tool rows in transcript order; successful tool
 *   results are dropped (the invocation row already represents them).
 */
function stepsToFlowParts(steps: readonly AskStep[] | readonly AIReportStep[] | undefined): FlowRow[] {
  if (steps === undefined) return []
  const rows: FlowRow[] = []
  for (const step of steps) {
    if ('kind' in step) {
      if (step.kind === 'thought') {
        const text = step.text ?? ''
        if (text.trim().length > 0) rows.push({ kind: 'reasoning', text })
      } else if (step.kind === 'tool_call') {
        rows.push({
          kind: 'tool',
          name: step.name ?? '',
          label: step.args ?? '',
          status: step.ok === true ? 'done' : 'running',
          ...(step.body === undefined ? {} : { body: step.body }),
        })
      } else if (step.kind === 'tool_result' && step.ok !== true) {
        rows.push({ kind: 'tool', name: step.name ?? '', label: step.summary ?? '', status: 'error' })
      }
    } else if (step.tool !== undefined) {
      rows.push({
        kind: 'tool',
        name: step.tool,
        label: step.label,
        status: step.status === 'error' ? 'error' : step.status === 'running' ? 'running' : 'done',
      })
    } else if (step.label.trim().length > 0) {
      rows.push({ kind: 'reasoning', text: step.label })
    }
  }
  return rows
}

export const MindGraphTextNode = memo(function MindGraphTextNode({ data, selected, id }: NodeProps<TextNodeData>) {
  const t = useMindGraphLocale()
  const canvas = useMindGraphNode()
  /** Conversation materialization marks nodes immutable: they render without
      an editor and the canvas offers "clone" instead of in-place editing. */
  const isReadonly = data.readonly === true
  const isMainline = data.mainline === true
  /** A streaming ask/answer preview is host-owned until it settles. */
  const isStreaming = data.streaming === true
  /** What may be done to this block: official transcript mirror, canvas
      conversation card, or plain note. */
  const kind = blockKind(data)
  /** Tag/jump highlight targeting this node (whole-card flash when null range). */
  const nodeHighlight = canvas.highlight !== null && canvas.highlight.nodeId === id
    ? canvas.highlight
    : null
  /** Node settings popover (background / font size / thinking toggle). */
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsRef = useRef<HTMLDivElement>(null)

  /** Close the settings popover when clicking anything that is not the
      popover itself — the node body, other nodes, or the pane all dismiss
      it. (The gear toggle already flips it, so an outside click only ever
      closes.) */
  useEffect(() => {
    if (!settingsOpen) return
    const onDocPointerDown = (e: MouseEvent) => {
      const panel = settingsRef.current
      if (panel && panel.contains(e.target as Node)) return
      setSettingsOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false)
    }
    document.addEventListener('mousedown', onDocPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [settingsOpen])
  const [width, setWidth] = useState(data.width ?? canvas.defaultWidth)
  /** Double-click editing: a modal textarea over the rendered markdown. */
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const contentRef = useRef<HTMLDivElement>(null)
  const nodeRef = useRef<HTMLDivElement>(null)
  /**
   * The card's painted hairline, measured rather than assumed: the browser
   * inflates a sub-pixel border at some device scales, and the floating
   * controls straddle that edge — they need the frame actually drawn to keep
   * their top and right margins equal.
   */
  const [frame, setFrame] = useState(0)
  useLayoutEffect(() => {
    const element = nodeRef.current
    if (element === null) return
    setFrame((element.offsetWidth - element.clientWidth) / 2)
  }, [])
  /** Press point of the current text drag (manual selection bookkeeping). */
  const selectAnchorRef = useRef<{ node: Node; offset: number } | null>(null)
  /** Drag direction of the most recent text drag, set on mouseup by the
      mousedown closure and read by handleMouseUp when lifting a selection. */
  const dragDirRef = useRef<'down' | 'up'>('down')
  const editingRef = useRef<boolean>(false)
  editingRef.current = editing
  /**
   * User-set textarea height in screen pixels — survives zoom changes so a
   * manually enlarged editor is never re-clamped smaller on zoom-in. The
   * textarea lives inside the reactflow viewport whose transform scales CSS
   * px by zoom, so the style height must be ref/zoom to keep the visual
   * height constant at `ref` regardless of zoom.
   */
  const editHeightRef = useRef(0)
  const rf = useReactFlow()
  /** Live viewport zoom — the textarea height (in CSS px inside the zoomed
      viewport) must be divided by zoom so it never exceeds the screen. */
  const zoom = useStore(s => s.transform[2])
  // `type` is the UI-visible node type: ReactFlow registers every node as
  // 'text', but the server type lives in data.type / data.ai presence.
  const isAI = data.type === 'ai-response' || data.ai?.question !== undefined

  // Content renders straight from server data — no local edit buffer. The
  // title lives in the markdown body (first # heading), not in a separate
  // label field.
  const content = data.content ?? ''
  /** Ask-loop cards keep their prompt outside `lines`. */
  const askQuestion = data.ai?.question !== undefined && data.ai.question.length > 0
    ? data.ai.question
    : undefined
  /**
   * A merged transcript card renders the user question as a leading markdown
   * blockquote in its own lines. That quote is presentation, not answer body:
   * detect it so the card can show the question header instead and start the
   * paragraph handles at the answer. Ask cards never have it (their prompt is
   * separate), so their answer may open with a blockquote of its own.
   */
  const quote = useMemo(() => {
    if (data.ai !== undefined) return undefined
    const transcript = data.source?.role === 'assistant' || data.question !== undefined
    return transcript ? leadingQuestion(content.split('\n')) : undefined
  }, [content, data.ai, data.source?.role, data.question])
  const questionText = data.question ?? askQuestion ?? quote?.text
  /** A tag pointing at the quote lines should still flash the header. */
  const questionHighlighted = quote !== undefined && nodeHighlight !== null
    && (nodeHighlight.startLine === undefined
      || (nodeHighlight.startLine <= quote.end && (nodeHighlight.endLine ?? nodeHighlight.startLine) >= 1))
  /** Mask the quote block while keeping real line numbers for the answer. */
  const bodyContent = useMemo(() => quote === undefined
    ? content
    : content.split('\n').map((line, index) => index < quote.end ? '' : line).join('\n'), [content, quote])
  // Scan authored node tags ([[画布节点 ...]]) into inline-code placeholders
  // before GFM parsing; the file-mention resolver below turns each back
  // into a jump chip that resolves the short id against the live board.
  const { text: tagText, tags: nodeTags } = useMemo(() => scanNodeTags(bodyContent, canvas.nodeIds), [bodyContent, canvas.nodeIds])
  // Parse with the ui-primitives grammar (streaming arm: no math), collect
  // reference targets (footnote/definition resolution is document-wide), and
  // keep each top-level block plus its 1-based start line for the handles.
  // An inline-code token that names a node on the board renders as a jump
  // chip (file-mention affordance): clicking it selects + centers that
  // node.
  const { blocks, context } = useMemo(() => {
    const root: Root = parseGfm(tagText)
    const targets = createReferenceTargets()
    collectReferenceTargets(root.children, targets)
    const blocks: Block[] = root.children
      .map((node, index) => ({
        node,
        startLine: node.position?.start.line ?? index + 1,
      }))
      .filter(block => block.node.type !== 'definition' && block.node.type !== 'footnoteDefinition')
    const nodeIds = canvas.nodeIds
    const context: MarkdownRenderContext = {
      streaming: false,
      labels: {
        code: { copyLabel: t('node.markdown.copy'), copiedLabel: t('node.markdown.copied') },
        footnotes: t('node.markdown.footnotes'),
      },
      fileMentions: {
        resolve: (value: string) => {
          // Node-tag placeholder: the inline-code text IS the display
          // label (scanNodeTags replaced the tag with `tagLabel`); look the
          // tag back up by that label — the renderer passes the code text.
          const tag = nodeTags.find(candidate => tagLabel(candidate) === value)
          if (tag !== undefined) {
            const nodeId = resolveShortId(tag.shortId, nodeIds)
            if (nodeId === undefined) return undefined
            return {
              open: () => { void canvas.openTag(tag, nodeId) },
              label: tagLabel(tag),
              title: t('node.mention.title', { nodeId }),
            }
          }
          // Anything else (bare node ids, ordinary inline code) is not a
          // node reference — the tag format `[[画布节点 ...]]` is the only
          // node-reference vocabulary. Keep the token inert code.
          return undefined
        },
      },
      pathImages: undefined,
      // Canvas cards don't render raw HTML (treat it as inert).
      omitHtml: true,
      targets,
      footnoteOrder: [],
      footnoteCounts: new Map(),
    }
    return { blocks, context }
  }, [tagText, nodeTags, t, canvas])
  const lines = useMemo(() => content.split('\n'), [content])

  /** Persist an edited draft and leave editing mode. */
  const commitEdit = useCallback((value: string) => {
    setEditing(false)
    setEditMenuOpen(false)
    if (value !== content) canvas.onCommitNode(id, value)
  }, [canvas, id, content])

  /** Enter editing: snapshot the current markdown into the draft. */
  const startEditing = useCallback(() => {
    if (editingRef.current) return
    // Only a note edits in place. A conversation card's process rows are
    // line-anchored (and its question/thinking are not in the textarea), so
    // editing it would desynchronise the card; it converts to a note first.
    // A host-owned transcript card can only be cloned. Streaming previews are
    // overwritten by the next delta, so they never enter the editor either.
    if (kind !== 'note' || isStreaming) return
    // Double-click lifts a word selection on the first mouseup, which fires
    // before editing starts and pops the insert-reference pill. Close it.
    setEditMenuOpen(false)
    canvas.onSelect(null)
    setDraft(content)
    setEditing(true)
  }, [canvas, content, isStreaming, kind])

  // Publish this node's editor to the canvas root so its right-click menu can
  // open editing without owning node-local state.
  const registerEditor = canvas.registerEditor
  useEffect(() => registerEditor(id, startEditing), [registerEditor, id, startEditing])

  /** While editing, pin the outer scroll container (textarea autofocus
      otherwise scrolls the page and shifts the canvas anchor); restore the
      original scroll position when leaving edit mode. */
  useEffect(() => {
    if (!nodeRef.current) return
    let scroller: HTMLElement | null = nodeRef.current
    while (scroller && scroller !== document.body) {
      const ov = getComputedStyle(scroller).overflowY
      if (ov === 'auto' || ov === 'scroll') break
      scroller = scroller.parentElement
    }
    if (!scroller || scroller === document.body) return
    const KEY = 'mgEditScrollTop'
    if (editing) {
      scroller.dataset[KEY] = String(scroller.scrollTop)
      scroller.scrollTop = 0
    } else if (scroller.dataset[KEY] !== undefined) {
      scroller.scrollTop = Number(scroller.dataset[KEY])
      scroller.removeAttribute(`data-${KEY.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}`)
    }
  }, [editing])

  /** Keep the whole textarea inside the visible viewport ratio (height in
      CSS px / zoom) and pan the canvas so the editing surface lands
      centered — anchored on the textarea box, not the node (AI nodes carry
      a steps list above the editor which would skew the center).
      The initial height is clamped to 60% of the viewport so huge nodes
      don't explode the screen, but max-height is left much looser (92%):
      with height === maxHeight the native resize grip could only shrink,
      never grow — the user had no way to enlarge the editor. */
  useEffect(() => {
    if (!editing || !nodeRef.current) return
    const el = nodeRef.current.querySelector('textarea')
    if (!el) return
    const vh = window.innerHeight
    // First entry: clamp to 60% of the viewport so huge nodes don't explode
    // the screen, and remember the choice in screen pixels. (Reads the
    // current rectangle so the remembered height is exactly what the user
    // sees.)
    if (editHeightRef.current === 0)
      editHeightRef.current = Math.min(el.getBoundingClientRect().height, vh * 0.6)
    // The editor is a supersized textarea inside the node; when it overflows
    // it must scroll internally instead of zooming/pinning the canvas.
    // Style height = ref/zoom keeps the visual height constantly `ref`.
    el.style.height = `${editHeightRef.current / zoom}px`
    // Loose ceiling: the grip can push upward from the initial 60% size.
    el.style.maxHeight = `${(vh * 0.92) / zoom}px`
    // Grip writes CSS px; the viewport scales them by zoom, so mirror the
    // *visual* height back into the screen-space reference. When this effect
    // itself sets height, the observer echoes the same value — idempotent.
    const ro = new ResizeObserver(() => {
      const px = el.getBoundingClientRect().height
      if (px > 0) editHeightRef.current = px
    })
    ro.observe(el)
    // Pan the canvas so the textarea lands centered in the viewport. Do the
    // measurement on the next frame so React has committed layout and the
    // autoFocus scroll reset already happened.
    const raf = requestAnimationFrame(() => {
      const node = nodeRef.current?.getBoundingClientRect()
      const ta = el.getBoundingClientRect()
      const renderer = nodeRef.current?.closest('.react-flow__renderer') as HTMLElement | null
      const rRect = renderer?.getBoundingClientRect()
      if (!node || !ta.width || !rRect) return
      const cx = ta.left + ta.width / 2
      const cy = ta.top + ta.height / 2
      const vp = rf.getViewport()
      // vp.x holds the flow-space offset of the top-left corner of the
      // renderer; shift it by the (screen-space) difference between the
      // target center and the textarea center.
      rf.setViewport(
        { x: vp.x + (rRect.left + rRect.width / 2 - cx), y: vp.y + (rRect.top + rRect.height / 2 - cy), zoom: vp.zoom },
        { duration: 200 },
      )
    })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [editing, zoom, rf])

  /** Lift a text selection inside the content (line numbers from data attrs).
      With no text selected, a plain click selects the node instead — the
      reactflow click path does reach the node root, but this guarantees it
      regardless of how the markdown intercepts mouse events. */
  const handleMouseUp = () => {
    const sel = window.getSelection()
    const text = sel?.toString().trim()
    // The window-level mouseup already cleared the freeze; keep this as a
    // belt-and-suspenders for nodes whose listener missed it.
    if (canvas.textSelectId === id) canvas.setTextSelectId(null)
    if (!contentRef.current || editingRef.current) return
    const inNoRef = (node: Node | null): boolean => {
      let el = node?.nodeType === Node.ELEMENT_NODE ? node as HTMLElement : node?.parentElement
      while (el !== null && el !== undefined && el !== contentRef.current) {
        if (el.hasAttribute('data-no-ref')) return true
        el = el.parentElement
      }
      return false
    }
    // Reasoning rows and the question header are process/metadata, not
    // referenceable answer text: never lift a canvas reference from them.
    // A plain click there still selects the node.
    if (inNoRef(sel?.anchorNode ?? null) || inNoRef(sel?.focusNode ?? null)) {
      if (!text) canvas.selectNode(id)
      return
    }
    if (!text) {
      // Plain click without a selection: select the whole node.
      canvas.selectNode(id)
      return
    }
    const range = sel?.rangeCount ? sel.getRangeAt(0) : null
    const rect = range?.getBoundingClientRect()
    if (!rect) return
    const findLine = (node: Node | null): number | null => {
      let el = node?.nodeType === Node.ELEMENT_NODE ? node as HTMLElement : node?.parentElement
      while (el && el !== contentRef.current) {
        const attr = el.getAttribute?.('data-line-number')
        if (attr) return parseInt(attr, 10)
        el = el.parentElement
      }
      return null
    }
    const startLine = findLine(range?.startContainer ?? null) ?? 1
    const endLine = findLine(range?.endContainer ?? null) ?? startLine
    canvas.onSelect({
      text,
      nodeId: id,
      x: rect.left + rect.width / 2,
      y: rect.top,
      startLine,
      endLine,
      direction: dragDirRef.current,
    })
  }

  // Live ask steps win over the persisted mirrors: data.steps is the
  // stream-time UI shape, data.thinking the transcript fold, ai.steps the
  // settled ask-loop report.
  const processSteps = data.steps ?? data.thinking ?? data.ai?.steps
  // Ordered body parts. Host-authored `flow` keeps the model's block order;
  // older nodes (and ask streams) fold to "process rows, then the answer",
  // which is the order those cards actually materialized.
  const flowParts: MindNodeFlowPart[] = useMemo(() => {
    if (data.flow !== undefined) return data.flow
    const rows = stepsToFlowParts(processSteps)
    if (rows.length === 0) return []
    const from = quote === undefined ? 1 : quote.end + 1
    return lines.length >= from
      ? [...rows, { kind: 'text' as const, from, to: lines.length }]
      : rows
  }, [data.flow, processSteps, quote, lines.length])
  // "Show thinking" is a presentation switch: hiding the process keeps the
  // answer body (and any host-authored text ranges) intact.
  //
  // The visible flow renders like the chat column: each contiguous stretch of
  // reasoning/tool rows becomes ONE process group (one disclosure over a
  // capped, edge-faded body), and text ranges render between groups so the
  // model's block order survives.
  type FlowGroup = { kind: 'process'; rows: FlowRow[] } | { kind: 'text'; from: number; to: number }
  const renderGroups = useMemo<FlowGroup[]>(() => {
    const parts = data.showThinking === false
      ? flowParts.filter(part => part.kind === 'text')
      : flowParts
    const groups: FlowGroup[] = []
    for (const part of parts) {
      if (part.kind === 'text') {
        groups.push(part)
        continue
      }
      const last = groups[groups.length - 1]
      if (last !== undefined && last.kind === 'process') last.rows.push(part)
      else groups.push({ kind: 'process', rows: [part] })
    }
    return groups
  }, [flowParts, data.showThinking])
  /** Whether the card carries any reasoning/tool rows (settings + menu). */
  const hasProcess = flowParts.some(part => part.kind !== 'text')
  /** Conversation cards offer "convert to note"; a note edits directly. */
  const isConversation = kind !== 'note'
  const [editMenuOpen, setEditMenuOpen] = useState(false)
  // The action matrix lives in node-actions.ts: the same list drives this
  // menu and the right-click menu, so the two cannot disagree.
  const editMenuItems: MenuEntry[] = nodeActions(kind)
    .map(action => ({ id: action, label: nodeActionLabel(action, t) }))

  /**
   * Start a width drag from the capsule's grip. Client pixels are divided by
   * zoom so the feel stays constant across zoom levels, and the settled width
   * comes from the drag itself — the render-scope `width` is stale by the time
   * the pointer lifts, so persisting it would save the pre-drag value.
   */
  const startResize = useCallback((event: ReactMouseEvent) => {
    event.stopPropagation()
    event.preventDefault()
    const startX = event.clientX
    const startW = width
    let latest = startW
    const onMove = (move: MouseEvent): void => {
      latest = Math.max(NODE_MIN_WIDTH, Math.min(NODE_MAX_WIDTH, startW + (move.clientX - startX) / zoom))
      setWidth(latest)
    }
    const onUp = (): void => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      // Persist the final width (read-only nodes included — the user is free
      // to resize what they cannot edit in place).
      canvas.onWidthChange(id, Math.round(latest))
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [canvas, id, width, zoom])

  return (
    <div
      ref={nodeRef}
      className={`mg-node ${isAI ? 'mg-node-ai' : ''} ${selected ? 'mg-node-selected' : ''} ${isReadonly ? 'mg-node-readonly' : ''} ${isMainline ? 'mg-node-mainline' : ''} ${nodeHighlight !== null ? 'mg-node-flash' : ''}`}
      style={{ width, ...(data.bgColor ? { background: data.bgColor, '--mg-card-bg': data.bgColor } : {}), ...(data.fontSize ? { fontSize: `${data.fontSize}px` } : {}), ...(frame > 0 ? { '--mg-node-frame': `${frame}px` } : {}) } as CSSProperties}
    >
      {/* Hover action row (block actions + settings + width grip) — floats
          top-right, above the card. A conversation card's pen opens its action
          menu (convert to note / clone / clone as note); an official card only
          clones; a note edits directly. The trailing grip is the only width
          drag target on the card. */}
      <div className={`mg-node-actions ${editMenuOpen ? 'mg-node-actions-open' : ''}`} onMouseDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
        {isConversation ? (
          <Menu
            open={editMenuOpen}
            anchor={(
              <button
                type="button"
                className={`mg-node-action ${editMenuOpen ? 'mg-node-action-on' : ''}`}
                title={t(kind === 'official' ? 'node.actions.cloneOptions' : 'node.actions.nodeOptions')}
                aria-haspopup="menu"
                aria-expanded={editMenuOpen}
                disabled={isStreaming}
                onClick={(e) => {
                  e.stopPropagation()
                  setSettingsOpen(false)
                  setEditMenuOpen(value => !value)
                }}
              >
                {isReadonly ? <IconCopy size={16} /> : <IconPencil size={16} />}
              </button>
            )}
            items={editMenuItems}
            onSelect={(action) => {
              setEditMenuOpen(false)
              if (action === 'edit') startEditing()
              else if (action === 'clone') canvas.cloneNode(id)
              else if (action === 'to-note') canvas.stripToOutput(id)
              else if (action === 'clone-note') canvas.cloneNode(id, true)
            }}
            onClose={() => { setEditMenuOpen(false) }}
            align="end"
            portal
            className="mg-node-menu"
          />
        ) : (
          <button
            type="button"
            className="mg-node-action"
            title={t(isReadonly ? 'node.actions.clone' : 'node.actions.edit')}
            onClick={(e) => {
              e.stopPropagation()
              if (isReadonly) { canvas.cloneNode(id); return }
              startEditing()
            }}
          >
            {isReadonly ? <IconCopy size={16} /> : <IconPencil size={16} />}
          </button>
        )}
        <button
          type="button"
          className="mg-node-action"
          title={t('node.actions.settings')}
          onClick={(e) => {
            e.stopPropagation()
            setEditMenuOpen(false)
            setSettingsOpen(v => !v)
          }}
        >
          <IconGear size={16} />
        </button>
        {/* Width grip: the capsule owns both hover affordances, so the drag
            target sits beside the buttons instead of floating in the corner. */}
        <div
          className="mg-node-resize nodrag"
          title={t('node.resize')}
          onMouseDown={startResize}
        />
      </div>

      {/* Node settings popover: presentation knobs (background color, font
          size, thinking visibility) plus the version snapshot. Pure cosmetics,
          so read-only nodes accept them. Menu material keeps it on the same
          popover surface as every other floating menu; the inverse zoom keeps
          it at UI size while the canvas scales. */}
      {settingsOpen && (
        <MenuSurface
          ref={settingsRef}
          className="mg-node-settings"
          style={{ '--mg-node-zoom': String(zoom) } as CSSProperties}
          onMouseDown={e => e.stopPropagation()}
          onClick={e => e.stopPropagation()}
        >
          <div className="mg-node-settings-title">{t('node.actions.settings')}</div>
          <div className="mg-node-settings-field">
            <span className="mg-node-settings-label">{t('node.settings.bg')}</span>
            <div className="mg-node-swatches" role="group" aria-label={t('node.settings.bg')}>
              {BG_OPTIONS.map(color => {
                const active = (data.bgColor ?? BG_OPTIONS[0]) === color
                return (
                  <button
                    key={color}
                    type="button"
                    className={`mg-node-swatch ${active ? 'mg-node-swatch-active' : ''}`}
                    style={{ background: color }}
                    // The base swatch clears the override rather than pinning
                    // the default color, so the card follows the theme again.
                    onClick={() => canvas.onNodeSettingsChange(id, { bgColor: color === BG_OPTIONS[0] ? undefined : color })}
                    aria-label={color}
                    aria-pressed={active}
                  />
                )
              })}
            </div>
          </div>
          <label className="mg-node-settings-field">
            <span className="mg-node-settings-label">{t('node.settings.fontSize')}</span>
            <input
              type="range"
              min={11}
              max={20}
              step={1}
              value={data.fontSize ?? 13}
              onChange={e => canvas.onNodeSettingsChange(id, { fontSize: Number(e.target.value) })}
              className="mg-node-font-range"
              aria-label={t('node.settings.fontSize')}
            />
            <span className="mg-node-settings-value">{data.fontSize ?? 13}{t('unit.px')}</span>
          </label>
          {hasProcess && (
            <div className="mg-node-settings-field">
              <span className="mg-node-settings-label">{t('node.settings.thinking')}</span>
              <Switch
                checked={data.showThinking !== false}
                label={t('node.settings.thinking')}
                onChange={(next) => canvas.onNodeSettingsChange(id, { showThinking: next ? undefined : false })}
              />
            </div>
          )}
          <SettingsFooter
            nodeId={id}
            lines={content.split('\n')}
            customised={data.bgColor !== undefined || data.fontSize !== undefined || data.showThinking !== undefined}
            onReset={() => canvas.onNodeSettingsChange(id, { bgColor: undefined, fontSize: undefined, showThinking: undefined })}
          />
        </MenuSurface>
      )}

      {/* Content: per-block handles inside paragraph rows (original app
          parity). Only the markdown circle is `nodrag` — text selection lives
          there; the body's padding ring stays draggable so the node can
          always be moved. Double-click the markdown to edit. */}
      <div className={`mg-node-body ${editing ? 'nodrag' : ''}`}>
        {editing ? (
          <textarea
            className="mg-node-textarea nowheel"
            value={draft}
            onChange={(e) => { setDraft(e.target.value) }}
            onBlur={(e) => { commitEdit(e.target.value) }}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); commitEdit(e.currentTarget.value) }
              if (e.key === 'Escape') { setEditing(false) }
            }}
            rows={Math.max(4, lines.length)}
            autoFocus
          />
        ) : (
          <div
            ref={contentRef}
            className={`mg-node-markdown ${canvas.dragKey === 'ctrl' ? 'mg-markdown-drag' : 'nodrag'} ${canvas.textSelectId && canvas.textSelectId !== id ? 'mg-markdown-frozen' : ''}`}
            onMouseDown={(e) => {
              // Ctrl = dragging the node, not selecting text.
              if (canvas.dragKey === 'ctrl') return
              if (e.button !== 0) return
              // Reasoning rows and the question header opt out of the
              // reference lift: their text is process, not answer content.
              if ((e.target as HTMLElement).closest('[data-no-ref]') !== null) return
              const el = contentRef.current
              if (!el || !el.contains(e.target as Node)) return
              const doc = el.ownerDocument
              // Take over the selection: the native drag would spill past
              // this node the moment the pointer leaves — into a frozen
              // sibling or, worse, host chrome. We drive the range manually,
              // clamping the pointer to the node rect, so a drag that leaves
              // the block stops at the edge line instead of jumping to a
              // full-block grab or unrelated host text.
              e.preventDefault()
              canvas.setTextSelectId(id)

              const clamp = (cx: number, cy: number) => {
                const r = el.getBoundingClientRect()
                return {
                  x: Math.max(r.left, Math.min(r.right - 1, cx)),
                  y: Math.max(r.top, Math.min(r.bottom - 1, cy)),
                }
              }
              const caretAt = (x: number, y: number): { node: Node; offset: number } | null => {
                try {
                  const cp = doc.caretPositionFromPoint(x, y)
                  return cp ? { node: cp.offsetNode, offset: cp.offset } : null
                } catch {
                  return null
                }
              }

              const anchor = caretAt(e.clientX, e.clientY)
              if (!anchor) return
              selectAnchorRef.current = anchor
              dragDirRef.current = 'down'

              const applyTo = (focus: { node: Node; offset: number }) => {
                const s = window.getSelection()
                if (!s) return
                const cmp = (a: { node: Node; offset: number }, b: { node: Node; offset: number }) => {
                  const ra = doc.createRange(); ra.setStart(a.node, a.offset); ra.collapse(true)
                  const rb = doc.createRange(); rb.setStart(b.node, b.offset); rb.collapse(true)
                  return ra.compareBoundaryPoints(Range.START_TO_START, rb)
                }
                // Keep the drag direction in sync: the final mouse position
                // relative to the press point decides where the pill sits.
                dragDirRef.current = cmp(anchor, focus) <= 0 ? 'down' : 'up'
                const r = doc.createRange()
                if (cmp(anchor, focus) <= 0) {
                  r.setStart(anchor.node, anchor.offset)
                  r.setEnd(focus.node, focus.offset)
                } else {
                  r.setStart(focus.node, focus.offset)
                  r.setEnd(anchor.node, anchor.offset)
                }
                s.removeAllRanges()
                s.addRange(r)
              }

              const onMove = (ev: MouseEvent) => {
                const p = clamp(ev.clientX, ev.clientY)
                const focus = caretAt(p.x, p.y)
                if (focus) applyTo(focus)
              }
              const release = () => {
                window.removeEventListener('mousemove', onMove)
                window.removeEventListener('mouseup', release)
                canvas.setTextSelectId(null)
              }
              window.addEventListener('mousemove', onMove)
              window.addEventListener('mouseup', release)
            }}
            onMouseUp={handleMouseUp}
            onDoubleClick={startEditing}
          >
            {questionText !== undefined && <QuestionHead text={questionText} t={t} highlighted={questionHighlighted} />}
            {/* Streaming placeholder: while the agent reasons or calls tools
                the answer body is still empty — render a soft pulsing
                "thinking" band instead of a collapsed 0-height card, so the
                node reads as alive before the first text delta lands. */}
            {data.streaming === true && content.trim().length === 0 && (
              <div className="mg-node-thinking" data-line-number={2}>
                <span className="mg-node-thinking-dot" />
                <span className="mg-node-thinking-text">{t('node.thinking')}…</span>
              </div>
            )}
            {renderGroups.length > 0 ? renderGroups.map((group, groupIndex) => {
              if (group.kind === 'process') {
                return <ProcessGroup
                  key={`process-${groupIndex}`}
                  rows={group.rows}
                  labels={context.labels}
                  t={t}
                  running={isStreaming}
                />
              }
              return (
                <Fragment key={`text-${groupIndex}`}>
                  {blocks
                    .filter(block => block.startLine >= group.from && block.startLine <= group.to)
                    .map((block, blockIndex) => (
                      <MarkdownBlock
                        key={`${block.node.type}-${block.startLine}-${blockIndex}`}
                        block={block}
                        context={context}
                        highlighted={inHighlight(block, nodeHighlight)}
                      />
                    ))}
                </Fragment>
              )
            }) : blocks.map((block, index) => (
              <MarkdownBlock
                key={`${block.node.type}-${block.startLine}-${index}`}
                block={block}
                context={context}
                highlighted={inHighlight(block, nodeHighlight)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Target ports for AI connections (top/bottom centre, hover-revealed;
          geometry lives in the .mg-handle-* rules). */}
      <Handle type="target" position={Position.Top} id="handle-top" className="mg-handle-top" />
      {/* Bottom centre trio: the target sink (handle-bottom) plus the source
          anchor (handle-bottom-source) whole-node citations leave from.
          They sit at the same spot; ReactFlow separates them by type+id so
          edges can start OR end at the node's bottom centre. */}
      <Handle type="target" position={Position.Bottom} id="handle-bottom" className="mg-handle-bottom" />
      <Handle type="source" position={Position.Bottom} id="handle-bottom-source" className="mg-handle-bottom" />
    </div>
  )
})
