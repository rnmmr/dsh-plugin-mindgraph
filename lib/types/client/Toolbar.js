import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Floating left toolbar: add node, AI suggestions, scroll/zoom toggle, clear
 * board and a collapse chevron. Pure CSS transitions (no motion), inline SVG
 * icons (no lucide), theme-following DSW variables.
 */
import { useState } from 'react';
function Icon({ path, title }) {
    return (_jsxs("svg", { viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: [_jsx("title", { children: title }), _jsx("path", { d: path })] }));
}
const ICON_ADD = 'M12 5v14M5 12h14';
const ICON_ARRANGE = 'M3 3h4v4H3zM17 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4zM7 5h10M5 7v10M19 7v10M7 19h10';
const ICON_SPARKLES = 'M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 3zM19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15z';
const ICON_SCROLL = 'M12 5v14M4 9l3-3-3-3M20 9l-3-3 3-3';
const ICON_CURSOR = 'M4 4l7 17 2.5-7L21 11.5 4 4z';
const ICON_TRASH = 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2';
const ICON_CHECK = 'M20 6L9 17l-5-5';
const ICON_CHEVRON_LEFT = 'M15 18l-6-6 6-6';
export function MindGraphToolbar({ t, onAdd, onClear, scrollMode, onToggleScrollMode, onArrange }) {
    const [collapsed, setCollapsed] = useState(false);
    const [confirmClear, setConfirmClear] = useState(false);
    return (_jsxs("div", { className: `mg-toolbar ${collapsed ? 'mg-toolbar-collapsed' : ''}`, children: [_jsxs("div", { className: "mg-toolbar-brand", children: [_jsx("span", { className: "mg-toolbar-logo", "aria-hidden": true, children: _jsx(Icon, { path: ICON_SPARKLES, title: "" }) }), _jsx("span", { className: "mg-toolbar-title", children: t('toolbar.brand') })] }), _jsx("div", { className: "mg-toolbar-separator", role: "separator" }), _jsxs("div", { className: "mg-toolbar-buttons", children: [_jsx(ToolbarButton, { icon: _jsx(Icon, { path: ICON_ADD, title: t('toolbar.addNode') }), label: t('toolbar.addNode'), onClick: onAdd }), _jsx(ToolbarButton, { icon: _jsx(Icon, { path: ICON_ARRANGE, title: t('toolbar.arrange') }), label: t('toolbar.arrange'), onClick: onArrange }), _jsx(ToolbarButton, { icon: _jsx(Icon, { path: scrollMode ? ICON_SCROLL : ICON_CURSOR, title: t(scrollMode ? 'toolbar.scrollMode' : 'toolbar.zoomMode') }), label: t(scrollMode ? 'toolbar.scrollMode' : 'toolbar.zoomMode'), onClick: onToggleScrollMode, ...(scrollMode ? { accent: 'amber' } : {}) }), _jsx(ToolbarButton, { icon: _jsx(Icon, { path: confirmClear ? ICON_CHECK : ICON_TRASH, title: t(confirmClear ? 'toolbar.clearConfirm' : 'toolbar.clear') }), label: t(confirmClear ? 'toolbar.clearConfirm' : 'toolbar.clear'), onClick: () => {
                            if (confirmClear) {
                                onClear();
                                setConfirmClear(false);
                            }
                            else {
                                setConfirmClear(true);
                            }
                        }, onMouseLeave: () => setConfirmClear(false), accent: confirmClear ? 'red-solid' : 'red' })] }), _jsx("button", { className: "mg-toolbar-collapse", onClick: () => setCollapsed(!collapsed), title: t(collapsed ? 'toolbar.expand' : 'toolbar.collapse'), children: _jsx("span", { className: `mg-toolbar-collapse-icon ${collapsed ? 'mg-rotated' : ''}`, children: _jsx(Icon, { path: ICON_CHEVRON_LEFT, title: "" }) }) })] }));
}
function ToolbarButton({ icon, label, onClick, onMouseLeave, disabled, accent, }) {
    return (_jsxs("button", { type: "button", className: `mg-toolbar-btn ${accent ? `mg-toolbar-btn-${accent}` : ''}`, onClick: onClick, onMouseLeave: onMouseLeave, disabled: disabled, title: label, children: [_jsx("span", { className: "mg-toolbar-btn-icon", children: icon }), _jsx("span", { className: "mg-toolbar-btn-label", children: label })] }));
}
//# sourceMappingURL=Toolbar.js.map