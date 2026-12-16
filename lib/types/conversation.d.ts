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
import type { Context } from '@deepseek-ai/cordis';
import type { SessionEvent, SessionId } from '@deepseek-ai/dsh-session';
import type { MindEdge, MindNode } from './types.ts';
/** One assistant message part, in the order the model produced it. */
export type TranscriptPart = {
    kind: 'text';
    text: string;
} | {
    kind: 'reasoning';
    text: string;
} | {
    kind: 'tool';
    call: TranscriptToolCall;
};
/** One message extracted from the transcript, in order. */
export interface TranscriptMessage {
    /** Event seq in the session log (node-id key, idempotence anchor). */
    seq: number;
    /** Agent turn this message belongs to (every assistant step carries the
        same turn id). Turns group all step messages into one canvas card. */
    turn?: number;
    /** Which side of the conversation produced the message. */
    role: 'user' | 'assistant';
    /** Plain text of the message (markdown source). */
    text: string;
    /** Assistant reasoning blocks (thinking process), when present. */
    thinking?: string[];
    /** Tool invocations made by this assistant message, in transcript order.
        `id` pairs each call with its `tool/result` event so the outcome can be
        folded into the node's thinking timeline. */
    tools?: TranscriptToolCall[];
    /** Assistant content blocks in transcript order (text / reasoning / tool).
        Drives the node's ordered `flow`; nodes without it fall back to
        `thinking` followed by the whole body. */
    parts?: TranscriptPart[];
}
/** One model-requested tool invocation inside an assistant message. */
export interface TranscriptToolCall {
    /** Session `tool/result` pairing key. */
    id: string;
    /** Tool name (e.g. `read`, `pwsh`). */
    name: string;
    /** Raw arguments JSON exactly as the model produced it. */
    arguments: string;
}
/** Text of a message-producing event, or null for non-message events. */
export declare function transcriptText(event: SessionEvent): TranscriptMessage | null;
/**
 * Fold a session's raw log into a read-only transcript chain, positioned
 * left of the free-form board.
 * @param ctx - host context; `ctx.sessionQuery` must be provided.
 * @param sessionId - session whose transcript to materialize.
 * @returns the chain (nodes + mainline edges), or null when the session has
 *   no readable transcript (unknown / still seeded empty).
 */
export declare function materializeConversation(ctx: Context, sessionId: SessionId): Promise<{
    nodes: MindNode[];
    edges: MindEdge[];
} | null>;
/** One tool invocation's paired outcome (from a `tool/result` event). */
export interface TranscriptToolResult {
    /** Result text (first text part), trimmed. */
    text: string;
    /** Whether the call failed (message.isError). */
    isError: boolean;
}
//# sourceMappingURL=conversation.d.ts.map