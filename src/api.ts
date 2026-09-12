/**
 * MindGraph host API: the `/mindgraph/*` routes the browser canvas talks to.
 * Every route is bound to one DSH session — the conversation the canvas
 * renders (PRD-mindgraph §5.2). Reads fold that session's log. Routes
 * register through the imperative `webServer` injection so profiles without
 * a web server (and `--help`) leave them out, and disposal unregisters them
 * with the plugin fiber.
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { brandString } from '@deepseek-ai/dsh-brand'
import type { SessionId } from '@deepseek-ai/dsh-session'
import { SessionQueryError } from '@deepseek-ai/dsh-session-query'
import { MAX_GRAPH_BODY_BYTES } from './constants.ts'
import type { MindEdge, MindNode, MindNodeData, MindNodeType } from './types.ts'

/** Thrown when a request body exceeds its route's ceiling. */
class BodyTooLargeError extends Error {}

/**
 * Read the whole request body, refusing bodies past `limit`.
 * @param req - the incoming request.
 * @param limit - maximum accepted body length in bytes.
 * @returns the raw UTF-8 body.
 */
function readBody(req: IncomingMessage, limit: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > limit) {
        // Pause instead of destroying: the socket must stay alive long
        // enough to answer 413.
        req.pause()
        reject(new BodyTooLargeError())
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => { resolve(Buffer.concat(chunks).toString('utf8')) })
    req.on('error', reject)
  })
}

/** Brand a validated inbound session id for the service boundary. */
function sessionIdOf(value: string): SessionId {
  return brandString<SessionId>(value)
}

/** Wire target for a graph batch append: full node/edge lists. */
interface GraphTargetNode {
  id: string
  type: MindNodeType
  position: { x: number; y: number }
  data: MindNodeData
}

interface GraphTargetEdge {
  id: string
  source: string
  target: string
  label?: string
  animated?: boolean
}

/**
 * Validate the raw POST body into a graph target, or undefined when the body
 * is not well-formed. Strict enough to guard the projection's invariants
 * (ids, types, positions, and data are all shape-checked at the wire edge).
 */
function parseGraphTarget(
  request: { nodes?: unknown; edges?: unknown },
): { nodes: GraphTargetNode[]; edges: GraphTargetEdge[] } | undefined {
  const rawNodes = request.nodes
  const rawEdges = request.edges
  if (rawNodes !== undefined && !Array.isArray(rawNodes)) return undefined
  if (rawEdges !== undefined && !Array.isArray(rawEdges)) return undefined
  const nodes: GraphTargetNode[] = []
  for (const item of (rawNodes ?? []) as unknown[]) {
    if (typeof item !== 'object' || item === null) return undefined
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || raw.id.length === 0) return undefined
    if (raw.type !== 'text' && raw.type !== 'ai-response') return undefined
    const position = raw.position as Record<string, unknown> | null | undefined
    if (typeof position !== 'object' || position === null) return undefined
    if (typeof position.x !== 'number' || typeof position.y !== 'number') return undefined
    const data = raw.data as Record<string, unknown> | null | undefined
    if (typeof data !== 'object' || data === null) return undefined
    if (typeof data.label !== 'string' || data.type !== raw.type) return undefined
    if (!Array.isArray(data.lines) || !data.lines.every(line => typeof line === 'string')) return undefined
    if (data.ai !== undefined) {
      const ai = data.ai as Record<string, unknown> | null
      if (typeof ai !== 'object' || ai === null) return undefined
      if (typeof ai.question !== 'string') return undefined
      if (!Array.isArray(ai.steps)) return undefined
      for (const step of ai.steps as unknown[]) {
        if (typeof step !== 'object' || step === null) return undefined
        const s = step as Record<string, unknown>
        if (typeof s.label !== 'string' || typeof s.status !== 'string') return undefined
        if (s.tool !== undefined && typeof s.tool !== 'string') return undefined
      }
    }
    const parsed: MindNodeData = {
      label: data.label,
      lines: [...data.lines],
      type: raw.type,
    }
    if (data.ai !== undefined) {
      parsed.ai = {
        question: (data.ai as Record<string, unknown>).question as string,
        steps: ((data.ai as Record<string, unknown>).steps as unknown[]).map((step) => {
          const s = step as Record<string, unknown>
          return {
            label: s.label as string,
            status: s.status as AIReportStep['status'],
            ...(s.tool !== undefined ? { tool: s.tool as string } : {}),
          }
        }),
      }
    }
    nodes.push({ id: raw.id, type: raw.type, position: { x: position.x, y: position.y }, data: parsed })
  }
  const edges: GraphTargetEdge[] = []
  for (const item of (rawEdges ?? []) as unknown[]) {
    if (typeof item !== 'object' || item === null) return undefined
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || raw.id.length === 0) return undefined
    if (typeof raw.source !== 'string' || raw.source.length === 0) return undefined
    if (typeof raw.target !== 'string' || raw.target.length === 0) return undefined
    if (raw.label !== undefined && typeof raw.label !== 'string') return undefined
    if (raw.animated !== undefined && typeof raw.animated !== 'boolean') return undefined
    edges.push({
      id: raw.id,
      source: raw.source,
      target: raw.target,
      ...(raw.label !== undefined ? { label: raw.label } : {}),
      ...(raw.animated !== undefined ? { animated: raw.animated } : {}),
    })
  }
  return { nodes, edges }
}

