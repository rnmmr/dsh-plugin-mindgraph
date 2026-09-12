import type { Context } from '@deepseek-ai/cordis';
import type { SessionEvent, SessionId } from '@deepseek-ai/dsh-session';
import type { MindGraph, MindNode, MindNodeData, MindNodeType } from './types.ts';
export interface MindGraphNodeInput {
    id?: string;
    type: MindNodeType;
    position: {
        x: number;
        y: number;
    };
    data: MindNodeData;
}
export interface MindGraphEdgeInput {
    id?: string;
    source: string;
    target: string;
    label?: string;
    animated?: boolean;
}
/**
 * A session-bound canvas projection.
 *
 * Reads fold the session log on demand (the service caches nothing), so the
 * projection always reflects the latest appended events. Mutations append
 * synchronously through the live session and throw
 * {@link MindGraphLiveSessionError} when the session is not live.
 */
export interface MindGraphProjection {
    /** Fold the session log into one `MindGraph` document. */
    graph(): Promise<MindGraph>;
    /** Insert or wholesale-replace a node by appending `mindgraph/node/put`; returns the stored node. */
    addNode(input: MindGraphNodeInput): MindNode;
    /** Replace a node's content by appending `mindgraph/node/put`; undefined when the node is absent. */
    updateNode(id: string, data: MindNodeData): MindNode | undefined;
    /** Append `mindgraph/delete` for the node or edge; deleting a node cascades its touching edges. */
    removeNode(id: string): void;
    /** Add or replace an edge by appending `mindgraph/edge/put`. */
    addEdge(input: MindGraphEdgeInput): void;
    /** Record a canvas question as `mindgraph/ask` (provenance only, no visual effect). */
    recordAsk(input: {
        question: string;
        from?: string;
        streamId?: string;
    }): void;
    /** Render a compact text digest of the graph for the LLM system prompt. */
    describe(): Promise<string>;
    /** Search node labels/content for a keyword; returns node summaries. */
    search(keyword: string): Promise<Array<{
        id: string;
        label: string;
        snippet: string;
    }>>;
}
export interface MindGraphService {
    /** Bind a projection for one session; cold sessions fold read-only, mutations throw. */
    session(sessionId: SessionId): MindGraphProjection;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        mindgraph: MindGraphService;
    }
}
/** Thrown when a projection mutation targets a session that is not live. */
export declare class MindGraphLiveSessionError extends Error {
    readonly name = "MindGraphLiveSessionError";
    constructor(sessionId: SessionId);
}
/**
 * Fold a session event log into one `MindGraph` document.
 *
 * Replay is last-write-wins for `node/put` (whole node) and `edge/put`, latest
 * position wins for `node/move`, and `delete` removes by id — nodes cascade to
 * their touching edges. `ask` records provenance only and has no visual
 * effect. Events outside the `mindgraph/` vocabulary, plus any `mindgraph/*`
 * subtype under an unseen `schemaVersion`, are skipped: the fold must never
 * refuse a session it does not understand.
 *
 * @param events - the complete session log in seq order.
 * @returns a fresh document; the fold never aliases log data into its output.
 */
export declare function foldMindGraph(events: readonly SessionEvent[]): MindGraph;
export declare function applyMindGraphService(ctx: Context): void;
//# sourceMappingURL=graph.d.ts.map