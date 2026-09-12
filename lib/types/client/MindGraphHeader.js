import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * MindGraph top bar: add node, ask AI, and board status.
 */
import { useState } from 'react';
export function MindGraphHeader({ t, onAdd, onAsk }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const submit = (e) => {
        e.preventDefault();
        if (!q.trim())
            return;
        onAsk(q.trim());
        setQ('');
        setOpen(false);
    };
    return (_jsxs("div", { className: "mg-header", children: [_jsx("div", { className: "mg-header-title", children: t('header.title') }), _jsxs("div", { className: "mg-header-actions", children: [_jsx("button", { className: "mg-btn", onClick: onAdd, children: t('header.addNode') }), _jsx("button", { className: "mg-btn mg-btn-primary", onClick: () => { setOpen(v => !v); }, children: t('header.askAI') })] }), open && (_jsxs("form", { className: "mg-header-ask", onSubmit: submit, children: [_jsx("input", { autoFocus: true, value: q, onChange: (e) => { setQ(e.target.value); }, placeholder: t('header.askPlaceholder') }), _jsx("button", { type: "submit", disabled: !q.trim(), children: t('header.submit') })] }))] }));
}
//# sourceMappingURL=MindGraphHeader.js.map