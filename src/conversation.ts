/**
 * Conversation materialization: fold a session's transcript events into a
 * read-only node chain on the canvas.
 *
 * Each user question and the assistant step messages that answer it (one
 * agent turn) become one node (blue mainline), connected in transcript order.
 * Nodes are immutable: the canvas renders them without an editor, and the
 * only escape hatch is cloning (which drops the readonly + source markers).
 * Re-materializing the same session is idempotent — the nodes are keyed by
 * `conv-{sessionId}-{seq}`, so an existing run is simply left in place.
 */
import type { Context } from '@deepseek-ai/cordis'
import type { SessionEvent, SessionId } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session-query'
import type { AIReportStep, MindEdge, MindNode, MindNodeData, MindNodeFlowPart } from './types.ts'

/** One assistant message part, in the order the model produced it. */
export type TranscriptPart =
  | { kind: 'text'; text: string }
  | { kind: 'reasoning'; text: string }
  | { kind: 'tool'; call: TranscriptToolCall }

/** One message extracted from the transcript, in order. */
export interface TranscriptMessage {
  /** Event seq in the session log (node-id key, idempotence anchor). */
  seq: number
  /** Agent turn this message belongs to (every assistant step carries the
      same turn id). Turns group all step messages into one canvas card. */
  turn?: number
  /** Which side of the conversation produced the message. */
  role: 'user' | 'assistant'
  /** Plain text of the message (markdown source). */
  text: string
  /** Assistant reasoning blocks (thinking process), when present. */
  thinking?: string[]
  /** Tool invocations made by this assistant message, in transcript order.
      `id` pairs each call with its `tool/result` event so the outcome can be
      folded into the node's thinking timeline. */
  tools?: TranscriptToolCall[]
  /** Assistant content blocks in transcript order (text / reasoning / tool).
      Drives the node's ordered `flow`; nodes without it fall back to
      `thinking` followed by the whole body. */
  parts?: TranscriptPart[]
}

/** One model-requested tool invocation inside an assistant message. */
export interface TranscriptToolCall {
  /** Session `tool/result` pairing key. */
  id: string
  /** Tool name (e.g. `read`, `pwsh`). */
  name: string
  /** Raw arguments JSON exactly as the model produced it. */
  arguments: string
}

/** Text of a message-producing event, or null for non-message events. */
export function transcriptText(event: SessionEvent): TranscriptMessage | null {
  switch (event.type) {
    case 'user/message': {
      // The event data IS the UserMessage (direct prompt, injected context or
      // goal continuation). Only real user prompts belong on the canvas —
      // context injections (file-change notices, skill content, cron
      // notifications, agent relays, recall material) are producer-declared
      // via `source.form` / a non-user `source.kind`, and must not appear as
      // transcript messages.
      const source = event.data.source as { kind?: unknown; form?: unknown } | undefined
      if (source?.kind !== 'user' || source.form !== undefined) return null
      const parts = event.data.content as readonly { type: string; text?: string }[]
      const text = parts
        .filter(part => part.type === 'text')
        .map(part => typeof part.text === 'string' ? part.text : '')
        .join('\n')
      return text.trim().length > 0 ? { seq: event.seq, role: 'user', text } : null
    }
    case 'assistant/message': {
      // Assistant events wrap the message (`{ turn, step, message, stream }`);
      // text blocks are the visible answer; `reasoning` blocks are the
      // thinking process, and `tool-call` blocks are the model's tool
      // invocations (paired with their `tool/result` outcome by `id` in
      // materializeConversation). `parts` keeps the model's block order so
      // the canvas can interleave reasoning with the answer.
      const content = event.data.message.content as readonly {
        type: string
        text?: string
        id?: unknown
        name?: unknown
        arguments?: unknown
      }[]
      const parts: TranscriptPart[] = []
      const textParts: string[] = []
      const thinking: string[] = []
      const tools: TranscriptToolCall[] = []
      for (const part of content) {
        if (part.type === 'text') {
          const text = typeof part.text === 'string' ? part.text : ''
          parts.push({ kind: 'text', text })
          textParts.push(text)
        } else if (part.type === 'reasoning') {
          const text = (typeof part.text === 'string' ? part.text : '').trim()
          if (text.length === 0) continue
          parts.push({ kind: 'reasoning', text })
          thinking.push(text)
        } else if (part.type === 'tool-call'
          && typeof part.id === 'string' && typeof part.name === 'string' && part.name.length > 0) {
          const call: TranscriptToolCall = {
            id: part.id,
            name: part.name,
            arguments: typeof part.arguments === 'string' ? part.arguments : '',
          }
          parts.push({ kind: 'tool', call })
          tools.push(call)
        }
      }
      const text = textParts.join('\n\n')
      if (text.trim().length === 0 && thinking.length === 0 && tools.length === 0) return null
      return {
        seq: event.seq,
        turn: event.data.turn,
        role: 'assistant',
        text,
        ...(thinking.length > 0 ? { thinking } : {}),
        ...(tools.length > 0 ? { tools } : {}),
        ...(parts.length > 0 ? { parts } : {}),
      }
    }
    default:
      return null
  }
}

