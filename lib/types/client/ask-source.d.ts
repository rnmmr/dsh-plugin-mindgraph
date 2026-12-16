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
import type { Context } from '@deepseek-ai/cordis';
import { type AskReferenceClient } from './graph-api.ts';
/** The claimed composer token: `/ask <question>`. */
export declare const ASK_CLAIM_TOKEN = "/ask";
/**
 * Register the mounted canvas's official-continuation gate for one session.
 * @param sessionId - the bound session.
 * @param gate - decides whether a reference set continues the official conversation.
 * @returns the unregister callback for the canvas unmount.
 */
export declare function registerOfficialGate(sessionId: string, gate: (references: readonly AskReferenceClient[]) => boolean): () => void;
/**
 * Whether this ask belongs to the official conversation (the host composer
 * submits it) rather than the canvas ask loop.
 * @param sessionId - the bound session.
 * @param references - the composer chips decoded for the canvas ask.
 * @returns the mounted canvas's answer, or false without a mounted canvas.
 */
export declare function continuesOfficialConversation(sessionId: string, references: readonly AskReferenceClient[]): boolean;
/**
 * Register the command source on the given root context. Trigger source
 * implementations keep no session copies — the claim is per-submission
 * against the current session.
 */
export declare function registerAskSource(ctx: Context): void;
/**
 * Fire-and-forget ask against the canvas. Progressive events land in the
 * module ask-run store; the canvas reloads once the run settles.
 *
 * Exported for both the `/ask` composer claim and the canvas's own ask bar.
 */
export declare function runAsk(sessionId: string, question: string): Promise<void>;
/**
 * Fire-and-forget ask against the canvas with an explicit reference set
 * (composer chips decoded by the host-composer takeover, or the lifted
 * canvas selection for the ask bar). `runId` is optional (fresh when
 * omitted); callers that already hold a run id from `beginAskRun` pass it
 * to keep the snapshot ownership consistent.
 */
export declare function runAskWithReferences(sessionId: string, question: string, references: readonly AskReferenceClient[], runId?: number): Promise<void>;
//# sourceMappingURL=ask-source.d.ts.map