/** The DSH read result envelope: `<path>…</path>\n<type>file</type>\n<content>…`. */
const READ_ENVELOPE = /^<path>([^\n]*)<\/path>\n<type>file<\/type>\n<content>\n([\s\S]*)\n<\/content>\s*$/u;
/** Extensions the code card renders with a grammar; anything else stays plain. */
const GRAMMAR_EXTENSIONS = new Set([
    'ts', 'tsx', 'js', 'jsx', 'json', 'md', 'css', 'html', 'py', 'sh', 'ps1', 'psm1',
    'yml', 'yaml', 'toml', 'rs', 'go', 'java', 'c', 'cpp', 'h', 'sql',
]);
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
export function readBody(body, args, fallbackTitle) {
    const envelope = READ_ENVELOPE.exec(body.trim());
    if (envelope !== null) {
        const path = envelope[1];
        const parsed = guttedLines(envelope[2], positiveInteger(args?.offset) ?? 1);
        const lang = language(path);
        return {
            lines: parsed.lines,
            totalLines: parsed.totalLines,
            ...(path.length > 0 ? { title: path } : titleOf(fallbackTitle)),
            ...(lang === undefined ? {} : { lang }),
        };
    }
    const parsed = parseObject(body);
    const content = typeof parsed?.content === 'string' ? parsed.content : undefined;
    if (content !== undefined) {
        const start = positiveInteger(parsed?.startLine) ?? positiveInteger(args?.startLine) ?? 1;
        const lines = numberLines(content, start);
        const total = positiveInteger(parsed?.totalLines) ?? lines.length;
        const nodeId = typeof parsed?.nodeId === 'string' && parsed.nodeId.length > 0 ? parsed.nodeId : undefined;
        return {
            lines,
            totalLines: Math.max(total, start + lines.length - 1),
            ...titleOf(nodeId ?? fallbackTitle),
        };
    }
    const lines = numberLines(body, positiveInteger(args?.offset) ?? positiveInteger(args?.startLine) ?? 1);
    return {
        lines,
        totalLines: lines.length,
        ...titleOf(fallbackTitle),
    };
}
/** Spread a title only when one exists. */
function titleOf(title) {
    return title === undefined ? {} : { title };
}
/**
 * Read a shell call's command from its parsed arguments.
 * @param args - parsed call arguments.
 * @param fallback - the raw argument line when no `command` field exists.
 * @returns the command text to render on the prompt line.
 */
export function terminalCommand(args, fallback) {
    const command = typeof args?.command === 'string' ? args.command.trim() : '';
    if (command.length > 0)
        return command;
    // The row label is clipped to one row, so the arguments often no longer
    // parse as JSON; read the command field straight out of the fragment.
    const partial = /"command"\s*:\s*"((?:[^"\\]|\\.)*)"?/u.exec(fallback)?.[1];
    if (partial === undefined)
        return fallback;
    try {
        return JSON.parse(`"${partial}"`);
    }
    catch {
        return partial;
    }
}
/** Number `text`'s lines from `start`, keeping blank lines. */
function numberLines(text, start) {
    return text.split('\n').map((line, index) => ({ number: start + index, text: line }));
}
/** The read tool's own gutter: `N: ` (or `N:` on a blank line). */
const READ_GUTTER = /^(\d+): ?(.*)$/u;
/** The read tool's trailing window note, which states the file's total. */
const READ_END_NOTE = /^\(End of file - total (\d+) lines?\)$/u;
/**
 * Read the read tool's already-gutter-numbered window. The tool prefixes every
 * line with its file number, so the card must reuse that number instead of
 * numbering again; a trailing `(End of file - total N lines)` note becomes the
 * card's total and is not a content line.
 * @param text - the envelope's `<content>` payload.
 * @param start - window start used only when the payload carries no gutters.
 * @returns the content lines and the file's total line count.
 */
function guttedLines(text, start) {
    const raw = text.split('\n');
    const gutterMatches = raw.filter(line => READ_GUTTER.test(line)).length;
    if (gutterMatches === 0) {
        const lines = numberLines(text, start);
        return { lines, totalLines: lines.length };
    }
    const lines = [];
    let totalLines = 0;
    for (const line of raw) {
        const note = READ_END_NOTE.exec(line.trim());
        if (note !== null) {
            totalLines = Number(note[1]);
            continue;
        }
        const match = READ_GUTTER.exec(line);
        if (match === null)
            continue;
        lines.push({ number: Number(match[1]), text: match[2] });
    }
    return { lines, totalLines: Math.max(totalLines, lines.at(-1).number) };
}
/** Positive integer argument, or undefined for anything else. */
function positiveInteger(value) {
    return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : undefined;
}
/** Parse a complete JSON object, or undefined for non-object text. */
function parseObject(text) {
    const trimmed = text.trim();
    if (!trimmed.startsWith('{'))
        return undefined;
    try {
        return JSON.parse(trimmed);
    }
    catch {
        return undefined;
    }
}
/** Grammar hint for a path's extension, when the card supports it. */
function language(path) {
    const extension = /\.([A-Za-z0-9]+)$/u.exec(path)?.[1]?.toLowerCase();
    return extension !== undefined && GRAMMAR_EXTENSIONS.has(extension) ? extension : undefined;
}
//# sourceMappingURL=tool-body.js.map