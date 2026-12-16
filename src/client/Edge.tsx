/**
 * Default edge renderer: indigo bezier with a floating pill label.
 */
import { memo } from 'react'
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from 'reactflow'

export const MindGraphCustomEdge = memo(function MindGraphCustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  selected,
  label,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetPosition,
    targetX,
    targetY,
  })

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        {...(markerEnd !== undefined ? { markerEnd } : {})}
        style={{
          ...style,
          stroke: selected ? '#f43f5e' : (style?.stroke as string | undefined) ?? '#6366f1',
          strokeWidth: 2,
          transition: 'stroke 0.2s ease',
        }}
      />
      {label !== undefined && label !== null && typeof label !== 'object' && (
        <EdgeLabelRenderer>
          <div
            className="mg-edge-label"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)` }}
          >
            {String(label)}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
})
