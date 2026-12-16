import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Default edge renderer: indigo bezier with a floating pill label.
 */
import { memo } from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from 'reactflow';
export const MindGraphCustomEdge = memo(function MindGraphCustomEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style, markerEnd, selected, label, }) {
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetPosition,
        targetX,
        targetY,
    });
    return (_jsxs(_Fragment, { children: [_jsx(BaseEdge, { id: id, path: edgePath, ...(markerEnd !== undefined ? { markerEnd } : {}), style: {
                    ...style,
                    stroke: selected ? '#f43f5e' : style?.stroke ?? '#6366f1',
                    strokeWidth: 2,
                    transition: 'stroke 0.2s ease',
                } }), label !== undefined && label !== null && typeof label !== 'object' && (_jsx(EdgeLabelRenderer, { children: _jsx("div", { className: "mg-edge-label", style: { transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)` }, children: String(label) }) }))] }));
});
//# sourceMappingURL=Edge.js.map