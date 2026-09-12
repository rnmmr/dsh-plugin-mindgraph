/**
 * Browser-side client for the host mindgraph API. All calls are same-origin
 * (the host web server mounts both the API routes and the SPA) and bound to
 * one DSH session — the conversation the canvas renders.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { MindGraph, MindNodeData, MindNodeType } from '../types.ts'

export interface MindGraphNode {
  id: string
  type: MindNodeType
  position: { x: number; y: number }
  data: MindNodeData & {
    /** UI representation of `lines` joined by newline. */
    content?: string
    width?: number
  }
  sourceEdgeId?: string
}

export interface MindGraphEdge {
  id: string
  source: string
  target: string
  label?: string
  animated?: boolean
}

/** Board-kind API: which sessions are whiteboards. */
export async function fetchBoardIds(): Promise<readonly SessionId[]> {
  const res = await fetch('/mindgraph/board')
  if (!res.ok) throw new Error(`Failed to list boards: ${res.status}`)
  const data = await res.json() as { boardIds?: unknown }
  const ids = data.boardIds
  return Array.isArray(ids) ? ids.filter((id): id is SessionId => typeof id === 'string') : []
}

/** Whether one session is marked as a board. */
export async function fetchIsBoard(sessionId: SessionId): Promise<boolean> {
  const res = await fetch(`/mindgraph/board?sessionId=${encodeURIComponent(sessionId)}`)
  if (!res.ok) throw new Error(`Failed to read board kind: ${res.status}`)
  const data = await res.json() as { board?: unknown }
  return data.board === true
}

/** Mark a session as a board. */
export async function markBoard(sessionId: SessionId): Promise<void> {
  const res = await fetch(`/mindgraph/board?sessionId=${encodeURIComponent(sessionId)}`, { method: 'PUT' })
  if (!res.ok) throw new Error(`Failed to mark board: ${res.status}`)
}

/** Unmark a session as a board. */
export async function unmarkBoard(sessionId: SessionId): Promise<void> {
  const res = await fetch(`/mindgraph/board?sessionId=${encodeURIComponent(sessionId)}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(`Failed to unmark board: ${res.status}`)
}

/** Fetch the full graph document (server `lines[]` converted to UI `content`). */
export async function fetchGraph(sessionId: SessionId): Promise<MindGraph> {
  const res = await fetch(`/mindgraph/graph?sessionId=${encodeURIComponent(sessionId)}`)
  if (!res.ok) throw new Error(`Failed to load graph: ${res.status}`)
  const graph = await res.json() as MindGraph
  return {
    nodes: graph.nodes.map(n => ({
      ...n,
      data: {
        ...n.data,
        lines: n.data.lines,
      },
    })),
    edges: graph.edges,
  }
}

/**
 * Sync the canvas document to the host by appending the diff between the
 * folded graph and `nodes`/`edges` as projection events (PRD-mindgraph §5.3).
 * @param sessionId - the DSH session the canvas is bound to.
 * @param nodes - server-shaped nodes (`toServerNode` converts UI nodes).
 * @param edges - server-shaped edges.
 * @returns the authoritative folded graph after the append.
 */
export async function saveGraph(
  sessionId: SessionId,
  nodes: MindGraphNode[],
  edges: MindGraphEdge[],
): Promise<MindGraph> {
  const res = await fetch(`/mindgraph/graph?sessionId=${encodeURIComponent(sessionId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodes, edges }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(data.error ?? `Failed to save graph: ${res.status}`)
  }
  return await res.json() as MindGraph
}

/** Convert a server node (lines[]) into a UI node (content string). */
export function toUiNode(node: MindGraphNode): MindGraphNode {
  return {
    ...node,
    data: {
      ...node.data,
      label: node.data.label,
      content: node.data.lines.join('\n'),
      type: node.type,
    },
  }
}

/** Convert a UI node (content string) into a server node (lines[]). */
export function toServerNode(node: MindGraphNode): MindGraphNode {
  return {
    ...node,
    data: {
      ...node.data,
      label: node.data.label,
      lines: (node.data.content ?? '').split('\n'),
      type: node.type,
    },
  }
}
