/**
 * MindGraphService: per-session canvas documents over storage.
 *
 * A canvas is one JSON document per session in a storage KvUnit (rev.3
 * independent-mode architecture). Mutations update the in-memory document and
 * persist it; reads resolve the document, seeding an empty graph on first
 * visit. The canvas keeps out of the session event log except for one
 * engaged marker: when a canvas gains real content, the bound Session
 * records a balanced non-surface `turn/start` + `turn/end` pair so the Host
 * stops treating it as a reusable blank Session. That pair is invisible in
 * the chat and to the model, and the plugin still needs no harness
 * vocabulary changes — both types are stock session events.
 */
import { randomUUID } from 'node:crypto'
import type { Context } from '@deepseek-ai/cordis'
import type { KvUnit } from '@deepseek-ai/dsh-storage'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { MindEdge, MindGraph, MindNode, MindNodeData, MindNodeType } from './types.ts'

/**
 * Infer a node's display title from its markdown body: the first `#` heading,
 * or '未命名' when the body has none. Nodes no longer carry a separate label
 * row — the title lives in the markdown (PRD: 标题写 md 里).
 */
export function headingOf(lines: string[] | undefined): string {
  for (const line of lines ?? []) {
    const match = line.match(/^\s*#{1,6}\s+(.*)$/)
    if (match && match[1]?.trim()) return match[1].trim()
  }
  return '未命名'
}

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
  /** Source anchor on the source node (see MindEdge.sourceHandle). */
  sourceHandle?: string
}

/**
 * A session-bound canvas projection over the per-session storage document.
 *
 * Reads resolve the in-memory document (seeding from storage on first visit,
 * so a cold restart shows the persisted canvas). Mutations update the
 * document and persist it; once the document holds content, the Session is
 * marked engaged (one balanced non-surface fake turn) so the Host does not
 * reuse it as a blank Session.
 */
export interface MindGraphProjection {
  /** Resolve the session's canvas document, seeding an empty graph on first visit. */
  graph(): Promise<MindGraph>
  /** Insert or wholesale-replace a node and persist; returns the stored node. */
  addNode(input: MindGraphNodeInput): Promise<MindNode>
  /** Replace a node's content and persist; undefined when the node is absent. */
  updateNode(id: string, data: MindNodeData): Promise<MindNode | undefined>
  /** Remove the node or edge and persist; deleting a node cascades its touching edges. */
  removeNode(id: string): Promise<void>
  /** Add or replace an edge and persist. */
  addEdge(input: MindGraphEdgeInput): Promise<void>
  /** Render a compact text digest of the graph for the LLM system prompt. */
  describe(): Promise<string>
  /** Search node labels/content for a keyword; returns node summaries. */
  search(keyword: string): Promise<Array<{ id: string; label: string; snippet: string }>>
}

