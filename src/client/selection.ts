/**
 * Copy interception helper for the canvas: distinguishes a live text
 * selection (which the browser should copy natively) from a merely
 * selected node (which the plugin copies as whole-node content).
 */
export interface SelectionLike {
  readonly isCollapsed: boolean
  toString(): string
}

/**
 * Whether the user has highlighted a non-empty run of text. A collapsed
 * selection (caret) or an empty one must not win over node copy.
 * @param sel - the window/frame selection, or null when none exists.
 * @returns true when a non-empty range is selected.
 */
export function hasLiveSelection(sel: SelectionLike | null | undefined): boolean {
  return sel !== null && sel !== undefined && !sel.isCollapsed && sel.toString().length > 0
}
