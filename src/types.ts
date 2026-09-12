/**
 * MindGraph shared type vocabulary, used by both the host service (tools,
 * persistence, AI loop) and the browser client (canvas, panel).
 */

/** Node visual type. */
export type MindNodeType = 'text' | 'ai-response'

/** Serializable content carried by every mindgraph node. */
export interface MindNodeData {
  label: string
  /** Paragraph content: one array entry per line/paragraph. */
  lines: string[]
  /** AI answer provenance, present only on ai-response nodes. */
  ai?: {
    question: string
    steps: AIReportStep[]
  }
  type: MindNodeType
}

/** One step of the AI reasoning report attached to an ai-response node. */
export interface AIReportStep {
  label: string
  tool?: string
  status: 'running' | 'done' | 'error' | 'info'
}

/** A serializable node in the graph. */
export interface MindNode {
  id: string
  type: MindNodeType
  position: { x: number; y: number }
  data: MindNodeData
  /** Raw edge id this node was created from (ai-response source edge). */
  sourceEdgeId?: string
}

/** A serializable edge in the graph. */
export interface MindEdge {
  id: string
  source: string
  target: string
  label?: string
  /** Mark an edge animated (used for ai-response flows). */
  animated?: boolean
}

/** The full graph document persisted in storage and served to the client. */
export interface MindGraph {
  nodes: MindNode[]
  edges: MindEdge[]
}
