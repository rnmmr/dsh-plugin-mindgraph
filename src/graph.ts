/**
 * MindGraphService: per-session canvas projections over the session event log.
 *
 * A canvas is never stored in a standalone document: every change appends one
 * of the five `mindgraph/*` events (src/events.ts) to the owning session's
 * durable log, and every read folds that log back into a `MindGraph` document
 * (PRD-mindgraph §5.1). The fold is deterministic — the same log always
 * yields the same graph, so a cold replay after restart shows exactly the
 * live canvas.
 *
 * Reads resolve the live session first (`ctx.sessions`) and fall back to a
 * persisted replay (`ctx.sessionQuery.readSession`); mutations require the
 * live session because only a live log can append.
 */
import { randomUUID } from 'node:crypto'
import type { Context } from '@deepseek-ai/cordis'
import type { Session, SessionEvent, SessionId } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session-query'
import type { MindEdge, MindGraph, MindNode, MindNodeData, MindNodeType } from './types.ts'

export interface MindGraphNodeInput {
  id?: string
  type: MindNodeType
  position: { x: number; y: number }
  data: MindNodeData
}

export interface MindGraphEdgeInput {
  id?: string
  source: string
  target: string
  label?: string
  animated?: boolean
}

/**
 * A session-bound canvas projection.
 *
 * Reads fold the session log on demand (the service caches nothing), so the
 * projection always reflects the latest appended events. Mutations append
 * synchronously through the live session and throw
 * {@link MindGraphLiveSessionError} when the session is not live.
 */
export interface MindGraphProjection {
  /** Fold the session log into one `MindGraph` document. */
  graph(): Promise<MindGraph>
  /** Insert or wholesale-replace a node by appending `mindgraph/node/put`; returns the stored node. */
  addNode(input: MindGraphNodeInput): MindNode
  /** Replace a node's content by appending `mindgraph/node/put`; undefined when the node is absent. */
  updateNode(id: string, data: MindNodeData): MindNode | undefined
  /** Append `mindgraph/delete` for the node or edge; deleting a node cascades its touching edges. */
  removeNode(id: string): void
  /** Add or replace an edge by appending `mindgraph/edge/put`. */
  addEdge(input: MindGraphEdgeInput): void
  /** Render a compact text digest of the graph for the LLM system prompt. */
  describe(): Promise<string>
  /** Search node labels/content for a keyword; returns node summaries. */
  search(keyword: string): Promise<Array<{ id: string; label: string; snippet: string }>>
}

export interface MindGraphService {
  /** Bind a projection for one session; cold sessions fold read-only, mutations throw. */
  session(sessionId: SessionId): MindGraphProjection
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    mindgraph: MindGraphService
  }
}

/** Thrown when a projection mutation targets a session that is not live. */
export class MindGraphLiveSessionError extends Error {
  override readonly name = 'MindGraphLiveSessionError'

  constructor(sessionId: SessionId) {
    super(`mindgraph: session "${sessionId}" is not live; mutations need a live session`)
  }
}

/**
 * Fold a session event log into one `MindGraph` document.
 *
 * Replay is last-write-wins for `node/put` (whole node) and `edge/put`, latest
 * position wins for `node/move`, and `delete` removes by id — nodes cascade to
 * their touching edges. Events outside the `mindgraph/` vocabulary, plus any `mindgraph/*`
 * subtype under an unseen `schemaVersion`, are skipped: the fold must never
 * refuse a session it does not understand.
 *
 * @param events - the complete session log in seq order.
 * @returns a fresh document; the fold never aliases log data into its output.
 */
