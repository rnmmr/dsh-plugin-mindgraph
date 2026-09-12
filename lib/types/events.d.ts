/**
 * MindGraph session-log event vocabulary.
 *
 * Every canvas change is appended to the owning session's durable log as one
 * of the five `mindgraph/*` events below (PRD-mindgraph §5.1). The canvas is
 * never stored separately: host and browser both replay the log and fold the
 * events back into a `MindGraph` document.
 *
 * The payloads carry a literal `schemaVersion: 1`, mirroring the
 * message-edit `message-tree/version` envelope convention so future readers
 * can reject older payload shapes without guessing.
 *
 * This module is host-only (imported from `graph.ts` / `api.ts`); the browser
 * client reads the folded document through `/mindgraph/graph`, never the raw
 * event stream.
 *
 * @module @deepseek-ai/dsh-client-mindgraph/events
 */
import type { MindNodeData, MindNodeType } from './types.ts';
/** Position of one canvas node, in canvas coordinates. */
export interface MindGraphPosition {
    x: number;
    y: number;
}
/** Payload of `mindgraph/node/put`: create or replace one node wholesale. */
export interface MindGraphNodePutData {
    schemaVersion: 1;
    nodeId: string;
    type: MindNodeType;
    position: MindGraphPosition;
    /**
     * Serialized node content. Carries `MindNodeData.type` redundantly with the
     * top-level `type` so the fold can rebuild a `MindNode` with no rewriting.
     */
    data: MindNodeData;
}
/** Payload of `mindgraph/node/move`: relocate a node without touching content. */
export interface MindGraphNodeMoveData {
    schemaVersion: 1;
    nodeId: string;
    position: MindGraphPosition;
}
/** Payload of `mindgraph/edge/put`: create or replace one edge. */
export interface MindGraphEdgePutData {
    schemaVersion: 1;
    edgeId: string;
    source: string;
    target: string;
    label?: string;
    /** Mark an edge animated (used for ai-response flows). */
    animated?: boolean;
}
/** Payload of `mindgraph/delete`: remove one node or edge by id. */
export interface MindGraphDeleteData {
    schemaVersion: 1;
    /** Node or edge id; node deletes cascade to their touching edges. */
    id: string;
}
/** Payload of `mindgraph/ask`: record one canvas question anchored to a node. */
export interface MindGraphAskData {
    schemaVersion: 1;
    /** The question the user asked on the canvas. */
    question: string;
    /** Node id the question was anchored to, if any. */
    from?: string;
    /** Client-generated stream id; `POST /mindgraph/abort` targets it. */
    streamId?: string;
    /** Answer text once the ask completes, for later provenance reads. */
    answer?: string;
}
declare module '@deepseek-ai/dsh-session/types' {
    interface SessionEventMap {
        /**
         * Create or replace one canvas node wholesale. Replay folds last-write-wins
         * by nodeId; `data` is the serialized node content of the `MindNode` it
         * restores, and `type` plus `data.type` are kept identical.
         */
        'mindgraph/node/put': MindGraphNodePutData;
        /** Relocate a node without touching its content; replay keeps the latest position. */
        'mindgraph/node/move': MindGraphNodeMoveData;
        /**
         * Create or replace one canvas edge. Replay folds last-write-wins by edgeId;
         * deleting one endpoint removes every edge touching it.
         */
        'mindgraph/edge/put': MindGraphEdgePutData;
        /**
         * Remove one node or edge. A node delete cascades to edges touching it; a
         * replay drops the target from whichever collection holds it.
         */
        'mindgraph/delete': MindGraphDeleteData;
        /**
         * Record one canvas question anchored to a node. Carries provenance for
         * pinned AI answers (`ai-response` nodes); `answer` is filled in when the
         * ask finishes so replay can surface the final text.
         */
        'mindgraph/ask': MindGraphAskData;
    }
}
//# sourceMappingURL=events.d.ts.map