/** True when a folded node equals a wire target node (data includes `ai`). */
function sameNode(current: MindNode, target: GraphTargetNode): boolean {
  return current.type === target.type
    && current.position.x === target.position.x
    && current.position.y === target.position.y
    && current.data.label === target.data.label
    && current.data.type === target.data.type
    && current.data.lines.length === target.data.lines.length
    && current.data.lines.every((line, index) => line === target.data.lines[index])
    && JSON.stringify(current.data.ai ?? null) === JSON.stringify(target.data.ai ?? null)
}

/** True when a folded edge equals a wire target edge. */
function sameEdge(current: MindEdge, target: GraphTargetEdge): boolean {
  return current.source === target.source
    && current.target === target.target
    && (current.label ?? undefined) === (target.label ?? undefined)
    && (current.animated ?? undefined) === (target.animated ?? undefined)
}

/**
 * Register the `/mindgraph/*` routes on the web server.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 */
export function applyMindGraphApi(ctx: Context): void {
  const service = ctx.mindgraph

  const answer405 = (res: ServerResponse): undefined => {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'method not allowed' }))
    return undefined
  }
  const answer413 = (res: ServerResponse): undefined => {
    res.writeHead(413, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'request body too large' }))
    return undefined
  }
  const answer409 = (res: ServerResponse): undefined => {
    res.writeHead(409, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'live session required for canvas writes' }))
    return undefined
  }
  const answer400 = (res: ServerResponse, error: string): undefined => {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error }))
    return undefined
  }
  const answer404 = (res: ServerResponse, sessionId: SessionId): undefined => {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: `session "${sessionId}" not found` }))
    return undefined
  }
  const answer500 = (res: ServerResponse, message: string): undefined => {
    if (res.headersSent || res.writableEnded) return undefined
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: message }))
    return undefined
  }

  const graphRoute = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '')
    if (sessionId.length === 0) {
      answer400(res, 'sessionId query parameter is required')
      return
    }
    if (req.method === 'GET') {
      const projection = service.session(sessionId)
      const graph = await projection.graph().catch((error: unknown) => {
        if (error instanceof SessionQueryError && error.code === 'SESSION_QUERY_SESSION_NOT_FOUND') {
          answer404(res, sessionId)
          return undefined
        }
        throw error
      })
      if (graph === undefined) return
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(graph))
      return
    }
    if (req.method === 'POST') {
      // Writes append events, so only a live session can accept them. The
      // session existence check is deliberate: a stale canvas bound to a
      // reloaded identity gets told, not silently folded into a ghost.
      if (ctx.sessions.get(sessionId) === undefined) {
        answer409(res)
        return
      }
      let raw: string
      try {
        raw = await readBody(req, MAX_GRAPH_BODY_BYTES)
      } catch (error) {
        if (error instanceof BodyTooLargeError) {
          answer413(res)
          return
        }
        throw error
      }
      let request: { nodes?: unknown; edges?: unknown }
      try {
        request = JSON.parse(raw) as { nodes?: unknown; edges?: unknown }
      } catch {
        answer400(res, 'invalid JSON body')
        return
      }
      const target = parseGraphTarget(request)
      if (target === undefined) {
        answer400(res, 'invalid graph body: nodes and edges must be well-formed')
        return
      }
      const projection = service.session(sessionId)
      // Diff the folded graph against the wire target: deleted first (nodes
      // cascade their edges, then leftover edges), then add or wholesale-replace
      // every node and edge that differs (node/put and edge/put are LWW).
      const current = await projection.graph()
      const targetNodes = new Map(target.nodes.map(node => [node.id, node]))
      const targetEdges = new Map(target.edges.map(edge => [edge.id, edge]))
      const currentNodes = new Map(current.nodes.map(node => [node.id, node]))
      const currentEdges = new Map(current.edges.map(edge => [edge.id, edge]))
      for (const node of currentNodes.values()) {
        if (!targetNodes.has(node.id)) projection.removeNode(node.id)
      }
      // Re-fold after node deletes: cascade removals drop touching edges, so
      // the leftover-edge pass must not emit redundant deletes for them.
      const afterNodes = await projection.graph()
      for (const edge of afterNodes.edges) {
        if (!targetEdges.has(edge.id)) projection.removeNode(edge.id)
      }
      for (const node of target.nodes) {
        const current = currentNodes.get(node.id)
        if (current === undefined || !sameNode(current, node)) {
          projection.addNode({ id: node.id, type: node.type, position: node.position, data: node.data })
        }
      }
      for (const edge of target.edges) {
        const current = currentEdges.get(edge.id)
        if (current === undefined || !sameEdge(current, edge)) {
          projection.addEdge({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            ...(edge.label !== undefined ? { label: edge.label } : {}),
            ...(edge.animated !== undefined ? { animated: edge.animated } : {}),
          })
        }
      }
      const graph = await projection.graph()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(graph))
      return
    }
    answer405(res)
  }

  /**
   * Board-kind routes: which sessions are whiteboards (GET list / GET one /
   * PUT mark / DELETE unmark). The board kind is stored in the KV registry,
   * NOT in the session log, so marking a session never appends an event.
   */
  const boardRoute = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const boards = ctx.mindgraphBoards
    const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '')
    if (req.method === 'GET' && sessionId.length === 0) {
      // List every board session id (the sidebar and conversation center
      // consume this to decide per-session rendering).
      const ids = await boards.listBoardIds()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ boardIds: ids }))
      return
    }
    if (sessionId.length === 0) {
      answer400(res, 'sessionId query parameter is required')
      return
    }
    if (req.method === 'GET') {
      const isBoard = await boards.isBoard(sessionId)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ board: isBoard }))
      return
    }
    // Mark as a board requires the session to actually exist (reuse the
    // canonical live-session check the graph route uses).
    if (req.method === 'PUT') {
      if (ctx.sessions.get(sessionId) === undefined) {
        answer409(res)
        return
      }
      await boards.markBoard(sessionId)
      res.writeHead(204)
      res.end()
      return
    }
    if (req.method === 'DELETE') {
      await boards.unmarkBoard(sessionId)
      res.writeHead(204)
      res.end()
      return
    }
    answer405(res)
  }

  const disposers: Array<() => void> = []
  ctx.inject(['webServer'], (webCtx) => {
    disposers.push(
      webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/graph', handler: (req, res) => { void graphRoute(req, res).catch((error: unknown) => { answer500(res, error instanceof Error ? error.message : String(error)) }) } }),
      webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/board', handler: (req, res) => { void boardRoute(req, res).catch((error: unknown) => { answer500(res, error instanceof Error ? error.message : String(error)) }) } }),
    )
  })
  ctx.effect(() => () => {
    for (const disposer of disposers.splice(0)) disposer()
  }, 'mindgraph: host API routes')
}
