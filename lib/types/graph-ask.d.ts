import type { ToolSchema } from '@deepseek-ai/dsh-llm';
import type { Context } from '@deepseek-ai/cordis';
import { SessionId } from '@deepseek-ai/dsh-session';
import type { MindGraph } from './types.ts';
/**
 * Run one of the four mindgraph tools against a folded graph snapshot.
 * @param graph - folded graph document.
 * @param name - tool name.
 * @param args - model-provided arguments.
 * @returns the canonical tool result (plain JSON value).
 */
export declare function runGraphTool(graph: MindGraph, name: string, args: Record<string, unknown>): Promise<unknown>;
/** The four tool schemas fed to the model in tool calls. */
export declare const GRAPH_TOOL_SCHEMAS: ToolSchema[];
/** How the ask loop sees one canvas reference the user inserted. */
export interface AskReference {
    /** Node id the reference points at. */
    nodeId: string;
    /** Optional 1-based line range inside that node. */
    startLine?: number;
    endLine?: number;
    /** Optional raw text of the reference (usually the selected lines). */
    text?: string;
}
/** Progress events the ask loop emits, forwarded verbatim over `/mindgraph/ask` SSE. */
export type AskEvent = {
    kind: 'node';
    nodeId: string;
    edgeId?: string;
} | {
    kind: 'thinking';
    text: string;
} | {
    kind: 'tool-call';
    name: string;
    arguments?: string;
    index: number;
    id: string;
} | {
    kind: 'tool-result';
    id: string;
    text: string;
    isError: boolean;
} | {
    kind: 'text';
    delta: string;
} | {
    kind: 'text-revoke';
    delta: string;
} | {
    kind: 'done';
    nodeId: string;
} | {
    kind: 'error';
    message: string;
};
/**
 * Compose the ask system prompt: the built-in base (tool usage + node
 * reference format) always stays; a client-provided custom prompt, when
 * non-empty, is appended as an extra instruction block.
 * @param custom - optional custom prompt from the settings modal.
 * @returns the full system prompt.
 */
export declare function composeAskSystemPrompt(custom: string): string;
/**
 * Run one MindGraph ask: drive a first-class dsh agent over the folded
 * graph and materialize the answer as an `ai-response` node with a
 * reference edge back to the first cited node.
 *
 * The agent is an ephemeral canvas-owned session (`canvas-ask-<ts>`):
 * its scoped context registers the graph tools (read-only; the ask loop
 * owns materialization) bound to the CANVAS session via a
 * `mindgraph:canvasSession` override — the ephemeral session has no
 * graph. The ask loop pre-creates the answer node and streams the
 * agent's assistant frames (reasoning deltas, text deltas, tool-call
 * deltas) verbatim; once the agent runs idle, the final assistant
 * message is read back and written into the pre-created node, and the
 * ephemeral session is disposed.
 *
 * @param ctx - host context; `ctx.agents`, `ctx.mindgraph`, and the LLM
 *   route must be present.
 * @param sessionId - the canvas session to materialize onto.
 * @param question - raw user ask text.
 * @param references - optional canvas references carried into the prompt.
 * @param customPrompt - optional custom system prompt appended to the default.
 * @param signal - aborts the whole ask (and the underlying agent run).
 * @returns an event stream the caller forwards to the SSE route.
 */
export declare function askMindGraph(ctx: Context, sessionId: SessionId, question: string, references?: readonly AskReference[], customPrompt?: string, signal?: AbortSignal): AsyncGenerator<AskEvent>;
//# sourceMappingURL=graph-ask.d.ts.map