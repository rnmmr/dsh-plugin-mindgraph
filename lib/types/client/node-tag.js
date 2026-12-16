/** The full tag envelope: markdown looks like `[[画布节点 <id> @vN 第A-B行] caption]`.
      Spaces around the line marker are tolerated (`第 3-5 行`). */
const TAG_RE = /\[\[画布节点\s+([A-Za-z0-9_-]+?)(?:\s+@v(\d+))?(?:\s+第\s*(\d+)(?:\s*-\s*(\d+))?\s*行)?\]\s*([^\]]*?)\]/gm;
/** Display label for a scanned tag (caption preferred, compact fallback). */
export function tagLabel(tag) {
    return tag.caption.length > 0 ? tag.caption : tagFallbackLabel(tag);
}
/** Scan markdown for node tags and rewrite them to inline-code placeholders.
      The placeholder's code text IS the display label — ui-primitives renders
      inline-code tokens literally, and its file-mention resolver keys on that
      same text. Tags whose short id cannot be uniquely resolved against the
      live node ids are left as authored prose (no chip, no jump). */
export function scanNodeTags(content, nodeIds) {
    const tags = [];
    const patched = content.replace(TAG_RE, (_whole, short, rev, start, end, caption) => {
        if (nodeIds !== undefined && resolveShortId(short, nodeIds) === undefined)
            return _whole;
        const tag = {
            shortId: short,
            ...(rev !== undefined ? { revision: Number(rev) } : {}),
            ...(start !== undefined ? { startLine: Number(start), endLine: end !== undefined ? Number(end) : Number(start) } : {}),
            caption: caption.trim(),
        };
        tags.push(tag);
        return `\`${tagLabel(tag).replace(/[`]/g, '')}\``;
    });
    return { text: patched, tags };
}
/** The tail segment of a node id: text after its last dash, or the id itself. */
function idTail(id) {
    return id.slice(id.lastIndexOf('-') + 1);
}
/** One node's short id: the last `-` segment, head-clipped to 8 chars. */
export function shortIdOf(nodeId) {
    const tail = idTail(nodeId);
    return tail.length > 8 ? tail.slice(0, 8) : tail;
}
/** Unique tail-segment resolve a short id against the live node ids.
      A short id is matched against the LAST dash segment of each node id
      (the node identity tail — `9` matches `...-9`, `25` matches
      `...-25`), or the whole id. Undefined when zero or multiple nodes
      share the segment prefix (ambiguous). */
export function resolveShortId(short, nodeIds) {
    const lower = short.toLowerCase();
    const candidates = nodeIds.filter((id) => {
        const tail = idTail(id.toLowerCase());
        return tail.startsWith(lower) || id.toLowerCase() === lower;
    });
    return candidates.length === 1 ? candidates[0] : undefined;
}
/** Compose the tag's compact fallback label. Mirrors the reference source the
      model sees (`[[画布节点 …]]`), so it is protocol-adjacent, not UI copy. */
function formatTagRef(tag) {
    const lines = tag.startLine !== undefined
        ? tag.endLine !== undefined && tag.endLine > tag.startLine
            ? `·${tag.startLine}-${tag.endLine}行`
            : `·${tag.startLine}行`
        : '';
    return `节点 ${tag.shortId}${lines}`;
}
/** Human-readable compact label for the chip (no caption case). */
export function tagFallbackLabel(tag) {
    return formatTagRef(tag);
}
/**
 * Relocate a referenced line range from its revision snapshot onto the
 * node's CURRENT lines. When the count matches, offsets are identity.
 * Otherwise a longest-common-subsequence diff shifts the range by matching
 * the snapshot lines inside the current text (insertion/deletion tolerant).
 * @returns the relocated 1-based inclusive range, or undefined when the
 *   snapshot no longer matches anywhere (content drifted beyond recovery).
 */
export function relocateLineRange(snapshotLines, currentLines, startLine, endLine) {
    const start = Math.max(1, startLine);
    const end = Math.max(start, endLine);
    if (snapshotLines.length === 0 || currentLines.length === 0)
        return undefined;
    if (currentLines.length === snapshotLines.length) {
        const cs = Math.min(start, currentLines.length);
        const ce = Math.min(end, currentLines.length);
        return { startLine: cs, endLine: ce };
    }
    // LCS table over the two line arrays (O(n·m) — node cards are small).
    const n = snapshotLines.length;
    const m = currentLines.length;
    // No shared line anywhere: the snapshot content vanished; the range cannot
    // be mapped (count mismatch would otherwise silently map to line 1).
    if (!snapshotLines.some(line => currentLines.includes(line)))
        return undefined;
    const dp = new Array(n + 1);
    for (let i = 0; i <= n; i++)
        dp[i] = new Uint32Array(m + 1);
    for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
            dp[i][j] = snapshotLines[i] === currentLines[j]
                ? dp[i + 1][j + 1] + 1
                : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
    }
    // Walk the alignment until the snapshot line before `start` is consumed;
    // `sj` then counts the current lines before the referenced range, so the
    // range shifts by the current lines inserted minus those deleted.
    let si = 0;
    let sj = 0;
    while (si < n && sj < m && si < start - 1) {
        if (snapshotLines[si] === currentLines[sj] && dp[si][sj] === dp[si + 1][sj + 1] + 1) {
            si++;
            sj++;
        }
        else if (dp[si + 1][sj] >= dp[si][sj + 1]) {
            // snapshot line deleted from current.
            si++;
        }
        else {
            // current line inserted before the referenced range.
            sj++;
        }
    }
    const relocatedStart = sj + 1;
    if (relocatedStart > m)
        return undefined;
    const relocatedEnd = Math.min(end + relocatedStart - start, m);
    return { startLine: relocatedStart, endLine: relocatedEnd };
}
//# sourceMappingURL=node-tag.js.map