/** Deterministic read-only node id for a transcript message. */
function transcriptNodeId(sessionId: SessionId, seq: number): string {
  return `conv-${sessionId}-${seq}`
}

/** Vertical gap between transcript cards (mirrors the canvas layout). */
const CHAIN_GAP = 56

/**
 * Approximate a card's rendered height before the client measures it: card
 * insets, the question header, the collapsed process group (one 24px row),
 * and one 21px line per markdown line. Paragraph wrapping is not counted, so
 * a wide card is under-estimated — deliberate, an over-estimate would leave
 * holes on a narrow board.
 */
function estimateCardHeight(data: MindNodeData): number {
  const hasProcess = (data.flow?.some(part => part.kind !== 'text') ?? false)
    || (data.thinking?.length ?? 0) > 0
    || (data.ai?.steps.length ?? 0) > 0
  return 28
    + (data.question === undefined ? 0 : 32)
    + (hasProcess ? 32 : 0)
    + Math.max(1, data.lines.length) * 21
}

/**
 * Fold a session's raw log into a read-only transcript chain, positioned
 * left of the free-form board.
 * @param ctx - host context; `ctx.sessionQuery` must be provided.
 * @param sessionId - session whose transcript to materialize.
 * @returns the chain (nodes + mainline edges), or null when the session has
 *   no readable transcript (unknown / still seeded empty).
 */
export async function materializeConversation(
  ctx: Context,
  sessionId: SessionId,
): Promise<{ nodes: MindNode[]; edges: MindEdge[] } | null> {
  const sessionQuery = ctx.get('sessionQuery')
  if (sessionQuery === undefined) return null
  let events: SessionEvent[]
  try {
    const snapshot = await sessionQuery.readSession(sessionId)
    events = snapshot.events
  } catch {
    return null
  }

  const messages: TranscriptMessage[] = []
  // Pair each tool invocation with its outcome: `tool/result` events carry
  // `message.source.callId`, which matches the `id` of the assistant's
  // `tool-call` block. The result's text (first text part) is the outcome
  // folded into the thinking timeline.
  const toolResults = new Map<string, TranscriptToolResult>()
  for (const event of events) {
    if (event.type !== 'tool/result') continue
    const source = event.data.message.source as { callId?: unknown } | undefined
    const callId = source?.callId
    if (typeof callId !== 'string') continue
    const parts = event.data.message.content as readonly { type: string; text?: string }[]
    const text = parts
      .filter(part => part.type === 'text')
      .map(part => typeof part.text === 'string' ? part.text : '')
      .join('\n')
      .trim()
    // Keep the first result for a callId — a tool that produced only an
    // error line still gets its (error) text; a missing result yields no
    // outcome line at all.
    if (!toolResults.has(callId)) toolResults.set(callId, {
      text,
      isError: (event.data.message as { isError?: unknown }).isError === true,
    })
  }
  for (const event of events) {
    const message = transcriptText(event)
    if (message !== null) messages.push(message)
  }
  if (messages.length === 0) return null

  const turns = groupIntoTurns(messages)
  const nodes: MindNode[] = []
  const edges: MindEdge[] = []
  let previousId: string | undefined
  // Chain cards from the previous card's estimated bottom: one merged turn
  // card is tall (its whole answer), so a fixed step would overlap the next
  // turn before the client measures anything. The route preserves saved
  // positions, so this only decides where NEW cards land.
  let nextY = 0
  for (const turn of turns) {
    const id = transcriptNodeId(sessionId, turn.seq)
    // Fold the assistant thinking process: reasoning blocks interleaved with
    // tool calls and their outcomes, in transcript order (~transcript order
    // in the message — reasoning blocks precede the tool calls that follow
    // them in the same message). Tool calls without a result still show the
    // invocation; a result with no text is skipped.
    const thinking: AIReportStep[] | undefined = (turn.role === 'assistant'
      && (turn.thinking !== undefined || turn.tools !== undefined))
      ? buildThinkingTrace(turn, toolResults)
      : undefined
    // Ordered body parts: text ranges point at the composed `lines`, so the
    // renderer can interleave reasoning/tool rows without moving paragraph
    // anchors. Only conversation assistant nodes carry it.
    const flow: MindNodeFlowPart[] | undefined = turn.role === 'assistant'
      ? buildFlow(turn, toolResults)
      : undefined
    const data: MindNodeData = {
      label: turn.role === 'user' ? `问:${firstLineOf(turn.answer)}` : `答:${firstLineOf(turn.answer)}`,
      lines: turn.text.split('\n'),
      type: 'text',
      readonly: true,
      source: { sessionId, seq: turn.seq, role: turn.role },
      mainline: true,
      // Merged question→answer cards carry the prompt separately so the
      // canvas can render it as a question header (and drop it when the
      // user extracts an output-only block).
      ...(turn.question !== undefined ? { question: turn.question } : {}),
      ...(flow !== undefined && flow.length > 0 ? { flow } : {}),
      // Assistant reasoning blocks fold into a thinking timeline on the
      // node (shown under the same native disclosure as ask-loop steps).
      ...(thinking !== undefined && thinking.length > 0
        ? { thinking }
        : {}),
    }
    nodes.push({ id, type: 'text', position: { x: 0, y: nextY }, data })
    nextY += estimateCardHeight(data) + CHAIN_GAP
    if (previousId !== undefined) {
      // Mainline edges anchor to the bottom handle of the source node and
      // (implicitly) the top of the target, so the chain runs bottom→top
      // rather than grabbing the first paragraph handle (left/right-1).
      edges.push({
        id: `conv-edge-${previousId}-${id}`,
        source: previousId,
        target: id,
        animated: false,
        sourceHandle: 'handle-bottom-source',
      })
    }
    previousId = id
  }
  return { nodes, edges }
}

