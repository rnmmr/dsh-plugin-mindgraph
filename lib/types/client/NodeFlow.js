import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Conversation-flow body parts for a node card: the question header, one
 * process group per contiguous run of reasoning/tool rows, and paragraph
 * blocks with per-line handles. Mirrors the official Chat view's column (step
 * process → answer text) using the same ui-primitives, without importing
 * another feature package's internals.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Handle, Position } from 'reactflow';
import { DisclosureRow, IconApiOutlineRegular, IconBrowseOutlineRegular, IconEditOutlineRegular, IconGlobeOutlineRegular, IconSearchOutlineRegular, IconSparkleRegular, IconThinkOutlineRegular, MarkdownText, ReadBlock, TerminalBlock, UserMessageBubble, renderBlocks, } from '@deepseek-ai/dsh-client-ui-primitives';
import { toolArgs, toolPresentation } from "./tool-presentation.js";
import { readBody, terminalCommand } from "./tool-body.js";
/** Render one top-level mdast block with the ui-primitives pipeline. */
function renderOne(block, context) {
    return renderBlocks([{ node: block.node, key: 0 }], context)[0] ?? null;
}
/** A markdown block row: renders its mdast node via the ui-primitives
 *  pipeline, and on hover reveals a dot handle on each side (original app
 *  parity). */
export function MarkdownBlock({ block, context, highlighted }) {
    const [hovered, setHovered] = useState(false);
    const handleOpacity = hovered ? 'mg-handle-p-on' : '';
    const isHr = block.node.type === 'thematicBreak';
    const isHighlighted = highlighted && !isHr;
    const handle = !isHr && (_jsxs(_Fragment, { children: [_jsx(Handle, { type: "source", position: Position.Left, id: `handle-p-left-${block.startLine}`, onMouseDown: e => e.stopPropagation(), onPointerDown: e => e.stopPropagation(), className: `mg-handle-p mg-handle-p-left ${handleOpacity}`, style: { top: '50%', transform: 'translateY(-50%)' }, children: _jsx("span", { className: "mg-handle-p-dot" }) }), _jsx(Handle, { type: "source", position: Position.Right, id: `handle-p-right-${block.startLine}`, onMouseDown: e => e.stopPropagation(), onPointerDown: e => e.stopPropagation(), className: `mg-handle-p mg-handle-p-right ${handleOpacity}`, style: { top: '50%', transform: 'translateY(-50%)' }, children: _jsx("span", { className: "mg-handle-p-dot" }) })] }));
    const wrap = (children, extraClass = '') => (_jsxs("div", { className: `mg-para ${extraClass}${isHighlighted ? ' mg-highlight' : ''}`, "data-line-number": block.startLine, onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), children: [handle, children] }));
    if (isHr)
        return _jsx("div", { className: "mg-block-row", "data-line-number": block.startLine, children: _jsx("hr", {}) });
    if (block.node.type === 'table') {
        return wrap(_jsx("div", { className: "mg-table-wrap", children: renderOne(block, context) }), 'mg-para-table');
    }
    if (block.node.type === 'list') {
        // The ui-primitives pipeline renders the whole list (ol/ul) with its
        // markers; it is one block, so it gets one handle pair.
        return wrap(renderOne(block, context), 'mg-para-list');
    }
    return wrap(renderOne(block, context));
}
/** First line of a reasoning block, markers stripped (the settled preview). */
function firstThinkingLine(text) {
    const newline = text.indexOf('\n');
    return newline === -1 ? text : text.slice(0, newline);
}
/**
 * First line of the latest completed paragraph — the preview the chat advances
 * while a reasoning block still streams, so the summary never shows a half-
 * typed sentence.
 */
function latestThinkingParagraphLine(text) {
    let summary = '';
    let paragraphStart = 0;
    const separator = /\r?\n(?:[\t ]*\r?\n)+/g;
    for (;;) {
        const nextParagraph = separator.exec(text);
        const paragraphEnd = nextParagraph === null ? text.length : nextParagraph.index;
        const newline = text.indexOf('\n', paragraphStart);
        if (newline !== -1 && newline <= paragraphEnd) {
            const candidate = text.slice(paragraphStart, newline).trim();
            if (candidate.length > 0)
                summary = candidate;
        }
        if (nextParagraph === null)
            return summary;
        paragraphStart = nextParagraph.index + nextParagraph[0].length;
    }
}
/**
 * Inline reasoning disclosure, rendered the way the chat transcript renders a
 * think block: the official 24px row (think icon, title, dot separator,
 * one-line preview, hover chevron) opening into the complete Markdown in
 * compact typography, indented under the title with no panel chrome.
 * Reasoning is process, not referenceable content, so the row opts out of the
 * canvas's text-lift flow.
 */