export function foldMindGraph(events: readonly SessionEvent[]): MindGraph {
  const nodes: MindNode[] = []
  const edges: MindEdge[] = []

  for (const event of events) {
    if (!event.type.startsWith('mindgraph/')) continue
    switch (event.type) {
      case 'mindgraph/node/put': {
        const shouldPursue = event.data
        const schemaVersion: unknown = shouldPursue.schemaVersion
        if (schemaVersion !== 1) continue
        const node: MindNode = {
          id: shouldPursue.nodeId,
          type: shouldPursue.type,
          position: { ...shouldPursue.position },
          data: {
            label: shouldPursue.data.label,
            lines: [...shouldPursue.data.lines],
            ...(shouldPursue.data.ai === undefined ? {} : { ai: structuredClone(shouldPursue.data.ai) }),
            type: shouldPursue.data.type,
          },
        }
        const index = nodes.findIndex(existing => existing.id === node.id)
        if (index >= 0) nodes[index] = node
        else nodes.push(node)
        break
      }
      case 'mindgraph/node/move': {
        const shouldP = event.data
        const schemaVersion: unknown = shouldP.schemaVersion
        if (schemaVersion !== 1) continue
        const node = nodes.find(existing => existing.id === shouldP.nodeId)
        if (node === undefined) continue
        node.position = { ...shouldP.position }
        break
      }
      case 'mindgraph/edge/put': {
        const shouldP = event.data
        const schemaVersion: unknown = shouldP.schemaVersion
        if (schemaVersion !== 1) continue
        const edge: MindEdge = {
          id: shouldP.edgeId,
          source: shouldP.source,
          target: shouldP.target,
          ...(shouldP.label === undefined ? {} : { label: shouldP.label }),
          ...(shouldP.animated === undefined ? {} : { animated: shouldP.animated }),
        }
        const index = edges.findIndex(existing => existing.id === edge.id)
        if (index >= 0) edges[index] = edge
        else edges.push(edge)
        break
      }
      case 'mindgraph/delete': {
        const data = event.data
        const schemaVersion: unknown = data.schemaVersion
        if (schemaVersion !== 1) continue
        const id = data.id
        if (nodes.some(node => node.id === id)) {
          for (let i = nodes.length - 1; i >= 0; i--) {
            const current = nodes[i]
            if (current !== undefined && current.id === id) nodes.splice(i, 1)
          }
          for (let i = edges.length - 1; i >= 0; i--) {
            const edge = edges[i]
            if (edge !== undefined && (edge.source === id || edge.target === id)) edges.splice(i, 1)
          }
        } else {
          for (let i = edges.length - 1; i >= 0; i--) {
            const edge = edges[i]
            if (edge !== undefined && edge.id === id) edges.splice(i, 1)
          }
        }
        break
      }
      default:
        // A future mindgraph/* subtype this build does not know: keep folding
        // instead of refusing the whole session.
        continue
    }
  }

  return { nodes, edges }
}

export function applyMindGraphService(ctx: Context): void {
  ctx.provide('mindgraph', {
    session(sessionId: SessionId): MindGraphProjection {
      return createProjection(ctx, sessionId)
    },
  })
}

function createProjection(ctx: Context, sessionId: SessionId): MindGraphProjection {
  const liveSession = (): Session | undefined => ctx.sessions.get(sessionId)

  const requireLive = (): Session => {
    const session = liveSession()
    if (session === undefined) throw new MindGraphLiveSessionError(sessionId)
    return session
  }

  const foldAny = async (): Promise<MindGraph> => {
    const session = liveSession()
    if (session !== undefined) return foldMindGraph(session.events)
    const { events } = await ctx.sessionQuery.readSession(sessionId)
    return foldMindGraph(events)
  }

  return {
    graph: foldAny,

    addNode: (input) => {
      const session = requireLive()
      const nodeId = input.id ?? randomUUID()
      session.append('mindgraph/node/put', {
        schemaVersion: 1,
        nodeId,
        type: input.type,
        position: input.position,
        data: input.data,
      })
      return { id: nodeId, type: input.type, position: { ...input.position }, data: { ...input.data } }
    },

    updateNode: (id, data) => {
      const session = requireLive()
      const current = foldMindGraph(session.events).nodes.find(node => node.id === id)
      if (current === undefined) return undefined
      session.append('mindgraph/node/put', {
        schemaVersion: 1,
        nodeId: id,
        type: data.type,
        position: current.position,
        data,
      })
      return { ...current, data: { ...data } }
    },

    removeNode: (id) => {
      requireLive().append('mindgraph/delete', { schemaVersion: 1, id })
    },

    addEdge: (input) => {
      const edgeId = input.id ?? randomUUID()
      requireLive().append('mindgraph/edge/put', {
        schemaVersion: 1,
        edgeId,
        source: input.source,
        target: input.target,
        ...(input.label === undefined ? {} : { label: input.label }),
        ...(input.animated === undefined ? {} : { animated: input.animated }),
      })
    },

    describe: async () => {
      const graph = await foldAny()
      const parts: string[] = []
      for (const node of graph.nodes) {
        parts.push(`- [${node.id}] ${node.data.label} (${node.type}, ${node.data.lines.length} lines)`)
      }
      if (parts.length === 0) return '(empty graph)'
      return parts.join('\n')
    },

    search: async (keyword) => {
      const graph = await foldAny()
      const kw = keyword.toLowerCase()
      const hits: Array<{ id: string; label: string; snippet: string }> = []
      for (const node of graph.nodes) {
        const text = node.data.lines.join('\n')
        if (node.data.label.toLowerCase().includes(kw) || text.toLowerCase().includes(kw)) {
          const idx = text.toLowerCase().indexOf(kw)
          const snippet = idx >= 0
            ? text.slice(Math.max(0, idx - 40), idx + 120)
            : text.slice(0, 160)
          hits.push({ id: node.id, label: node.data.label, snippet })
        }
      }
      return hits
    },
  }
}
