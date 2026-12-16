/**
 * Official-conversation continuation: a canvas ask that references the newest
 * transcript block as a whole belongs to the official conversation, so the
 * host composer submits it as a normal turn instead of the canvas ask loop
 * creating a canvas card.
 */
import type { MindNodeData } from '../types.ts';
import type { AskReferenceClient } from './graph-api.ts';
/** Board fields the official-continuation test reads. */
interface BoardNode {
    readonly id: string;
    readonly data: Pick<MindNodeData, 'readonly' | 'source'>;
}
/**
 * Whether this ask continues the official conversation: exactly one
 * whole-block reference to the newest assistant transcript card. A line
 * range, a second reference, a user card, or an earlier block all describe a
 * canvas-scoped question instead.
 * @param references - the composer chips decoded for the canvas ask.
 * @param nodes - the live board nodes.
 * @returns true when the question should be submitted to the official session.
 */
export declare function referencesLastOfficialAssistant(references: readonly AskReferenceClient[], nodes: readonly BoardNode[]): boolean;
export {};
//# sourceMappingURL=official-ask.d.ts.map