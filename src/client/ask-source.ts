/**
 * `/ask` composer command: the user types `/ask <question>` in the host
 * composer and the submission is claimed by MindGraph instead of the host
 * agent. The claim fires a fire-and-forget SSE stream to `/mindgraph/ask`;
 * progressive steps publish through askRunStore so the canvas status line
 * renders them, and the canvas re-fetches once the host materializes the
 * answer node.
 *
 * The claim returns success immediately (the composer clears); stream errors
 * surface through the store's terminal error slot — the draft is already
 * consumed, matching ordinary command behavior.
 */
import type { Context } from '@deepseek-ai/cordis'
import type { InputTriggerSource, PickOutcome, SubmitOutcome } from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import { askMindGraph, type AskReferenceClient } from './graph-api.ts'
import { readAskPrompt } from './ask-prompt.ts'
import {
  appendAskStep,
  appendAskText,
  beginAskRun,
  liftReferences,
  revokeAskText,
  setAskNodeId,
  setAskQuestion,
  setAskReferences,
  settleAskDone,
  settleAskError,
  settleAskTool,
} from './ask-store.ts'

/** The claimed composer token: `/ask <question>`. */
export const ASK_CLAIM_TOKEN = '/ask'

/**
 * Per-session official-continuation gates, registered by the mounted canvas.
 * The composer asks its session's gate before choosing the canvas ask loop;
 * the canvas unmounts clear the entry, so a stale board can never answer for
 * another session.
 */
const officialGates = new Map<string, (references: readonly AskReferenceClient[]) => boolean>()

/**
 * Register the mounted canvas's official-continuation gate for one session.
 * @param sessionId - the bound session.
 * @param gate - decides whether a reference set continues the official conversation.
 * @returns the unregister callback for the canvas unmount.
 */
export function registerOfficialGate(
  sessionId: string,
  gate: (references: readonly AskReferenceClient[]) => boolean,
): () => void {
  officialGates.set(sessionId, gate)
  return () => {
    if (officialGates.get(sessionId) === gate) officialGates.delete(sessionId)
  }
}

/**
 * Whether this ask belongs to the official conversation (the host composer
 * submits it) rather than the canvas ask loop.
 * @param sessionId - the bound session.
 * @param references - the composer chips decoded for the canvas ask.
 * @returns the mounted canvas's answer, or false without a mounted canvas.
 */
export function continuesOfficialConversation(
  sessionId: string,
  references: readonly AskReferenceClient[],
): boolean {
  return officialGates.get(sessionId)?.(references) ?? false
}

/**
 * Register the command source on the given root context. Trigger source
 * implementations keep no session copies — the claim is per-submission
 * against the current session.
 */
export function registerAskSource(ctx: Context): void {
  const source: InputTriggerSource = {
    trigger: '/',
    name: 'mindgraph-ask',
    order: 100,
    showGroupTitle: false,
    // No menu candidates: this source only claims the `/ask` line at submit.
    candidates: () => Promise.resolve([]),
    onPick: (): PickOutcome => undefined,
    /**
     * Adjudication hook: claim any line that reads as `/ask <question>`;
     * otherwise stay out of the way.
     */
    matchEnter: (session, line): Promise<PickOutcome> => {
      if (!line.startsWith(ASK_CLAIM_TOKEN)) return Promise.resolve(undefined)
      const question = line.slice(ASK_CLAIM_TOKEN.length).trim()
      if (question.length === 0) {
        // Bare token: let the line through (user probably wants a hint).
        // Returning 'handled' would swallow it silently; undefined lets
        // other sources / the default sink decide.
        return Promise.resolve(undefined)
      }
      const sessionId = session.sessionId
      return Promise.resolve({
        claim: {
          // Catalog command name without the leading slash (per-command
          // composer copy key; mindgraph ships no hint.* copy, so the bare
          // token is the whole surface).
          name: 'ask',
          token: ASK_CLAIM_TOKEN,
          submit: (args): Promise<SubmitOutcome> => {
            void runAsk(sessionId, args.trim())
            // Command executed; success clears the composer immediately.
            return Promise.resolve({ kind: 'success' })
          },
        },
      })
    },
  }
  ctx.effect(() => ctx.inputTriggers.registerSource(source), 'dsh-mindgraph: /ask claim')
}

/**
 * Fire-and-forget ask against the canvas. Progressive events land in the
 * module ask-run store; the canvas reloads once the run settles.
 *
 * Exported for both the `/ask` composer claim and the canvas's own ask bar.
 */
export async function runAsk(sessionId: string, question: string): Promise<void> {
  const runId = beginAskRun()
  return runAskWithReferences(sessionId, question, liftReferences(), runId)
}

/**
 * Fire-and-forget ask against the canvas with an explicit reference set
 * (composer chips decoded by the host-composer takeover, or the lifted
 * canvas selection for the ask bar). `runId` is optional (fresh when
 * omitted); callers that already hold a run id from `beginAskRun` pass it
 * to keep the snapshot ownership consistent.
 */
export async function runAskWithReferences(
  sessionId: string,
  question: string,
  references: readonly AskReferenceClient[],
  runId?: number,
): Promise<void> {
  const actualRunId = runId ?? beginAskRun()
  setAskQuestion(actualRunId, question)
  setAskReferences(actualRunId, references)
  const prompt = readAskPrompt(window.localStorage)
  try {
    for await (const event of askMindGraph(sessionId, question, references, prompt)) {
      switch (event.kind) {
        case 'node':
          // The host pre-created the ai-response node and streams into it;
          // record its id so the canvas adopts the SAME block (no jump on
          // settle). edgeId (if present) is the host-persisted reference
          // edge the client adopts too, keeping streaming saves in sync.
          // Always the first event of a healthy run.
          setAskNodeId(actualRunId, event.nodeId, event.edgeId)
          break
        case 'thinking':
          appendAskStep(actualRunId, { kind: 'thought', text: event.text })
          break
        case 'tool-call':
          appendAskStep(actualRunId, {
            kind: 'tool_call',
            name: event.name,
            callIndex: event.index,
            callId: event.id,
            ...(event.arguments === undefined ? {} : { args: event.arguments }),
          })
          break
        case 'tool-result':
          settleAskTool(actualRunId, event.id, event.text, event.isError)
          break
        case 'text':
          appendAskText(actualRunId, event.delta)
          break
        case 'text-revoke':
          revokeAskText(actualRunId, event.delta)
          break
        case 'done':
        case 'error':
          // Settle events: the loop ends; `settleAskDone` below (or the
          // catch's `settleAskError`) records the terminal state.
          break
      }
    }
    settleAskDone(actualRunId)
  } catch (error) {
    settleAskError(actualRunId, error instanceof Error ? error.message : String(error))
  }
}
