/**
 * Browser-side client for the host mindgraph API. All calls are same-origin
 * (the host web server mounts both the API routes and the SPA) and bound to
 * one DSH session — the conversation the canvas renders.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { AskEvent, MindGraph, MindNodeData, MindNodeType } from '../types.ts';
export interface MindGraphNode {
    id: string;
    type: MindNodeType;
    position: {
        x: number;
        y: number;
    };
    data: MindNodeData & {
        /** UI representation of `lines` joined by newline. */
        content?: string;
        width?: number;
    };
    sourceEdgeId?: string;
}
export interface MindGraphEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
    animated?: boolean;
}
export interface AIAskHandle {
    /** Client-generated stream id; `abort` targets it on the host. */
    streamId: string;
    events: AsyncIterable<AskEvent>;
    abort(): Promise<void>;
}
export interface AskSession {
    /** The DSH session the question is asked in. */
    sessionId: SessionId;
    question: string;
}
/** Fetch the full graph document (server `lines[]` converted to UI `content`). */
export declare function fetchGraph(sessionId: SessionId): Promise<MindGraph>;
/**
 * Sync the canvas document to the host by appending the diff between the
 * folded graph and `nodes`/`edges` as projection events (PRD-mindgraph §5.3).
 * @param sessionId - the DSH session the canvas is bound to.
 * @param nodes - server-shaped nodes (`toServerNode` converts UI nodes).
 * @param edges - server-shaped edges.
 * @returns the authoritative folded graph after the append.
 */
export declare function saveGraph(sessionId: SessionId, nodes: MindGraphNode[], edges: MindGraphEdge[]): Promise<MindGraph>;
/** Convert a server node (lines[]) into a UI node (content string). */
export declare function toUiNode(node: MindGraphNode): MindGraphNode;
/** Convert a UI node (content string) into a server node (lines[]). */
export declare function toServerNode(node: MindGraphNode): MindGraphNode;
/**
 * Ask the AI via the SSE endpoint. Returns an event source that yields parsed
 * AskEvents until the stream closes.
 * @param sessionId - the DSH session the question is asked in.
 * @param question - the user question.
 * @param from - optional anchor node id.
 * @param signal - optional abort signal for the fetch itself.
 */
export declare function askAI(sessionId: SessionId, question: string, from?: string, signal?: AbortSignal): Promise<AIAskHandle>;
//# sourceMappingURL=graph-api.d.ts.map