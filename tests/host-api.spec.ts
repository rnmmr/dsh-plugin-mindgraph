/**
 * Host API composition tests for @deepseek-ai/dsh-client-mindgraph: the
 * `/mindgraph/*` routes must fold the owning session's log (PRD-mindgraph
 * §5.2) and serve graph/board documents to the browser canvas.
 */
import { EventEmitter } from 'node:events'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it } from 'vitest'
import SessionStore, { type Session, SessionId } from '@deepseek-ai/dsh-session'
import SessionQueryEngine from '@deepseek-ai/dsh-session-query'
import type { GenerateOptions } from '@deepseek-ai/dsh-llm'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'
import * as MindGraphPlugin from '../src/index.ts'
import type { MindGraph } from '../src/types.ts'
import { MAX_GRAPH_BODY_BYTES } from '../src/constants.ts'

/**
 * Cold-read backend for the host api tests: `readSession` resolves live
 * sessions through the store and repels everything else, so unknown ids fold
 * to a 404 without any persistence backend.
 */
class TestSessionQueryEngine extends SessionQueryEngine {
  override searchSessions(
    ..._args: Parameters<SessionQueryEngine['searchSessions']>
  ): ReturnType<SessionQueryEngine['searchSessions']> {
    return Promise.resolve({ items: [] })
  }

  override searchEvents(
    ...args: Parameters<SessionQueryEngine['searchEvents']>
  ): ReturnType<SessionQueryEngine['searchEvents']> {
    return this.readSurface(args[0].sessionId).then(surface => ({
      session: surface.session,
      items: [],
    }))
  }
}

type TestRequest = IncomingMessage & Readable

/** Minimal ServerResponse stand-in recording status, headers, and body chunks. */
class FakeResponse extends EventEmitter {
  headersSent = false
  writableEnded = false
  destroyed = false
  statusCode: number | undefined
  headers: Record<string, unknown> | undefined
  chunks: string[] = []

  writeHead(status: number, headers?: Record<string, unknown>): void {
    this.statusCode = status
    this.headers = headers
    this.headersSent = true
  }

  write(chunk: string): boolean {
    this.chunks.push(chunk)
    return true
  }

  end(chunk?: string): void {
    if (chunk !== undefined) this.chunks.push(chunk)
    this.writableEnded = true
    this.emit('close')
  }
}

/** A paused-mode request stream; `url` carries the query the graph route parses. */
function makeRequest(method: string, url: string, body?: string, holdEnd = false): TestRequest {
  const req = new Readable({ read() {} }) as unknown as TestRequest
  req.method = method
  req.url = url
  if (body !== undefined) {
    req.push(body)
    if (!holdEnd) req.push(null)
  }
  return req
}

/** Parse the recorded JSON body as a graph document. */
function graphBody(res: FakeResponse): MindGraph {
  return JSON.parse(res.chunks.join('')) as MindGraph
}

/** Parse the recorded JSON body as an error envelope. */
function errorBody(res: FakeResponse): { error?: string } {
  return JSON.parse(res.chunks.join('')) as { error?: string }
}

let ctx: Context | undefined
let sessionSeq = 0

afterEach(async () => {
  await ctx?.fiber.dispose()
  ctx = undefined
})

/** Create one live session owned by the current test fiber. */
function createLiveSession(): Session {
  sessionSeq += 1
  return ctx!.sessions.create(SessionId(`api-session-${sessionSeq}`))
}

interface MountOptions {
  /** Mount the in-memory `json` storage backend (board-kind registry). */
  storage?: boolean
}

/**
 * Minimal in-memory storage hub: one `json` backend whose kv facet keeps a
 * unit table map. Enough for the board-kind registry round trip; no
 * durability or versioning semantics are exercised here.
 */
