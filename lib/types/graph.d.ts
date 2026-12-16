import type { Context } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { MindGraph, MindNode, MindNodeData, MindNodeType } from './types.ts';
/**
 * Infer a node's display title from its markdown body: the first `#` heading,
 * or '未命名' when the body has none. Nodes no longer carry a separate label
 * row — the title lives in the markdown (PRD: 标题写 md 里).
 */
export declare function headingOf(lines: string[] | undefined): string;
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
    /** Source anchor on the source node (see MindEdge.sourceHandle). */
    sourceHandle?: string;
}
/**
 * A session-bound canvas projection over the per-session storage document.
 *
 * Reads resolve the in-memory document (seeding from storage on first visit,
 * so a cold restart shows the persisted canvas). Mutations update the
 * document and persist it; once the document holds content, the Session is
 * marked engaged (one balanced non-surface fake turn) so the Host does not
 * reuse it as a blank Session.
 */
export interface MindGraphProjection {
    /** Resolve the session's canvas document, seeding an empty graph on first visit. */
    graph(): Promise<MindGraph>;
    /** Insert or wholesale-replace a node and persist; returns the stored node. */
    addNode(input: MindGraphNodeInput): Promise<MindNode>;
    /** Replace a node's content and persist; undefined when the node is absent. */
    updateNode(id: string, data: MindNodeData): Promise<MindNode | undefined>;
    /** Remove the node or edge and persist; deleting a node cascades its touching edges. */
    removeNode(id: string): Promise<void>;
    /** Add or replace an edge and persist. */
    addEdge(input: MindGraphEdgeInput): Promise<void>;
    /** Render a compact text digest of the graph for the LLM system prompt. */
    describe(): Promise<string>;
    /** Search node labels/content for a keyword; returns node summaries. */
    search(keyword: string): Promise<Array<{
        id: string;
        label: string;
        snippet: string;
    }>>;
}
/** Host service surface: binds one session's graph projection. */
export interface MindGraphService {
    /**
     * Bind a projection for one session; canvases are independent per session.
     * @param sessionId - session whose canvas document the projection reads and writes.
     * @returns the projection bound to that session, throwing for a session that is not live.
     */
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
export declare function applyMindGraphService(ctx: Context): void;
//# sourceMappingURL=graph.d.ts.map