/** One tool invocation's paired outcome (from a `tool/result` event). */
export interface TranscriptToolResult {
  /** Result text (first text part), trimmed. */
  text: string
  /** Whether the call failed (message.isError). */
  isError: boolean
}

/**
 * One materialized canvas node's source: either a standalone message (user
 * question with no reply yet, or an orphan assistant message) or one merged
 * question→answer pair (user text as a blockquote header above the answer).
 */
interface TranscriptTurn {
  /** Node-id anchor: the user seq for a merged pair, else the message seq. */
  seq: number
  /** Content role — 'assistant' once merged with its question. */
  role: 'user' | 'assistant'
  /** Merged node text (user header + answer body). */
  text: string
  /** Answer body only (for the node label). */
  answer: string
  /** User question carried separately for the question header. */
  question?: string
  thinking?: string[]
  tools?: TranscriptToolCall[]
  /** Assistant content blocks in transcript order. */
  parts?: TranscriptPart[]
}

/** Prefix every line of a user message as a markdown blockquote header. */
function quoteUserText(text: string): string {
  return text.split('\n').map(line => `> ${line}`).join('\n')
}

/** One agent turn's assistant step messages, folded into a single card. */
interface AssistantGroup {
  /** Session turn id; logs without one never merge steps. */
  turn: number | undefined
  /** First step message's seq (node-id anchor when the turn has no user). */
  seq: number
  /** Each step's text, in step order. */
  text: string[]
  thinking: string[]
  tools: TranscriptToolCall[]
  parts: TranscriptPart[]
}

/**
 * Group the extracted messages into canvas nodes: every user question merges
 * with all assistant step messages of the turn that follows it — one agent
 * turn → one card. An agent turn is a single thought: its reasoning, tool
 * calls, narration and final answer belong on one card's flow, never on one
 * card per step. A user message with no reply yet stays standalone.
 */
function groupIntoTurns(messages: TranscriptMessage[]): TranscriptTurn[] {
  const turns: TranscriptTurn[] = []
  let pendingUser: TranscriptMessage | undefined
  let group: AssistantGroup | undefined

  /** Close the open assistant group into one card (consuming its question). */
  const flush = () => {
    if (group === undefined) return
    const user = pendingUser
    pendingUser = undefined
    // Compose from the same text parts `buildFlow` walks, so line anchors and
    // the rendered markdown agree even when a step carried no text block.
    const answer = (group.parts.length > 0
      ? group.parts.flatMap(part => part.kind === 'text' ? [part.text] : [])
      : group.text).join('\n\n')
    const header = user === undefined ? '' : quoteUserText(user.text)
    const text = user === undefined
      ? answer
      : answer.trim().length === 0 ? header : `${header}\n\n${answer}`
    turns.push({
      seq: user?.seq ?? group.seq,
      role: 'assistant',
      text,
      answer,
      ...(user === undefined ? {} : { question: user.text }),
      ...(group.thinking.length > 0 ? { thinking: group.thinking } : {}),
      ...(group.tools.length > 0 ? { tools: group.tools } : {}),
      ...(group.parts.length > 0 ? { parts: group.parts } : {}),
    })
    group = undefined
  }

  for (const message of messages) {
    if (message.role === 'user') {
      flush()
      // The previous question never got its answer on the board; keep it as
      // its own node before starting the next pair.
      if (pendingUser !== undefined) {
        turns.push({
          seq: pendingUser.seq,
          role: 'user',
          text: pendingUser.text,
          answer: pendingUser.text,
        })
      }
      pendingUser = message
      continue
    }
    // A new turn (or a log without turn ids) starts a new card; every step
    // message of one turn keeps folding into the open group.
    if (group === undefined || group.turn === undefined || message.turn !== group.turn) {
      flush()
      group = { turn: message.turn, seq: message.seq, text: [], thinking: [], tools: [], parts: [] }
    }
    group.text.push(message.text)
    if (message.thinking !== undefined) group.thinking.push(...message.thinking)
    if (message.tools !== undefined) group.tools.push(...message.tools)
    if (message.parts !== undefined) group.parts.push(...message.parts)
  }
  flush()
  if (pendingUser !== undefined) {
    turns.push({
      seq: pendingUser.seq,
      role: 'user',
      text: pendingUser.text,
      answer: pendingUser.text,
    })
  }
  return turns
}

