/**
 * Ask-run store: module-level snapshot state bridging the `/ask` composer
 * claim (ask-source.ts) and the canvas status line (MindGraphRoot).
 *
 * The claim fires a fire-and-forget SSE stream; this store carries the
 * progressive steps (thought / tool call / result) plus the reference set
 * currently lifted on the canvas, so the canvas can render a light status
 * line and re-fetch the graph when the host materializes the answer node.
 * No React dependency here — subscribers re-render through the snapshot.
 */
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { AskReferenceClient, AskStep } from './graph-api.ts'

/** One in-flight or settled canvas ask run (client-side mirror). */
export interface AskRunSnapshot {
  /** Monotonic run id; UI drops stale events from earlier runs. */
  readonly runId: number
  /** True while the host loop is streaming. */
  readonly running: boolean
  /** Progressive steps accepted so far. */
  readonly steps: readonly AskStep[]
  /** Accumulated answer text (text deltas only, markdown source). */
  readonly text: string
  /** Terminal error text (null while running / after success). */
  readonly error: string | null
  /** Raw user ask text this run answers. */
  readonly question: string | null
  /** Pre-created host node id for this run (null until the host
      announces it as the first SSE event). */
  readonly nodeId: string | null
  /** Host-persisted reference edge id for this run (present when the ask
      cited a canvas node; the client adopts it to keep saves in sync). */
  readonly edgeId: string | null
  /** Canvas references carried into this run (composer chips), so the
      spawn effect can anchor the preview edge without a live selection. */
  readonly references: readonly AskReferenceClient[]
}

/** Fresh run state. */
const EMPTY: AskRunSnapshot = {
  runId: 0, running: false, steps: [], text: '', error: null, question: null, nodeId: null, edgeId: null, references: [],
}

/** Observable ask-run bridge. */
export const askRunStore = createSnapshotStore<AskRunSnapshot>(EMPTY)

/** References currently lifted on the canvas (read by the claim). */
let liftedReferences: readonly AskReferenceClient[] = []
let referencesRev = 0

/** Current lifted canvas references captured for the ask claim. */
export function liftReferences(): readonly AskReferenceClient[] {
  return liftedReferences
}

/** Replace the lifted-reference set (MindGraphRoot calls on selection change). */
export function setLiftedReferences(refs: readonly AskReferenceClient[]): void {
  liftedReferences = refs
  referencesRev += 1
}

/** Invalidate a stale references snapshot after a graph mutation. */
export function clearLiftedReferences(): void {
  liftedReferences = []
  referencesRev += 1
}

/**
 * Begin a new ask run and return its run id. Any earlier run is replaced —
 * the status line renders only the latest.
 */
export function beginAskRun(): number {
  const runId = askRunStore.getSnapshot().runId + 1
  askRunStore.set({ runId, running: true, steps: [], text: '', error: null, question: null, nodeId: null, edgeId: null, references: [] })
  return runId
}

/** Record the references snapshot carried into this run (composer chips). */
export function setAskReferences(runId: number, references: readonly AskReferenceClient[]): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  askRunStore.set({ ...snap, references })
}

/** Record the user's question text for this run (composer claim). */
export function setAskQuestion(runId: number, question: string): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  askRunStore.set({ ...snap, question })
}

/** Record the pre-created host node id announced as the first SSE event. */
export function setAskNodeId(runId: number, nodeId: string, edgeId?: string): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  askRunStore.set({ ...snap, nodeId, ...(edgeId !== undefined ? { edgeId } : {}) })
}

/**
 * Append one step to the current run (no-op for stale run ids).
 *
 * The host forwards process events as they stream, so reasoning and tool
 * arguments arrive one delta at a time. Fold each delta into the row it
 * belongs to: consecutive thoughts share one disclosure, and argument
 * deltas of the same tool call share one tool row.
 * @param runId - run owning the step; stale ids are ignored.
 * @param step - one streamed step.
 */
export function appendAskStep(runId: number, step: AskStep): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  const last = snap.steps[snap.steps.length - 1]
  let steps: AskStep[]
  if (step.kind === 'thought' && last?.kind === 'thought') {
    steps = [...snap.steps.slice(0, -1), { ...last, text: `${last.text ?? ''}${step.text ?? ''}` }]
  } else if (step.kind === 'tool_call' && last?.kind === 'tool_call' && step.callIndex !== undefined
    && last.callIndex === step.callIndex && last.callId === step.callId) {
    steps = [...snap.steps.slice(0, -1), {
      ...last,
      ...(step.name !== undefined && step.name.length > 0 ? { name: step.name } : {}),
      args: `${last.args ?? ''}${step.args ?? ''}`,
    }]
  } else {
    steps = [...snap.steps, step]
  }
  askRunStore.set({ ...snap, steps })
}

/**
 * Record a settled tool result.
 *
 * A successful result attaches its complete text to the invocation row (the
 * canvas renders it through the same ui-primitives card the chat uses); a
 * failure appends the conversation's separate error row so the invocation
 * keeps its argument summary.
 * @param runId - run owning the step; stale ids are ignored.
 * @param callId - provider call id carried by the tool-call deltas.
 * @param body - complete result text.
 * @param isError - whether the call failed.
 */
export function settleAskTool(runId: number, callId: string, body: string, isError: boolean): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  let index = -1
  for (let i = snap.steps.length - 1; i >= 0; i -= 1) {
    const step = snap.steps[i]
    if (step?.kind === 'tool_call' && step.callId === callId) {
      index = i
      break
    }
  }
  if (index < 0) return
  if (isError) {
    const call = snap.steps[index]
    askRunStore.set({
      ...snap,
      steps: [...snap.steps, {
        kind: 'tool_result',
        ...(call?.name === undefined ? {} : { name: call.name }),
        ok: false,
        summary: body,
      }],
    })
    return
  }
  askRunStore.set({
    ...snap,
    steps: snap.steps.map((step, i) => (i === index ? { ...step, body, ok: true } : step)),
  })
}

/** Append an answer text delta (no-op for stale run ids). */
export function appendAskText(runId: number, delta: string): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  askRunStore.set({ ...snap, text: snap.text + delta })
}

/** Revoke a previously appended answer text tail (the host refolds it
    into thinking when a tool call follows — no-op for stale run ids). */
export function revokeAskText(runId: number, delta: string): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  const text = snap.text.endsWith(delta) ? snap.text.slice(0, -delta.length) : snap.text
  askRunStore.set({ ...snap, text })
}

/** Settle the current run with a terminal error (stale ids ignored). */
export function settleAskError(runId: number, error: string): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  askRunStore.set({ ...snap, running: false, error })
}

/** Settle the current run successfully (stale ids ignored). */
export function settleAskDone(runId: number): void {
  const snap = askRunStore.getSnapshot()
  if (snap.runId !== runId) return
  askRunStore.set({ ...snap, running: false, error: null })
}
