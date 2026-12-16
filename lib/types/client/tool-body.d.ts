/**
 * Tool-body derivation: turn a call's raw result text into the props the
 * official ui-primitives read card draws (numbered lines, total lines, banner
 * title, grammar hint). Pure — no React, no DOM — so the node card and unit
 * tests share it.
 */
import type { ReadBlockLine } from '@deepseek-ai/dsh-client-ui-primitives';
/** One read card's derived content. */
export interface ReadBodyModel {
    /** Lines in file order, keeping the file's own numbering. */
    lines: ReadBlockLine[];
    /** Total line count when the result states it; the window length otherwise. */
    totalLines: number;
    /** Banner title: the file path when the result carries one. */
    title?: string;
    /** Grammar hint derived from the path's extension, when known. */
    lang?: string;
}
/**
 * Derive the read card's numbered window from a call's result text.
 *
 * Handles the three shapes a canvas call produces: the DSH read envelope, the
 * mindgraph `read_line` JSON envelope (which states its window and total), and
 * any other text (numbered from line 1). Falls back to the call's argument
 * start line when the result does not state one.
 * @param body - complete tool result text.
 * @param args - parsed call arguments, when available.
 * @param fallbackTitle - banner title when the result names no path.
 * @returns the read card's content.
 */
export declare function readBody(body: string, args: Record<string, unknown> | undefined, fallbackTitle?: string): ReadBodyModel;
/**
 * Read a shell call's command from its parsed arguments.
 * @param args - parsed call arguments.
 * @param fallback - the raw argument line when no `command` field exists.
 * @returns the command text to render on the prompt line.
 */
export declare function terminalCommand(args: Record<string, unknown> | undefined, fallback: string): string;
//# sourceMappingURL=tool-body.d.ts.map