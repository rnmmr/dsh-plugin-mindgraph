import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * DSH-style text node: a card with an editable label, markdown content, and
 * one source handle pair per rendered line (handle-p-left-N / handle-p-right-N)
 * so the AI can connect to a specific paragraph.
 */
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Handle, Position } from 'reactflow';
import { useMindGraphLocale } from "./locale-context.js";
const NODE_MIN_WIDTH = 240;
function escapeHtml(text) {
    return text.replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c] ?? c));
}
/** Minimal markdown-ish rendering (headings, bold, italic, code, lists, hr). */
function renderMarkdown(source) {
    const lines = source.split('\n');
    let html = '';
    let inList = false;
    for (const raw of lines) {
        const line = raw.trimEnd();
        const esc = escapeHtml(line);
        if (/^\s*$/.test(line)) {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            continue;
        }
        if (line.startsWith('---')) {
            html += '<hr>';
            continue;
        }
        const h = line.match(/^(#{1,6})\s+(.*)$/);
        if (h) {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            const level = h[1]?.length ?? 6;
            html += `<h${level}>${inline(h[2] ?? '')}</h${level}>`;
            continue;
        }
        const li = line.match(/^\s*[-*]\s+(.*)$/);
        if (li) {
            if (!inList) {
                html += '<ul>';
                inList = true;
            }
            html += `<li>${inline(li[1] ?? '')}</li>`;
            continue;
        }
        if (inList) {
            html += '</ul>';
            inList = false;
        }
        html += `<p>${inline(esc)}</p>`;
    }
    if (inList)
        html += '</ul>';
    return html;
}
function inline(escaped) {
    // escaped input already; apply bold / italic / code with captured groups
    let out = escaped;
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    return out;
}
export const MindGraphTextNode = memo(function MindGraphTextNode({ data, selected }) {
    const t = useMindGraphLocale();
    const [editing, setEditing] = useState(false);
    const [label, setLabel] = useState(data.label);
    const [content, setContent] = useState(data.content ?? '');
    const [width, setWidth] = useState(data.width ?? NODE_MIN_WIDTH);
    const contentRef = useRef(null);
    const isAI = data.type === 'ai-response';
    const lines = useMemo(() => {
        const raw = (editing ? content : data.content ?? '').split('\n');
        // Collapse blank lines so handles don't stack on empty rows.
        return raw.filter((l, i, arr) => l.trim() !== '' || arr[i + 1]?.trim() !== '');
    }, [editing, content, data.content]);
    // Keep local state in sync when the server pushes updated data.
    useEffect(() => {
        setLabel(data.label);
    }, [data.label]);
    useEffect(() => {
        setContent(data.content ?? '');
    }, [data.content]);
    const handleTop = (index) => `${(index + 0.5) / Math.max(lines.length, 1) * 100}%`;
    const commit = () => {
        // Mutate node data in place; ReactFlow node data is read via this.data.
        data.label = label;
        data.content = content;
        setEditing(false);
        if (contentRef.current)
            contentRef.current.dataset.updated = String(Date.now());
    };
    return (_jsxs("div", { className: `mg-node ${isAI ? 'mg-node-ai' : ''} ${selected ? 'mg-node-selected' : ''}`, style: { width }, children: [_jsx("div", { className: "mg-node-resize", title: t('node.resize'), onMouseDown: (e) => {
                    e.stopPropagation();
                    const startX = e.clientX;
                    const startW = width;
                    const onMove = (ev) => {
                        setWidth(Math.max(NODE_MIN_WIDTH, startW + ev.clientX - startX));
                    };
                    const onUp = () => {
                        window.removeEventListener('mousemove', onMove);
                        window.removeEventListener('mouseup', onUp);
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                }, children: _jsx("span", { className: "mg-node-resize-icon", children: "\u2194" }) }), _jsxs("div", { className: "mg-node-header", children: [editing ? (_jsx("input", { className: "mg-node-label-input", value: label, onChange: (e) => { setLabel(e.target.value); }, onKeyDown: (e) => { if (e.key === 'Enter')
                            commit(); }, autoFocus: true })) : (_jsx("div", { className: "mg-node-label", title: label || t('node.unnamed'), children: label || t('node.unnamed') })), isAI && _jsx("span", { className: "mg-node-badge", children: t('node.badge') }), _jsx("button", { className: "mg-node-edit", title: editing ? t('node.save') : t('node.edit'), onClick: () => {
                            if (editing)
                                commit();
                            else
                                setEditing(true);
                        }, children: editing ? '✓' : '✎' })] }), _jsxs("div", { className: "mg-node-body", ref: contentRef, children: [editing ? (_jsx("textarea", { className: "mg-node-textarea", value: content, onChange: (e) => { setContent(e.target.value); }, onBlur: commit, rows: Math.max(4, lines.length), autoFocus: true })) : (_jsx("div", { className: "mg-node-markdown", dangerouslySetInnerHTML: { __html: renderMarkdown(data.content ?? '') } })), !editing &&
                        lines.map((_, index) => (_jsxs("div", { children: [_jsx(Handle, { type: "source", position: Position.Left, id: `handle-p-left-${index + 1}`, className: "mg-handle mg-handle-left", style: { top: handleTop(index) } }), _jsx(Handle, { type: "source", position: Position.Right, id: `handle-p-right-${index + 1}`, className: "mg-handle mg-handle-right", style: { top: handleTop(index) } })] }, `h-${index}`)))] }), _jsx(Handle, { type: "target", position: Position.Top, id: "handle-top", className: "mg-handle mg-handle-top" })] }));
});
//# sourceMappingURL=MindGraphTextNode.js.map