function provideMemoryStorage(target: Context): void {
  const units = new Map<string, { tables: Record<string, Record<string, unknown>> }>()
  const unit = (name: string) => {
    let opened = units.get(name)
    if (opened === undefined) {
      opened = { tables: {} }
      units.set(name, opened)
    }
    return opened
  }
  target.provide('storage', {
    backend: {
      get: (name: string) => ({
        kv: {
          open: async (descriptor: { name: string }) => {
            const state = unit(descriptor.name)
            return {
              loadAll: async () => ({
                tables: state.tables,
                global: null,
              }),
              putRecord: async (table: string, key: string, value: unknown): Promise<void> => {
                const rows = state.tables[table] ?? {}
                rows[key] = value
                state.tables[table] = rows
              },
              deleteRecord: async (table: string, key: string): Promise<void> => {
                delete state.tables[table]?.[key]
              },
              setGlobal: async (): Promise<void> => {},
              close: async (): Promise<void> => {},
            }
          },
        },
      }),
      close: async (): Promise<void> => {},
    },
  } as never)
}

async function mountApi(options: MountOptions = {}): Promise<{
  route: (path: string) => WebRoute
  registrations: Array<{ path: string; dispose: () => void; disposed: () => boolean }>
}> {
  ctx = new Context()
  if (options.storage === true) provideMemoryStorage(ctx)
  await ctx.plugin(SessionStore).await()
  await ctx.plugin(TestSessionQueryEngine).await()
  // The plugin's inject list requires `tools`; the api routes never run a
  // tool, so a stub registry satisfies the composition seam.
  ctx.provide('tools', {
    register: (): (() => void) => () => {},
  } as never)
  ctx.provide('llm', {
    stream: (callOptions: GenerateOptions) => (async function* () {})(callOptions),
  } as never)
  const registrations: Array<{ route: WebRoute; disposed: () => boolean }> = []
  ctx.provide('webServer', {
    register: (route: WebRoute) => {
      let disposed = false
      registrations.push({ route, disposed: () => disposed })
      return () => {
        disposed = true
      }
    },
  } as never)
  await ctx.plugin(MindGraphPlugin).await()
  return {
    route: (path) => {
      const found = registrations.find(r => r.route.path === path)
      expect(found, `route ${path} should be registered`).toBeDefined()
      return found!.route
    },
    registrations,
  }
}

/** Drive one route call to completion and return the fake response. */
async function call(
  route: WebRoute,
  method: string,
  url: string,
  body?: string,
  response?: FakeResponse,
): Promise<{ req: TestRequest; res: FakeResponse }> {
  const req = makeRequest(method, url, body)
  const res = response ?? new FakeResponse()
  await route.handler(req, res as unknown as ServerResponse)
  await waitFor(() => res.writableEnded)
  return { req, res }
}

