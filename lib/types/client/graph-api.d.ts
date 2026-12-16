/**
 * Browser-side client for the host mindgraph API. All calls are same-origin
 * (the host web server mounts both the API routes and the SPA) and bound to
 * one DSH session — the conversation the canvas renders.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { MindGraph, MindNodeData, MindNodeType } from '../types.ts';
/** One canvas node as the Client stores and renders it. */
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
        /** User-adjusted width; also carried in MindNodeData on the wire. */
        width?: number;
        /** Live AI reasoning timeline (UI AskStep shape, not persisted). */
        steps?: AskStep[];
    };
    sourceEdgeId?: string;
}
/** One canvas edge linking two nodes. */
export interface MindGraphEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
    animated?: boolean;
    sourceHandle?: string;
}
/**
 * Materialize the session transcript into the canvas as a read-only node
 * chain. Idempotent on the host: nodes already on the board are left alone,
 * so calling this on every canvas activation never duplicates the transcript.
 * @param sessionId - the DSH session whose transcript to import.
 * @returns the graph after materialization (plus how many nodes were added).
 */
export declare function materializeConversation(sessionId: SessionId): Promise<MindGraph & {
    added?: number;
}>;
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
/**
 * Convert a UI node (content string) into a server node (lines[]).
 * `type` must be the *server* node type: ReactFlow node `type` is always the
 * registered node type ('text'), so the caller passes the AI-ness separately
 * (ai-response nodes carry `data.ai.question` — treat that as the source of
 * truth). UI `steps` (AskStep) are folded into `ai.steps` (AIReportStep).
 */
export declare function toServerNode(node: MindGraphNode): MindGraphNode;
/** One dashboard step of an ask run (mirrors the host AskStep). */
export interface AskStep {
    kind: 'thought' | 'tool_call' | 'tool_result';
    text?: string;
    name?: string;
    args?: string;
    ok?: boolean;
    summary?: string;
    /** Stream block index of a tool call; identifies its argument deltas. */
    callIndex?: number;
    /** Provider tool-call id; identifies its argument deltas. */
    callId?: string;
    /** Complete tool result text, once the call settles. */
    body?: string;
}
/** A canvas reference carried into an ask request. */
export interface AskReferenceClient {
    nodeId: string;
    startLine?: number;
    endLine?: number;
    text?: string;
}
/** One node snapshot record (host response; content included — node cards
      are small, so a single list call carries the lines for relocation). */
export interface NodeRevisionMeta {
    revision: number;
    lines: string[];
    at: number;
}
/** Persist a node snapshot (manual save or reference-time lazy capture).
      @param lines - current node lines; unchanged content reuses the last
      revision (idempotent).
      @returns the captured revision number. */
export declare function saveNodeRevision(sessionId: SessionId, nodeId: string, lines: string[]): Promise<number>;
/** List one node's revision history (with content). */
export declare function listNodeRevisions(sessionId: SessionId, nodeId: string): Promise<{
    current: number;
    versions: NodeRevisionMeta[];
}>;
/** Host ask events (mirrors the host AskEvent). */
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
 * Ask the MindGraph canvas AI, reading the `/mindgraph/ask` SSE stream.
 * @param sessionId - bound session.
 * @param question - raw ask text.
 * @param references - optional canvas references.
 * @param prompt - optional custom system prompt appended to the default.
 * @param signal - aborts the fetch (the host loop is cancelled too).
 * @returns an async iterable of host events.
 */
export declare function askMindGraph(sessionId: string, question: string, references?: readonly AskReferenceClient[], prompt?: string, signal?: AbortSignal): AsyncGenerator<AskEvent>;
//# sourceMappingURL=graph-api.d.ts.map