/**
 * Node revision service: per-node content snapshots over storage.
 *
 * Revisions are lazy: a snapshot is written only when a node is referenced
 * (the reference tag carries the version) or when the user saves one from
 * the settings popover. Editing a node never bumps a revision on its own —
 * the graph document remains the sole source of current content; this unit
 * only keeps the history that references resolve against.
 *
 * Documents live in a dedicated storage KvUnit (`mindgraph_versions`), keyed
 * per session, so the graph diff (sameNode) never sees revision metadata.
 */
import type { Context } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
/** One immutable snapshot of a node's markdown lines. */
export interface NodeRevision {
    /** Monotonic per-node revision number; the latest is `current`. */
    revision: number;
    /** Content at snapshot time (1 entry per line/paragraph). */
    lines: string[];
    /** Epoch millis when the snapshot was taken. */
    at: number;
}
/** A node's full revision history (newest last). */
export interface NodeVersionHistory {
    /** Latest revision number, 0 when no snapshot exists yet. */
    current: number;
    /** Snapshots in ascending revision order (never empty once current > 0). */
    versions: NodeRevision[];
}
/** Per-session projection over the version unit. */
export interface MindGraphVersionsProjection {
    /**
     * Lazy snapshot: when the node's current lines differ from the latest
     * snapshot, append a new revision and return it — otherwise the existing
     * current revision. A reference tag asks for the returned revision.
     */
    ensureRevision(nodeId: string, lines: string[]): Promise<number>;
    /**
     * Explicit snapshot: same content-dedup as ensureRevision, exposed for the
     * manual "save version" action in the node settings popover.
     */
    saveRevision(nodeId: string, lines: string[]): Promise<number>;
    /** Read one node's snapshot history (empty document when none exists). */
    history(nodeId: string): Promise<NodeVersionHistory>;
    /** Resolve a specific revision's lines, or undefined when unknown. */
    linesOf(nodeId: string, revision: number): Promise<string[] | undefined>;
    /** Drop a node's history (node delete / board clear). */
    clearNode(nodeId: string): Promise<void>;
}
/** Host service surface: binds one session's node-revision projection. */
export interface MindGraphVersionsService {
    /**
     * Bind a projection for one session.
     * @param sessionId - session whose revision document the projection reads and writes.
     * @returns the revision projection bound to that session.
     */
    session(sessionId: SessionId): MindGraphVersionsProjection;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        mindgraphVersions: MindGraphVersionsService;
    }
}
export declare function applyMindGraphVersionsService(ctx: Context): void;
//# sourceMappingURL=versions.d.ts.map