/** Poll until `probe` turns true, failing after a bounded wait. */
async function waitFor(probe: () => boolean): Promise<void> {
  const deadline = Date.now() + 2000
  while (!probe()) {
    if (Date.now() > deadline) throw new Error('waitFor timed out')
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}

describe('mindgraph host api', () => {
  describe('GET /mindgraph/graph', () => {
    it('serves the empty folded graph of a live session', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const res = await call(route('/mindgraph/graph'), 'GET', `/mindgraph/graph?sessionId=${session.id}`)
      expect(res.res.statusCode).toBe(200)
      expect(graphBody(res.res)).toEqual({ nodes: [], edges: [] })
    })

    it('folds the session log back into a graph', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const projection = ctx!.mindgraph.session(session.id)
      const node = projection.addNode({
        type: 'text',
        position: { x: 1, y: 2 },
        data: { label: 'Saved', lines: ['hello'], type: 'text' },
      })
      projection.addEdge({ source: node.id, target: node.id })

      const res = await call(route('/mindgraph/graph'), 'GET', `/mindgraph/graph?sessionId=${session.id}`)
      expect(res.res.statusCode).toBe(200)
      const doc = graphBody(res.res)
      expect(doc.nodes).toHaveLength(1)
      expect(doc.nodes[0]?.data.label).toBe('Saved')
      expect(doc.edges).toHaveLength(1)
    })

    it('answers 400 when the sessionId query parameter is missing', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'GET', '/mindgraph/graph')
      expect(res.res.statusCode).toBe(400)
      expect(errorBody(res.res).error).toContain('sessionId')
    })

    it('answers 404 for an unknown session', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'GET', '/mindgraph/graph?sessionId=ghost')
      expect(res.res.statusCode).toBe(404)
      expect(errorBody(res.res).error).toContain('ghost')
    })

    it('answers 405 on unknown methods', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'PUT', '/mindgraph/graph?sessionId=whatever', JSON.stringify({ nodes: [], edges: [] }))
      expect(res.res.statusCode).toBe(405)
    })
  })

  describe('POST /mindgraph/graph (batch append)', () => {
    it('answers 400 when the sessionId query parameter is missing', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'POST', '/mindgraph/graph', JSON.stringify({ nodes: [], edges: [] }))
      expect(res.res.statusCode).toBe(400)
      expect(errorBody(res.res).error).toContain('sessionId')
    })

    it('answers 409 for a session that is not live', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'POST', '/mindgraph/graph?sessionId=ghost', JSON.stringify({ nodes: [], edges: [] }))
      expect(res.res.statusCode).toBe(409)
    })

    it('answers 400 for a malformed body', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const res = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify({ nodes: [{ id: 1 }] }))
      expect(res.res.statusCode).toBe(400)
      expect(errorBody(res.res).error).toContain('invalid')
    })

    it('answers 413 when the body exceeds the ceiling', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const huge = JSON.stringify({ nodes: [], edges: [], padding: 'x'.repeat(MAX_GRAPH_BODY_BYTES) })
      const res = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, huge)
      expect(res.res.statusCode).toBe(413)
    })

    it('appends nodes and edges to an empty session graph', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const res = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify({
        nodes: [{ id: 'n1', type: 'text', position: { x: 1, y: 2 }, data: { label: 'L', lines: ['a'], type: 'text' } }],
        edges: [{ id: 'e1', source: 'n1', target: 'n1', animated: true }],
      }))
      expect(res.res.statusCode).toBe(200)
      const doc = graphBody(res.res)
      expect(doc.nodes).toHaveLength(1)
      expect(doc.nodes[0]?.data.label).toBe('L')
      expect(doc.edges).toHaveLength(1)

      const projection = ctx!.mindgraph.session(session.id)
      const folded = await projection.graph()
      expect(folded.nodes).toHaveLength(1)
      expect(folded.edges).toHaveLength(1)
    })

    it('is idempotent: a second identical POST adds no events', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const body = JSON.stringify({
        nodes: [{ id: 'n1', type: 'text', position: { x: 1, y: 2 }, data: { label: 'A', lines: ['a'], type: 'text' } }],
        edges: [{ id: 'e1', source: 'n1', target: 'n1' }],
      })
      await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, body)
      const after = ctx!.mindgraph.session(session.id)
      await after.graph()
      const res2 = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, body)
      expect(res2.res.statusCode).toBe(200)
      const doc = graphBody(res2.res)
      expect(doc.nodes).toHaveLength(1)
      expect(doc.edges).toHaveLength(1)
    })

    it('updates a changed node in place and deletes removed nodes', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const projection = ctx!.mindgraph.session(session.id)
      projection.addNode({
        id: 'n1',
        type: 'text',
        position: { x: 1, y: 2 },
        data: { label: 'Old', lines: ['a'], type: 'text' },
      })
      projection.addNode({
        id: 'n2',
        type: 'text',
        position: { x: 3, y: 4 },
        data: { label: 'Drop', lines: ['b'], type: 'text' },
      })
      projection.addEdge({ source: 'n1', target: 'n2' })

      const res = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify({
        nodes: [
          { id: 'n1', type: 'text', position: { x: 9, y: 9 }, data: { label: 'New', lines: ['a', 'b'], type: 'text' } },
        ],
        edges: [],
      }))
      expect(res.res.statusCode).toBe(200)
      const doc = graphBody(res.res)
      expect(doc.nodes).toHaveLength(1)
      expect(doc.nodes[0]?.data.label).toBe('New')
      expect(doc.nodes[0]?.position).toEqual({ x: 9, y: 9 })
      // Removed node cascades its touching edge.
      expect(doc.edges).toHaveLength(0)
    })

    it('refuses a node whose data.type does not match its type', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const res = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify({
        nodes: [{ id: 'n1', type: 'text', position: { x: 1, y: 2 }, data: { label: 'A', lines: [], type: 'ai-response' } }],
        edges: [],
      }))
      expect(res.res.statusCode).toBe(400)
    })
  })

  describe('GET /mindgraph/board (board-kind registry)', () => {
    it('lists no boards when the storage backend is present and empty', async () => {
      const { route } = await mountApi({ storage: true })
      const res = await call(route('/mindgraph/board'), 'GET', '/mindgraph/board')
      expect(res.res.statusCode).toBe(200)
      expect(JSON.parse(res.res.chunks.join(''))).toEqual({ boardIds: [] })
    })

    it('lists marked board sessions after PUT marks them', async () => {
      const { route } = await mountApi({ storage: true })
      const a = createLiveSession()
      const b = createLiveSession()
      await call(route('/mindgraph/board'), 'PUT', `/mindgraph/board?sessionId=${a.id}`)
      await call(route('/mindgraph/board'), 'PUT', `/mindgraph/board?sessionId=${b.id}`)
      const res = await call(route('/mindgraph/board'), 'GET', '/mindgraph/board')
      expect(res.res.statusCode).toBe(200)
      expect(JSON.parse(res.res.chunks.join('')).boardIds.sort()).toEqual([a.id, b.id].sort())
    })

    it('marks a live session as a board and reports it', async () => {
      const { route } = await mountApi({ storage: true })
      const session = createLiveSession()
      const mark = await call(route('/mindgraph/board'), 'PUT', `/mindgraph/board?sessionId=${session.id}`)
      expect(mark.res.statusCode).toBe(204)

      const check = await call(route('/mindgraph/board'), 'GET', `/mindgraph/board?sessionId=${session.id}`)
      expect(check.res.statusCode).toBe(200)
      expect(JSON.parse(check.res.chunks.join(''))).toEqual({ board: true })
    })

    it('reports unmarked sessions as non-boards', async () => {
      const { route } = await mountApi({ storage: true })
      const session = createLiveSession()
      const res = await call(route('/mindgraph/board'), 'GET', `/mindgraph/board?sessionId=${session.id}`)
      expect(res.res.statusCode).toBe(200)
      expect(JSON.parse(res.res.chunks.join(''))).toEqual({ board: false })
    })

    it('unmarks a board session back to a chat', async () => {
      const { route } = await mountApi({ storage: true })
      const session = createLiveSession()
      await call(route('/mindgraph/board'), 'PUT', `/mindgraph/board?sessionId=${session.id}`)
      const unmark = await call(route('/mindgraph/board'), 'DELETE', `/mindgraph/board?sessionId=${session.id}`)
      expect(unmark.res.statusCode).toBe(204)
      const res = await call(route('/mindgraph/board'), 'GET', `/mindgraph/board?sessionId=${session.id}`)
      expect(JSON.parse(res.res.chunks.join(''))).toEqual({ board: false })
    })

    it('answers 409 when marking a session that is not live', async () => {
      const { route } = await mountApi({ storage: true })
      const res = await call(route('/mindgraph/board'), 'PUT', '/mindgraph/board?sessionId=ghost')
      expect(res.res.statusCode).toBe(409)
    })

    it('answers 400 when sessionId is missing', async () => {
      const { route } = await mountApi({ storage: true })
      const res = await call(route('/mindgraph/board'), 'PUT', '/mindgraph/board')
      expect(res.res.statusCode).toBe(400)
      expect(errorBody(res.res).error).toContain('sessionId')
    })

    it('answers 405 for unsupported methods', async () => {
      const { route } = await mountApi({ storage: true })
      const res = await call(route('/mindgraph/board'), 'POST', '/mindgraph/board?sessionId=whatever')
      expect(res.res.statusCode).toBe(405)
    })
  })

  describe('lifecycle', () => {
    it('unregisters routes on fiber disposal', async () => {
      const { registrations } = await mountApi()
      // graph and the board-kind routes
      expect(registrations).toHaveLength(2)
      await ctx?.fiber.dispose()
      ctx = undefined
      for (const entry of registrations) expect(entry.disposed()).toBe(true)
    })
  })
})
