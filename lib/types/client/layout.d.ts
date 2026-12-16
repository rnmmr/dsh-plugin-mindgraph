/**
 * Auto-arrange layout for the MindGraph board.
 *
 * Pure, deterministic, dependency-free. The board has one structural
 * backbone — the blue conversation mainline (`mainline: true` transcript
 * nodes, ordered by their `source.seq`) — and everything else hangs off it
 * through edges. The arrangement keeps the mainline as a vertical spine and
 * grows side branches from each spine node; nodes unreachable from the
 * spine stack in a single column to the right.
 *
 * Geometry (why nothing can overlap):
 * - every branch belongs to one anchor spine node and one side;
 * - per anchor x is partitioned into disjoint bands: the spine box
 *   `[0, w]`, left-depth columns at `x < 0`, right-depth columns at
 *   `x > spine right edge` — different anchors can never collide in x;
 * - per anchor y is one contiguous band centered on the anchor; the spine
 *   visitor advances by the band bottom, so the next anchor's band starts
 *   past the previous one's bottom, and y-collision is impossible too.
 */
import type { Edge, Node } from 'reactflow';
/** Vertical gap between mainline nodes (below the taller of anchor/band). */
export declare const CHAIN_GAP = 56;
/** Vertical gap between stacked branch cards inside one column. */
export declare const STACK_GAP = 42;
/** Horizontal gap between the spine and depth columns (and outside columns). */
export declare const DEPTH_GAP = 56;
/** Depth columns beyond this are capped into the outermost column. */
export declare const MAX_DEPTH_COL = 2;
export type LayoutSide = 'left' | 'right';
/** The mainline transcript ordinal of a node (`source.seq`), Infinity when
    the node carries no source (never on the mainline). */
export declare function chainSeqOf(node: Node): number;
/** True when a node sits on the conversation mainline (blue chain). */
export declare function isMainline(node: Node): boolean;
/** Best-effort node size: measured reactflow dims win, else estimate from
    the stored content/width so a layout can run before measurement lands. */
export declare function estimateSize(node: Node, defaultWidth?: number): {
    width: number;
    height: number;
};
/**
 * Lay out every node into non-overlapping positions. Same input always
 * yields the same output (order sources: mainline seq, then branch BFS
 * visit order sorted by original y/x, then orphan y/x).
 *
 * @returns new Node objects (input nodes untouched) carrying fresh
 *          positions in the arranged order.
 */
export declare function composeLayout(nodes: Node[], edges: Edge[], defaultWidth?: number): Node[];
/** Bounding box of a placed node (for overlap assertions in tests). */
export declare function boundsOf(n: Node): {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** True when two boxes overlap (strictly positive intersection). */
export declare function overlaps(a: {
    x: number;
    y: number;
    w: number;
    h: number;
}, b: {
    x: number;
    y: number;
    w: number;
    h: number;
}): boolean;
//# sourceMappingURL=layout.d.ts.map