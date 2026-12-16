/**
 * Output-block helpers: detect the conversation scaffolding on a node
 * (question header + reasoning flow) and strip it into a plain output block.
 *
 * The persisted `lines` stay the single source of truth for line references;
 * an output block is simply the answer body with the scaffolding removed.
 */
import type { MindNodeData } from '../types.ts'

/** Leading blockquote of a merged transcript card, as 0-based [0, end). */
export interface LeadingQuestion {
  /** Exclusive end line (includes the blank separator after the quote). */
  end: number
  /** The quoted user text, with the `> ` prefix removed. */
  text: string
}

/**
 * Detect the question quote a merged transcript card carries at the top of
 * its lines (`> …` followed by a blank line). Only the leading block counts.
 * @param lines - the node's persisted lines.
 * @returns the quote range and text, or undefined when the card opens with
 *   ordinary content.
 */
export function leadingQuestion(lines: readonly string[]): LeadingQuestion | undefined {
  const first = lines[0]
  if (first === undefined) return undefined
  if (!first.trimStart().startsWith('>')) return undefined
  const text: string[] = []
  let end = 0
  for (const line of lines) {
    const trimmed = line.trimStart()
    if (!trimmed.startsWith('>')) break
    text.push(trimmed.startsWith('> ') ? trimmed.slice(2) : trimmed.slice(1))
    end += 1
  }
  // The composed card puts a blank line between the quote and the answer.
  for (const line of lines.slice(end)) {
    if (line.trim().length !== 0) break
    end += 1
  }
  return { end, text: text.join('\n') }
}

/** True when the data carries reasoning or tool rows. */
export function hasProcess(data: MindNodeData): boolean {
  return (data.flow?.some(part => part.kind !== 'text') ?? false)
    || (data.thinking?.length ?? 0) > 0
    || (data.ai?.steps.length ?? 0) > 0
}

/**
 * True when the card is a conversation block: it carries a user question
 * and/or a reasoning timeline, so the edit action can offer "output only".
 */
export function isConversationBlock(data: MindNodeData): boolean {
  return data.question !== undefined
    || (data.ai?.question !== undefined && data.ai.question.length > 0)
    || hasProcess(data)
}

/**
 * What a canvas block is, by what may be done to it:
 * - `official`: a read-only mirror of the session transcript. The transcript
 *   itself cannot be edited or deleted, so the card can only be cloned (and
 *   that clone may be reduced to its output).
 * - `conversation`: a canvas-owned answer card (question + process + output).
 *   Its process rows are line-anchored, so it is not edited in place either;
 *   it must be converted to a note first.
 * - `note`: plain text. Fully editable.
 */
export type MindBlockKind = 'official' | 'conversation' | 'note'

/**
 * Classify a block by the operations it permits.
 * @param data - the node data being classified.
 * @returns `official`, `conversation`, or `note`.
 */
export function blockKind(data: MindNodeData): MindBlockKind {
  if (data.readonly === true) return 'official'
  return isConversationBlock(data) ? 'conversation' : 'note'
}

/**
 * Strip the conversation scaffolding (question header + reasoning flow) and
 * return a plain output block: the same presentation knobs, the answer body
 * as lines, and an AI-answer type so it keeps the canvas accent.
 *
 * A merged transcript card keeps its question quote inside `lines`; that
 * leading quote is removed here too. Ask-loop cards keep the question in
 * `ai.question`, so their lines are already the answer body.
 * @param data - the node data being converted.
 * @param content - the UI content string, when it differs from `lines`.
 * @returns data for the output-only block.
 */
export function outputOnlyData(data: MindNodeData, content?: string): MindNodeData {
  const lines = (content ?? data.lines.join('\n')).split('\n')
  // `ai` marks an ask-loop answer whose lines are already output-only.
  const body = data.ai === undefined ? stripLeadingQuestion(lines) : lines
  const output: MindNodeData = {
    label: data.label,
    lines: body,
    type: 'ai-response',
  }
  if (data.width !== undefined) output.width = data.width
  if (data.bgColor !== undefined) output.bgColor = data.bgColor
  if (data.fontSize !== undefined) output.fontSize = data.fontSize
  return output
}

/**
 * Remove the question quote (and the blank separator after it) from lines.
 * @param lines - the node's lines.
 * @returns the answer body, or the input when it does not open with a quote.
 */
function stripLeadingQuestion(lines: readonly string[]): string[] {
  const quote = leadingQuestion(lines)
  if (quote === undefined) return [...lines]
  const body = lines.slice(quote.end)
  return body.length > 0 ? body : ['']
}

/**
 * Output-block data with the UI's derived `content` string (the canvas keeps
 * both `lines` and `content` on a node and saves the latter).
 * @param data - the node data being converted.
 * @param content - the UI content string, when it differs from `lines`.
 * @returns the output-only data plus its content projection.
 */
export function outputOnlyNodeData(data: MindNodeData, content?: string): MindNodeData & { content: string } {
  const output = outputOnlyData(data, content)
  return { ...output, content: output.lines.join('\n') }
}