export function ReasoningRow({ text, labels, t, running = false }) {
    const [open, setOpen] = useState(false);
    const preview = useMemo(() => (running
        ? latestThinkingParagraphLine(text)
        : firstThinkingLine(text)).replaceAll('**', ''), [running, text]);
    return (_jsx("div", { className: "mg-node-reasoning", "data-no-ref": true, onDoubleClick: event => event.stopPropagation(), children: _jsx(DisclosureRow, { className: "mg-node-reasoning-disclosure", rowClassName: "mg-node-reasoning-row", titleClassName: "mg-node-reasoning-title", contentClassName: "mg-node-reasoning-content", icon: _jsx(IconThinkOutlineRegular, { size: 14 }), title: t('node.reasoning.title'), open: open, expandable: true, expandOnRowClick: true, running: running, onToggle: () => setOpen(value => !value), collapsedContent: preview.length > 0 ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mg-node-reasoning-sep", "aria-hidden": true }), _jsx("span", { className: "mg-node-reasoning-summary", "data-streaming": running || undefined, children: preview })] })) : undefined, children: _jsx("div", { className: "mg-node-reasoning-body", children: _jsx(MarkdownText, { text: text, streaming: running, labels: labels, variant: "compact", omitHtml: true }) }) }) }));
}
/** Content lines a node's tool card shows before collapsing, matching the chat row. */
const TOOL_BODY_MAX_LINES = 8;
/** Localized chrome for the official read card inside a node row. */
function readCardLabels(t) {
    return {
        codeLabel: t('node.tool.code'),
        wrapLabel: t('node.tool.wrap'),
        unwrapLabel: t('node.tool.unwrap'),
        window: (shown, total) => t('node.tool.window', { shown, total }),
        copy: t('node.tool.copy'),
        copied: t('node.tool.copied'),
        collapseAria: t('node.tool.collapseAria'),
        expandAria: count => t('node.tool.expandAria', { count }),
        collapse: t('node.tool.collapse'),
        expand: count => t('node.tool.expand', { count }),
    };
}
/** Localized chrome for the official terminal block inside a node row. */
function terminalCardLabels(t) {
    return {
        commandLine: line => t('node.tool.commandLine', { line }),
        signal: signal => t('node.tool.signal', { signal }),
        exitCode: code => t('node.tool.exitCode', { code }),
        noExitCode: t('node.tool.noExitCode'),
        running: t('node.tool.running'),
        failed: t('node.tool.failed'),
        done: t('node.tool.done'),
        copy: t('node.tool.copy'),
        copied: t('node.tool.copied'),
        noOutput: t('node.tool.noOutput'),
        collapseAria: t('node.tool.terminalCollapseAria'),
        collapse: t('node.tool.collapse'),
        expandAria: count => t('node.tool.terminalExpandAria', { count }),
        expand: count => t('node.tool.expand', { count }),
    };
}
/** Localized row titles per tool family. */
const TOOL_TITLE = {
    read: 'node.tool.read',
    list: 'node.tool.list',
    search: 'node.tool.search',
    shell: 'node.tool.shell',
    edit: 'node.tool.edit',
    web: 'node.tool.web',
    generic: 'node.thought.toolCall',
};
/**
 * Leading glyph for a tool row, following the official tool-row families:
 * search reads as a magnifier, read/list as the browse glyph, shell as the
 * invocation mark, edit and web with their own glyphs.
 * @param kind - resolved tool family.
 * @returns the row's leading icon.
 */
function toolIcon(kind) {
    switch (kind) {
        case 'search':
            return _jsx(IconSearchOutlineRegular, { size: 14 });
        case 'read':
        case 'list':
            return _jsx(IconBrowseOutlineRegular, { size: 14 });
        case 'shell':
            return _jsx(IconApiOutlineRegular, { size: 14 });
        case 'edit':
            return _jsx(IconEditOutlineRegular, { size: 14 });
        case 'web':
            return _jsx(IconGlobeOutlineRegular, { size: 14 });
        case 'generic':
            return _jsx(IconSparkleRegular, { size: 14 });
    }
}
/**
 * One tool invocation/failure row. Renders through the shared 24px
 * DisclosureRow chrome (leading glyph, title, dot separator, summary, hover
 * chevron) — the same component the official chat and this card's reasoning
 * rows use — so a canvas card's process rows read exactly like the
 * transcript's. The title names the tool family (`读取`, `运行命令`) and the
 * summary carries the call's most telling argument (`package.json`, the
 * command, the query). Expanding reveals the call's complete result through
 * the same ui-primitives card the chat draws — a read window for file tools, a
 * terminal block for shell tools. A failed call shows its error text in the
 * summary instead.
 */
export function ToolRow({ name, label, status, body, t }) {
    const [open, setOpen] = useState(false);
    const failed = status === 'error';
    const presentation = useMemo(() => toolPresentation(name, label), [name, label]);
    const args = useMemo(() => toolArgs(label), [label]);
    const readLabels = useMemo(() => readCardLabels(t), [t]);
    const terminalLabels = useMemo(() => terminalCardLabels(t), [t]);
    const readModel = useMemo(() => (body === undefined
        ? undefined
        : readBody(body, args, presentation.summary)), [body, args, presentation.summary]);
    const raw = label.trim();
    // A known family whose call carries no summarizing argument shows the verb
    // alone (`列出`), not the tool name echoing under it; an unknown tool keeps
    // its name because that is its only label.
    const summary = failed
        ? raw
        : presentation.kind !== 'generic' && presentation.summary === name.trim()
            ? ''
            : presentation.summary;
    // The result body is the row's detail; arguments alone are not shown.
    const detail = failed ? undefined : body;
    const expandable = detail !== undefined && detail.length > 0;
    return (_jsx("div", { className: "mg-node-tool", "data-no-ref": true, "data-status": status, onDoubleClick: event => { event.stopPropagation(); }, children: _jsx(DisclosureRow, { className: "mg-node-reasoning-disclosure", rowClassName: "mg-node-reasoning-row", titleClassName: "mg-node-reasoning-title", icon: toolIcon(presentation.kind), title: t(failed ? 'node.thought.toolFail' : TOOL_TITLE[presentation.kind]), open: open, expandable: expandable, expandOnRowClick: true, keepContentWhenOpen: true, onToggle: () => setOpen(value => !value), collapsedContent: summary.length > 0 ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mg-node-reasoning-sep", "aria-hidden": true }), _jsx("span", { className: failed ? 'mg-node-tool-error' : 'mg-node-tool-name', children: summary })] })) : undefined, children: expandable && (presentation.kind === 'shell'
                ? (_jsx("div", { className: "mg-node-tool-card", children: _jsx(TerminalBlock, { command: terminalCommand(args, raw), output: detail, running: status === 'running', maxLines: TOOL_BODY_MAX_LINES, labels: terminalLabels }) }))
                : presentation.kind === 'read' && readModel !== undefined
                    ? (_jsx("div", { className: "mg-node-tool-card", children: _jsx(ReadBlock, { ...(readModel.title === undefined ? {} : { label: readModel.title }), lines: readModel.lines, totalLines: readModel.totalLines, ...(readModel.lang === undefined ? {} : { lang: readModel.lang }), maxLines: TOOL_BODY_MAX_LINES, labels: readLabels }) }))
                    // Canvas graph tools return JSON (node rosters, matches); a plain
                    // preformatted block is the honest presentation for those.
                    : _jsx("div", { className: "mg-node-tool-body", children: detail })) }) }));
}
/**
 * One agent turn's process stretch, rendered the way the chat transcript
 * renders it: a single disclosure header (activity glyph, category title, step
 * count) over a capped, edge-faded scroll body holding the reasoning and tool
 * rows in order. The header starts open while the turn streams so live steps
 * stay visible; a settled card opens on demand.
 */
export function ProcessGroup({ rows, labels, t, running = false }) {
    const [open, setOpen] = useState(running);
    const [edges, setEdges] = useState({ up: false, down: false });
    const bodyRef = useRef(null);
    const syncEdges = useCallback(() => {
        const el = bodyRef.current;
        if (el === null)
            return;
        const up = el.scrollTop > 1;
        const down = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        setEdges(prev => (prev.up === up && prev.down === down ? prev : { up, down }));
    }, []);
    // The body only exists while open, and its height changes with the rows.
    useEffect(() => {
        syncEdges();
    }, [open, rows.length, syncEdges]);
    const hasThinking = rows.some(row => row.kind === 'reasoning');
    const hasTools = rows.some(row => row.kind === 'tool');
    const firstTool = rows.find(row => row.kind === 'tool');
    const toolKindFirst = firstTool?.kind === 'tool'
        ? toolPresentation(firstTool.name, firstTool.label).kind
        : undefined;
    const title = hasThinking && hasTools
        ? t('node.process.mixed')
        : hasThinking ? t('node.reasoning.title') : t('node.thought.toolCall');
    const classes = [
        'mg-node-process-body',
        'nowheel',
        'nodrag',
        edges.up ? 'mg-node-process-fade-top' : '',
        edges.down ? 'mg-node-process-fade-bottom' : '',
    ].filter(value => value.length > 0).join(' ');
    return (_jsx("div", { className: "mg-node-process", "data-no-ref": true, onDoubleClick: event => { event.stopPropagation(); }, children: _jsx(DisclosureRow, { className: "mg-node-reasoning-disclosure", rowClassName: "mg-node-reasoning-row", titleClassName: "mg-node-reasoning-title", icon: toolKindFirst !== undefined
                ? toolIcon(toolKindFirst)
                : _jsx(IconThinkOutlineRegular, { size: 14 }), title: title, open: open, expandable: true, expandOnRowClick: true, running: running, onToggle: () => { setOpen(value => !value); }, collapsedContent: rows.length > 1 ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mg-node-reasoning-sep", "aria-hidden": true }), _jsx("span", { className: "mg-node-reasoning-summary", children: t('node.process.steps', { count: rows.length }) })] })) : undefined, children: _jsx("div", { ref: bodyRef, className: classes, onScroll: syncEdges, children: rows.map((row, index) => {
                    // Only the streaming tail shimmers, exactly like the chat: a
                    // settled reasoning block keeps its steady preview.
                    const tail = running && index === rows.length - 1;
                    if (row.kind === 'reasoning') {
                        return _jsx(ReasoningRow, { text: row.text, labels: labels, t: t, running: tail }, `reasoning-${index}`);
                    }
                    return _jsx(ToolRow, { name: row.name, label: row.label, status: row.status, ...(row.body === undefined ? {} : { body: row.body }), t: t }, `tool-${index}`);
                }) }) }) }));
}
/**
 * Question header above an answer body: the transcript's user bubble, aligned
 * to the card's right edge and clamped to two lines. The bubble only becomes
 * a control when the text actually overflows it, so a short prompt carries no
 * dead affordance.
 */
