/**
 * Tool-row presentation: turn a raw tool name plus its argument text into the
 * family and one-line summary a conversation row shows, mirroring the official
 * chat's tool cards (`读取 package.json`, `运行命令 …`). Pure — no React, no
 * DOM — so both the node card and unit tests can share it.
 */
/** Tool families the canvas renders with distinct copy and glyphs. */
export type ToolKind = 'read' | 'list' | 'search' | 'shell' | 'edit' | 'web' | 'generic';
/** One row's resolved family and summary. */
export interface ToolPresentation {
    kind: ToolKind;
    /** One-line argument summary; the tool name when nothing better exists. */
    summary: string;
}
/**
 * Classify a tool name into the canvas's presentation families. Prefixes win
 * over substrings so `read_terminal` reads as a read rather than a shell.
 * @param name - raw tool name (e.g. `read`, `pwsh`, `search_keyword`).
 * @returns the matching family, `generic` when nothing fits.
 */
export declare function toolKind(name: string): ToolKind;
/**
 * Pick the row summary out of a tool call's argument text. Tolerates the
 * partial JSON a streaming call carries: a complete known field wins even when
 * the object has not closed yet, otherwise the first argument line is used.
 * @param name - raw tool name, the fallback summary.
 * @param label - argument text (JSON, partial JSON, or the first args line).
 * @returns one collapsed row's summary text.
 */
export declare function toolSummary(name: string, label: string): string;
/**
 * Resolve one tool row's family and summary. A `generic` tool keeps its name
 * as the summary: without a family title, the name is the only useful label.
 * @param name - raw tool name.
 * @param label - argument text.
 * @returns the row's presentation.
 */
export declare function toolPresentation(name: string, label: string): ToolPresentation;
/**
 * Parse a tool call's argument text for callers that need fields beyond the
 * row summary (read windows, shell commands).
 * @param label - argument text (complete JSON, partial JSON, or args line).
 * @returns the parsed object, or undefined for partial/non-object text.
 */
export declare function toolArgs(label: string): Record<string, unknown> | undefined;
//# sourceMappingURL=tool-presentation.d.ts.map