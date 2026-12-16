/**
 * MindGraph reference model + codec. A "reference" is a link from the
 * composer draft back to a canvas node (whole node) or a line range inside
 * a node (paragraph selection). The `ref` string is self-contained JSON
 * (encodeURIComponent'd) so the reference codec can render the model text
 * without session state — the canvas snapshot lives inside the ref at
 * insertion time.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { ReferenceInsert } from '@deepseek-ai/dsh-client-ui-input-trigger/client';
/**
 * A canvas reference target.
 * `startLine` undefined means "whole node"; otherwise [startLine, endLine]
 * is the 1-based inclusive paragraph range the reference pinned.
 */
export interface MindRef {
    /** Canvas node id (ReactFlow node id, e.g. `node-...`). */
    nodeId: string;
    /** Node label at insertion time (navigable fallback). */
    label: string;
    /** Node content revision captured at reference time (snapshot id). */
    revision?: number;
    /** 1-based inclusive first pinned line. Absent = whole node. */
    startLine?: number;
    /** 1-based inclusive last pinned line. Absent = whole node. */
    endLine?: number;
    /** The exact selected text (paragraph refs only). */
    text?: string;
}
/** Source name under which the reference codec is registered. */
export declare const MINDGRAPH_REF_SOURCE = "mindgraph";
/** Encode a MindRef into the opaque `ref` string carried by a chip. */
export declare function encodeRef(ref: MindRef): string;
/** Decode a chip's `ref` string back into a MindRef. */
export declare function decodeRef(ref: string): MindRef | undefined;
/**
 * Infer a node's display title from its markdown body: the first `#` heading,
 * or '未命名' when the body has none. Nodes have no separate label row — the
 * title lives in the markdown.
 */
export declare function headingOf(lines: readonly string[] | undefined): string;
/** Human-readable label shown on the chip. */
export declare function refLabel(ref: MindRef): string;
/** Clipboard / persistence projection of one reference. */
export declare function refClipboardText(ref: MindRef): string;
/**
 * Remove the draft's reference chips from its clipboard projection, leaving
 * the typed question. A canvas ask that continues the official conversation
 * sends only what the user wrote (the transcript already holds the block the
 * chip pointed at), not the chip's protocol text.
 * @param draft - the composer's clipboard-text projection.
 * @param occurrences - the draft's chips, in clipboard-text coordinates.
 * @returns the draft without canvas reference chips.
 */
export declare function stripReferenceChips(draft: string, occurrences: readonly {
    readonly source: string;
    readonly offset: number;
    readonly length: number;
}[]): string;
/** The model-form text handed to the LLM at submission. Emits the node-tag
      label syntax (short id + optional revision + line range) so the AI can
      mirror it in answers, and the canvas renders it back as a jump chip. */
export declare function refModelText(ref: MindRef): string;
/** Build a ReferenceInsert (composer chip payload) from a MindRef. */
export declare function buildReferenceInsert(ref: MindRef): ReferenceInsert;
/** Reference codec / source registration (root ctx, once per plugin). */
export declare function registerMindGraphReferenceSource(ctx: ClientContext): void;
//# sourceMappingURL=refs.d.ts.map