export function QuestionHead({ text, t, highlighted = false }) {
    const [open, setOpen] = useState(false);
    const [overflowing, setOverflowing] = useState(false);
    const textRef = useRef(null);
    // Measure the clamp: the card width and the reader's font size decide how
    // much of the prompt fits in two lines, so a character count gets it wrong.
    useLayoutEffect(() => {
        const element = textRef.current;
        if (element === null || open)
            return;
        const measure = () => {
            setOverflowing(element.scrollHeight - element.clientHeight > 1);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => { observer.disconnect(); };
    }, [open, text]);
    return (_jsxs("div", { className: `mg-node-question-head${highlighted ? ' mg-highlight' : ''}`, "data-no-ref": true, "data-open": open || undefined, onDoubleClick: event => event.stopPropagation(), children: [_jsx(UserMessageBubble, { className: "mg-node-question-bubble", children: _jsx("span", { ref: textRef, className: "mg-node-question-text", children: text }) }), overflowing && (_jsx("button", { type: "button", className: "mg-node-question-toggle", "aria-expanded": open, onClick: (event) => {
                    event.stopPropagation();
                    setOpen(value => !value);
                }, children: t(open ? 'node.question.collapse' : 'node.question.expand') }))] }));
}
//# sourceMappingURL=NodeFlow.js.map