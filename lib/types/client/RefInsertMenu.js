import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Floating insert-reference pill shown after lifting a text selection on
 * the canvas. Anchored below the selection when the drag went downward,
 * above it when the drag went upward — never overlapping the dragged text.
 * Clicking it appends a mindgraph reference chip to the composer draft.
 * Escape / click-outside close it. The anchor follows the live selection
 * rect, so the pill tracks the selected block while the canvas pans/zooms.
 */
import { useEffect, useRef, useState } from 'react';
export function RefInsertMenu({ t, selection, onClose, onInsert }) {
    const panelRef = useRef(null);
    /** Live anchor (screen px). Starts from the lift snapshot; updates every
        frame while the canvas moves so the pill follows the block. top/bottom
        are the selection's box, so the pill can sit either above or below it
        depending on the drag direction. */
    const [pos, setPos] = useState({ x: selection.x, top: selection.y, bottom: selection.y + 12 });
    // Global keys: Escape closes.
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        const onMouseDown = (e) => {
            if (panelRef.current?.contains(e.target))
                return;
            const target = e.target;
            // Typing in the composer must not dismiss the lifted reference — the
            // user may select canvas text and go straight to `/ask`. Only clicks
            // outside the composer (canvas, chrome) close the pill.
            if (target.closest('[role="textbox"], textarea, [contenteditable="true"]'))
                return;
            onClose();
            window.getSelection()?.removeAllRanges();
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('mousedown', onMouseDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('mousedown', onMouseDown);
        };
    }, [onClose]);
    // Track the selected block while the canvas pans/zooms: re-read the
    // live range rect every frame; fall back to the snapshot when the
    // selection is gone or empty.
    useEffect(() => {
        let raf = 0;
        const update = () => {
            const sel = window.getSelection();
            const rect = sel?.rangeCount ? sel.getRangeAt(0).getBoundingClientRect() : null;
            const anchor = rect && rect.width > 0 && rect.height > 0
                ? { x: rect.left + rect.width / 2, top: rect.top, bottom: rect.bottom }
                : { x: selection.x, top: selection.y, bottom: selection.y + 12 };
            setPos(prev => (prev.x === anchor.x && prev.top === anchor.top && prev.bottom === anchor.bottom ? prev : anchor));
            raf = requestAnimationFrame(update);
        };
        raf = requestAnimationFrame(update);
        return () => cancelAnimationFrame(raf);
    }, [selection]);
    // Sit OUTSIDE the dragged text: below the box when the drag went downward,
    // above it when upward — never overlapping the text.
    const y = selection.direction === 'up'
        ? Math.max(16, pos.top - 40)
        : Math.max(16, pos.bottom + 12);
    const x = Math.max(16, pos.x - 56);
    return (_jsx("div", { ref: panelRef, className: "mg-ref-pill", style: { left: x, top: y }, children: _jsxs("button", { className: "mg-ref-pill-btn", onClick: onInsert, children: [_jsx(QuoteIcon, {}), _jsx("span", { children: t('ref.insert') })] }) }));
}
function QuoteIcon() {
    return (_jsxs("svg", { viewBox: "0 0 24 24", width: "12", height: "12", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: [_jsx("path", { d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" }), _jsx("path", { d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" })] }));
}
//# sourceMappingURL=RefInsertMenu.js.map