/**
 * Build the ordered thinking timeline for one assistant message: reasoning
 * blocks first, then one invocation per tool call. Matched outcomes fold in
 * a result line — successful results are dropped by the renderer anyway
 * (matching ask-loop), so only failures and argument lines appear.
 */
function buildThinkingTrace(message: Pick<TranscriptMessage, 'thinking' | 'tools'>, toolResults: Map<string, TranscriptToolResult>): AIReportStep[] {
  const steps: AIReportStep[] = []
  for (const text of message.thinking ?? []) {
    steps.push({ label: text, status: 'info' })
  }
  for (const tool of message.tools ?? []) {
    const outcome = toolResults.get(tool.id)
    // Invocation line: the arguments JSON, compacted to the first line.
    const args = tool.arguments.trim().split('\n')[0] ?? ''
    steps.push({
      label: args.length > 0 ? args.slice(0, 120) : '',
      tool: tool.name,
      status: 'running',
    })
    if (outcome !== undefined && outcome.text.length > 0 && outcome.isError) {
      steps.push({
        label: outcome.text.slice(0, 240),
        tool: tool.name,
        status: 'error',
      })
    }
  }
  return steps
}

/**
 * Build the ordered body flow for one agent turn: reasoning and tool
 * rows at their transcript positions, text parts pointing at their line
 * ranges in the composed node text. The text ranges use the same composition
 * as `groupIntoTurns` (questions rendered as a blockquote header, answer
 * blocks joined by one blank line), so paragraph handles and line references
 * keep their anchors.
 * @param turn - the materialized turn.
 * @param toolResults - outcomes paired by tool-call id.
 * @returns ordered parts, or undefined when the message has nothing to show.
 */
function buildFlow(turn: TranscriptTurn, toolResults: Map<string, TranscriptToolResult>): MindNodeFlowPart[] | undefined {
  const parts = turn.parts
  if (parts === undefined || parts.length === 0) return undefined
  // Merged cards compose `${quotedQuestion}\n\n${answer}`; orphan replies
  // start at line 1. The blank line after the header is one line.
  const headerLines = turn.question === undefined ? 0 : quoteUserText(turn.question).split('\n').length
  let line = headerLines === 0 ? 1 : headerLines + 2
  const flow: MindNodeFlowPart[] = []
  for (const part of parts) {
    if (part.kind === 'reasoning') {
      flow.push({ kind: 'reasoning', text: part.text })
      continue
    }
    if (part.kind === 'tool') {
      const outcome = toolResults.get(part.call.id)
      // Invocation line: the arguments JSON, compacted to the first line.
      const args = part.call.arguments.trim().split('\n')[0] ?? ''
      flow.push({
        kind: 'tool',
        name: part.call.name,
        label: args.length > 0 ? args.slice(0, 120) : '',
        // The card keeps the call's complete result text: the canvas renders
        // it through the same ui-primitives read/terminal material the chat
        // uses. `done` means a successful result settled; a failed call keeps
        // its invocation row and gets the separate error row below.
        status: outcome !== undefined && !outcome.isError ? 'done' : 'running',
        ...(outcome !== undefined && !outcome.isError && outcome.text.length > 0
          ? { body: outcome.text }
          : {}),
      })
      if (outcome !== undefined && outcome.text.length > 0 && outcome.isError) {
        flow.push({ kind: 'tool', name: part.call.name, label: outcome.text.slice(0, 240), status: 'error' })
      }
      continue
    }
    const count = part.text.split('\n').length
    if (part.text.trim().length > 0) {
      flow.push({ kind: 'text', from: line, to: line + count - 1 })
    }
    // The next text block starts after this one plus the blank join line.
    line += count + 1
  }
  return flow.length > 0 ? flow : undefined
}

/** First non-empty line of a block of text (for the node label). */
function firstLineOf(text: string): string {
  const line = text.split('\n').map(s => s.trim()).find(s => s.length > 0)
  return (line ?? '…').slice(0, 48)
}
