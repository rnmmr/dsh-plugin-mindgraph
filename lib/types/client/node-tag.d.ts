/**
 * Canvas node tag model: the inline markdown label the AI writes to cite a
 * canvas node. Tags are authored text inside node cards / chat answers:
 *
 *   [[画布节点 abc123f @v3 第3-5行] 注释说明]
 *   [[画布节点 abc123f @v3] 注释说明]            ← whole node
 *   [[画布节点 abc123f 第3-5行]]                ← optional parts
 *
 * - `abc123f` is a SHORT id (8 chars of the node id tail). Resolution does a
 *   unique-prefix match against the live board.
 * - `@v3` is the revision captured when the reference was made; line
 *   relocation diffs that snapshot against the node's current lines.
 * - The bracketed caption is preferred for display; without it the chip
 *   shows a compact `节点 <short> · <lines>` form.
 */
export interface MindNodeTag {
    /** The authored short id, as written. */
    shortId: string;
    /** Revision captured at reference time; absent = whole node / no version. */
    revision?: number;
    /** 1-based inclusive referenced line range; absent = whole node. */
    startLine?: number;
    endLine?: number;
    /** Display caption (the part after the `]`); may be empty. */
    caption: string;
}
/** Display label for a scanned tag (caption preferred, compact fallback). */
export declare function tagLabel(tag: MindNodeTag): string;
/** Scan markdown for node tags and rewrite them to inline-code placeholders.
      The placeholder's code text IS the display label — ui-primitives renders
      inline-code tokens literally, and its file-mention resolver keys on that
      same text. Tags whose short id cannot be uniquely resolved against the
      live node ids are left as authored prose (no chip, no jump). */
export declare function scanNodeTags(content: string, nodeIds?: readonly string[]): {
    text: string;
    tags: MindNodeTag[];
};
/** One node's short id: the last `-` segment, head-clipped to 8 chars. */
export declare function shortIdOf(nodeId: string): string;
/** Unique tail-segment resolve a short id against the live node ids.
      A short id is matched against the LAST dash segment of each node id
      (the node identity tail — `9` matches `...-9`, `25` matches
      `...-25`), or the whole id. Undefined when zero or multiple nodes
      share the segment prefix (ambiguous). */
export declare function resolveShortId(short: string, nodeIds: readonly string[]): string | undefined;
/** Human-readable compact label for the chip (no caption case). */
export declare function tagFallbackLabel(tag: MindNodeTag): string;
/**
 * Relocate a referenced line range from its revision snapshot onto the
 * node's CURRENT lines. When the count matches, offsets are identity.
 * Otherwise a longest-common-subsequence diff shifts the range by matching
 * the snapshot lines inside the current text (insertion/deletion tolerant).
 * @returns the relocated 1-based inclusive range, or undefined when the
 *   snapshot no longer matches anywhere (content drifted beyond recovery).
 */
export declare function relocateLineRange(snapshotLines: readonly string[], currentLines: readonly string[], startLine: number, endLine: number): {
    startLine: number;
    endLine: number;
} | undefined;
//# sourceMappingURL=node-tag.d.ts.map