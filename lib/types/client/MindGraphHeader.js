import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function MindGraphHeader({ t, onAdd, onHelp, onSettings }) {
    return (_jsxs("div", { className: "mg-header", children: [_jsx("div", { className: "mg-header-title", children: t('header.title') }), _jsxs("div", { className: "mg-header-actions", children: [_jsx("button", { className: "mg-btn", onClick: onAdd, children: t('header.addNode') }), _jsx("button", { className: "mg-btn mg-btn-icon", onClick: onHelp, title: t('toolbar.aiHelp'), children: "?" }), _jsx("button", { className: "mg-btn mg-btn-icon", onClick: onSettings, title: t('toolbar.aiSettings'), children: "\u2699" })] })] }));
}
//# sourceMappingURL=MindGraphHeader.js.map