/**
 * Whether the user has highlighted a non-empty run of text. A collapsed
 * selection (caret) or an empty one must not win over node copy.
 * @param sel - the window/frame selection, or null when none exists.
 * @returns true when a non-empty range is selected.
 */
export function hasLiveSelection(sel) {
    return sel !== null && sel !== undefined && !sel.isCollapsed && sel.toString().length > 0;
}
//# sourceMappingURL=selection.js.map