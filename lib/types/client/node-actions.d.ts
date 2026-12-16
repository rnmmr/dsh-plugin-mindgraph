/**
 * Per-block action matrix. A block's kind decides which node actions exist:
 * the canvas node menu and the right-click menu both read this list, so the
 * two entry points cannot drift apart.
 */
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
import type { MindBlockKind } from './node-output.ts';
/** One operation a block kind permits. */
export type NodeActionId = 'edit' | 'to-note' | 'clone' | 'clone-note';
/**
 * Actions a block kind offers, in menu order.
 * - A note edits in place.
 * - A conversation block converts to a note, or clones (optionally as a note).
 * - An official block is host-owned: clone only.
 * @param kind - the block's classified kind.
 * @returns the permitted action ids.
 */
export declare function nodeActions(kind: MindBlockKind): readonly NodeActionId[];
/**
 * Localized label for one action.
 * @param id - the action id.
 * @param t - the mindgraph translator.
 * @returns the localized menu label.
 */
export declare function nodeActionLabel(id: NodeActionId, t: TranslateNS<'mindgraph'>): string;
//# sourceMappingURL=node-actions.d.ts.map