/** Host service surface: binds one session's graph projection. */
export interface MindGraphService {
  /**
   * Bind a projection for one session; canvases are independent per session.
   * @param sessionId - session whose canvas document the projection reads and writes.
   * @returns the projection bound to that session, throwing for a session that is not live.
   */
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
 * Record one balanced fake turn (`turn/start` + `turn/end`, both
 * non-surface: the chat never renders them and they never enter the
 * model-visible history) so the Host's `sessionListMetadata` blank bit —
 * which flips false on the first `turn/start` and stays false — stops
 * treating a canvas that gained content as a reusable blank Session. The
 * turn number continues from the boundary projection (the next live turn
 * appends after this pair, keeping numbering continuous). A Session that
 * already started a turn, or that is offline (not live in the store), is
 * left untouched; a profile without the agent registry (or a stub) skips
 * the marker entirely.
 * @param ctx - Host context.
 * @param sessionId - the canvas's bound Session.
 */
function markEngaged(ctx: Context, sessionId: SessionId): void {
  const session = ctx.sessions.get(sessionId)
  if (session === undefined) return
  const boundary = ctx.get('agents')?.turnBoundaryOf?.(session)
  if (boundary === undefined || boundary.openTurnStartSeq !== null || boundary.lastTurn > 0) return
  session.append('turn/start', { turn: 1 })
  session.append('turn/end', { turn: 1, reason: { kind: 'completed' } })
}

export function applyMindGraphService(ctx: Context): void {
  ctx.provide('mindgraph', {
    session(sessionId: SessionId): MindGraphProjection {
      return createProjection(ctx, sessionId)
    },
  })
}

/**
 * One open KV unit per context, shared by every session projection. The
 * storage backend contract allows exactly one open handle per descriptor
 * name, so projections must reuse the same unit instead of opening their own
 * (records are keyed per session inside the one unit).
 */
const unitByContext = new WeakMap<Context, Promise<KvUnit>>()

function createProjection(ctx: Context, sessionId: SessionId): MindGraphProjection {
  // Storage-backed per-session canvas: the graph is one JSON document per
  // session key, never the session event log. Mutations update the in-memory
  // doc and persist; once the doc gains content, the bound Session is marked
  // engaged through a balanced non-surface fake turn (see `markEngaged`) so
  // the Host stops reusing it as a blank Session. Both event types are
  // stock, so the plugin still installs on stock harness builds.
  //
  // The storage service is resolved lazily (profiles without it still mount;
  // per-call resolution fails loud).
  let doc: MindGraph = { nodes: [], edges: [] }
  const openUnit = async (): Promise<KvUnit> => {
    const cached = unitByContext.get(ctx)
    if (cached !== undefined) return cached
    const opening = (async (): Promise<KvUnit> => {
      const storage = ctx.get('storage')
      if (storage === undefined) {
        throw new Error('mindgraph: storage service is not provided')
      }
      const backend = storage.backend.get('json')
      if (backend.kv === undefined) {
        throw new Error('mindgraph: json storage backend has no kv facet')
      }
      return backend.kv.open({
        name: 'mindgraph_graphs',
        version: 1,
        tables: ['graphs'],
        hasGlobal: false,
      })
    })()
    unitByContext.set(ctx, opening)
    return opening
  }

  const persist = async (): Promise<void> => {
    const unit = await openUnit()
    await unit.putRecord('graphs', sessionId, doc)
  }

  /**
   * Once the canvas holds a node with actual content, mark the bound Session
   * engaged through a balanced fake turn (idempotent: the boundary guard in
   * `markEngaged` skips sessions that already started). User-typed nodes and
   * finished AI answers both carry non-empty `lines`; the empty rendering
   * shell the ask loop pre-creates does not count as touched.
   */
  const engageIfContent = (): void => {
    if (!doc.nodes.some(node => (node.data.lines?.length ?? 0) > 0)) return
    markEngaged(ctx, sessionId)
  }

  const load = async (): Promise<MindGraph> => {
    doc = { nodes: [], edges: [] }
    const unit = await openUnit()
    const { tables } = await unit.loadAll()
    const stored = tables.graphs?.[sessionId]
    if (stored !== null && typeof stored === 'object') {
      const value = stored as { nodes?: unknown; edges?: unknown }
      if (Array.isArray(value.nodes)) doc.nodes = value.nodes as MindNode[]
      if (Array.isArray(value.edges)) doc.edges = value.edges as MindEdge[]
    }
    return doc
  }

  return {
    graph: async () => {
      if (doc.nodes.length === 0 && doc.edges.length === 0) await load()
      return { nodes: [...doc.nodes], edges: [...doc.edges] }
    },

    addNode: async (input) => {
      const node: MindNode = {
        id: input.id ?? randomUUID(),
        type: input.type,
        position: input.position,
        data: input.data,
      }
      // Insert-or-replace: an existing node with the same id is replaced in
      // place (the api's full-document diff calls addNode for both fresh and
      // changed nodes), never duplicated.
      const index = doc.nodes.findIndex(n => n.id === node.id)
      doc = index >= 0
        ? { ...doc, nodes: doc.nodes.map(n => n.id === node.id ? node : n) }
        : { ...doc, nodes: [...doc.nodes, node] }
      await persist()
      engageIfContent()
      return { ...node }
    },

    updateNode: async (id, data) => {
      const current = doc.nodes.find(node => node.id === id)
      if (current === undefined) return undefined
      const node: MindNode = { ...current, data }
      doc = { ...doc, nodes: doc.nodes.map(n => n.id === id ? node : n) }
      await persist()
      engageIfContent()
      return { ...node }
    },

    removeNode: async (id) => {
      doc = {
        nodes: doc.nodes.filter(n => n.id !== id),
        // Deleting a node cascades its touching edges; deleting an edge
        // removes exactly that edge (its id matches neither source nor
        // target of any other edge).
        edges: doc.edges.filter(e => e.id !== id && e.source !== id && e.target !== id),
      }
      await persist()
    },

    addEdge: async (input) => {
      const edge: MindEdge = {
        id: input.id ?? randomUUID(),
        source: input.source,
        target: input.target,
        ...(input.label === undefined ? {} : { label: input.label }),
        ...(input.animated === undefined ? {} : { animated: input.animated }),
        ...(input.sourceHandle === undefined ? {} : { sourceHandle: input.sourceHandle }),
      }
      doc = { ...doc, edges: [...doc.edges.filter(e => e.id !== edge.id), edge] }
      await persist()
    },

    describe: async () => {
      if (doc.nodes.length === 0 && doc.edges.length === 0) await load()
      const parts: string[] = []
      for (const node of doc.nodes) {
        parts.push(`- [${node.id}] ${headingOf(node.data.lines)} (${node.type}, ${node.data.lines.length} lines)`)
      }
      if (parts.length === 0) return '(empty graph)'
      return parts.join('\n')
    },

    search: async (keyword) => {
      if (doc.nodes.length === 0 && doc.edges.length === 0) await load()
      const kw = keyword.toLowerCase()
      const hits: Array<{ id: string; label: string; snippet: string }> = []
      for (const node of doc.nodes) {
        const text = node.data.lines.join('\n')
        if (headingOf(node.data.lines).toLowerCase().includes(kw) || text.toLowerCase().includes(kw)) {
          const idx = text.toLowerCase().indexOf(kw)
          const snippet = idx >= 0
            ? text.slice(Math.max(0, idx - 40), idx + 120)
            : text.slice(0, 160)
          hits.push({ id: node.id, label: headingOf(node.data.lines), snippet })
        }
      }
      return hits
    },
  }
}
