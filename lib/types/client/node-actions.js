/**
 * Actions a block kind offers, in menu order.
 * - A note edits in place.
 * - A conversation block converts to a note, or clones (optionally as a note).
 * - An official block is host-owned: clone only.
 * @param kind - the block's classified kind.
 * @returns the permitted action ids.
 */
export function nodeActions(kind) {
    switch (kind) {
        case 'note': return ['edit', 'clone'];
        case 'conversation': return ['to-note', 'clone', 'clone-note'];
        case 'official': return ['clone', 'clone-note'];
    }
}
/**
 * Localized label for one action.
 * @param id - the action id.
 * @param t - the mindgraph translator.
 * @returns the localized menu label.
 */
export function nodeActionLabel(id, t) {
    switch (id) {
        case 'edit': return t('node.actions.edit');
        case 'to-note': return t('node.actions.outputOnly');
        case 'clone': return t('node.actions.clone');
        case 'clone-note': return t('node.actions.cloneOutputOnly');
    }
}
//# sourceMappingURL=node-actions.js.map