/**
 * Host API composition tests for dsh-plugin-mindgraph: the
 * `/mindgraph/*` routes must fold the owning session's log (PRD-mindgraph
 * §5.2) and serve graph/board documents to the browser canvas.
 */
import { EventEmitter } from 'node:events'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it } from 'vitest'
import { createUserMessage, createAssistantMessage, createToolResultMessage, ToolCallId } from '@deepseek-ai/dsh-llm'
import SessionStore, { type Session, SessionId } from '@deepseek-ai/dsh-session'
import SessionQueryEngine from '@deepseek-ai/dsh-session-query'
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

/** Parse the recorded JSON body as a graph document (materialize adds `added`). */
function graphBody(res: FakeResponse): MindGraph & { added?: number } {
  return JSON.parse(res.chunks.join('')) as MindGraph & { added?: number }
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
      get: (_name: string) => ({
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
  registrations: Array<{ route: WebRoute; disposed: () => boolean }>
}> {
  ctx = new Context()
  // Storage is mandatory: the canvas documents live in the json kv backend.
  provideMemoryStorage(ctx)
  if (options.storage === true) {
    // Backwards-compat: `storage: true` is now redundant but harmless.
  }
  await ctx.plugin(SessionStore).await()
  await ctx.plugin(TestSessionQueryEngine).await()
  // The plugin's inject list requires `tools`; the api routes never run a
  // tool, so a stub registry satisfies the composition seam.
  ctx.provide('tools', {
    register: (): (() => void) => () => {},
  } as never)
  ctx.provide('llm', {
    stream: () => (async function* () {})(),
  } as never)
  // The plugin's inject list requires `agents` (the ask route creates one);
  // the api tests never ask, so a stub registry satisfies the seam.
  ctx.provide('agents', {
    create: () => {
      throw new Error('agents stub: ask route not exercised in this test')
    },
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

    it('returns a graph after node mutations', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const projection = ctx!.mindgraph.session(session.id)
      const node = await projection.addNode({
        type: 'text',
        position: { x: 1, y: 2 },
        data: { label: 'Saved', lines: ['hello'], type: 'text' },
      })
      await projection.addEdge({ source: node.id, target: node.id })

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

    it('serves an empty graph for an unknown session', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'GET', '/mindgraph/graph?sessionId=ghost')
      expect(res.res.statusCode).toBe(200)
      expect(graphBody(res.res)).toEqual({ nodes: [], edges: [] })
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

    it('accepts writes for a session that is not live (no live-session gate)', async () => {
      const { route } = await mountApi()
      const res = await call(route('/mindgraph/graph'), 'POST', '/mindgraph/graph?sessionId=ghost', JSON.stringify({ nodes: [], edges: [] }))
      expect(res.res.statusCode).toBe(200)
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
      await projection.addNode({
        id: 'n1',
        type: 'text',
        position: { x: 1, y: 2 },
        data: { label: 'Old', lines: ['a'], type: 'text' },
      })
      await projection.addNode({
        id: 'n2',
        type: 'text',
        position: { x: 3, y: 4 },
        data: { label: 'Drop', lines: ['b'], type: 'text' },
      })
      await projection.addEdge({ source: 'n1', target: 'n2' })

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

    it('round-trips the read-only transcript markers and a resized width', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      // A conversation-derived node with its protection markers and a
      // user-resized width: the wire target keeps every flag (readonly /
      // mainline / source / width) instead of dropping them.
      const res = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify({
        nodes: [{
          id: 'conv-s-1',
          type: 'text',
          position: { x: 0, y: 0 },
          data: {
            label: '问:hi',
            lines: ['hi'],
            type: 'text',
            readonly: true,
            mainline: true,
            width: 640,
            source: { sessionId: 's', seq: 1, role: 'user' },
          },
        }],
        edges: [],
      }))
      expect(res.res.statusCode).toBe(200)
      const doc = graphBody(res.res)
      const node = doc.nodes[0]
      expect(node?.data.readonly).toBe(true)
      expect(node?.data.mainline).toBe(true)
      expect(node?.data.width).toBe(640)
      expect(node?.data.source).toEqual({ sessionId: 's', seq: 1, role: 'user' })
      // A second identical save is a no-op (width included in the diff).
      await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify({
        nodes: [{
          id: 'conv-s-1',
          type: 'text',
          position: { x: 0, y: 0 },
          data: {
            label: '问:hi',
            lines: ['hi'],
            type: 'text',
            readonly: true,
            mainline: true,
            width: 640,
            source: { sessionId: 's', seq: 1, role: 'user' },
          },
        }],
        edges: [],
      }))
      const after = ctx!.mindgraph.session(session.id)
      expect(await after.graph()).toEqual(doc)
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

  describe('POST /mindgraph/materialize (incremental)', () => {
    it('only appends new transcript messages, never rewrites existing nodes', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      session.append('user/message', createUserMessage({
        content: [{ type: 'text', text: 'first prompt' }], source: { kind: 'user' },
      }), { surfaceOp: 'append' } as never)
      session.append('user/message', createUserMessage({
        content: [{ type: 'text', text: 'second prompt' }], source: { kind: 'user' },
      }), { surfaceOp: 'append' } as never)

      const first = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(first.res.statusCode).toBe(200)
      const firstDoc = graphBody(first.res)
      expect(firstDoc.added).toBe(2)
      expect(firstDoc.nodes).toHaveLength(2)
      const firstIds = firstDoc.nodes.map(n => n.id)
      expect(firstDoc.edges).toHaveLength(1)
      // Mainline edges anchor to the source node's bottom handle — never
      // the first paragraph handle. This is what keeps the transcript chain
      // visually a vertical mainline instead of grabbing row 1 of each card.
      expect(firstDoc.edges[0]?.sourceHandle).toBe('handle-bottom-source')

      // A save that omits the mainline edge (e.g. the client has not yet
      // adopted it) must NOT delete it: conv-edge-* is transcript-owned.
      const saveWithoutEdge = await call(
        route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`,
        JSON.stringify({ nodes: firstDoc.nodes, edges: [] }),
      )
      expect(saveWithoutEdge.res.statusCode).toBe(200)
      expect(graphBody(saveWithoutEdge.res).edges).toHaveLength(1)

      // A user resize on an existing transcript node: the canvas save sends
      // the full document with the new width; materializing again must NOT
      // overwrite it (the host only adds what is new).
      const target = firstDoc.nodes[0]!
      const resizeBody = {
        nodes: [...firstDoc.nodes.map(n => (
          n.id === target.id ? { ...n, data: { ...n.data, width: 800 } } : n
        ))],
        edges: firstDoc.edges,
      }
      await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify(resizeBody))

      session.append('user/message', createUserMessage({
        content: [{ type: 'text', text: 'third prompt' }], source: { kind: 'user' },
      }), { surfaceOp: 'append' } as never)
      const second = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(second.res.statusCode).toBe(200)
      const secondDoc = graphBody(second.res)
      // Only the new message materialized; the two originals are untouched.
      expect(secondDoc.added).toBe(1)
      expect(secondDoc.nodes).toHaveLength(3)
      for (const id of firstIds) {
        expect(secondDoc.nodes.find(n => n.id === id), `node ${id} survives`).toBeDefined()
      }
      const survivor = secondDoc.nodes.find(n => n.id === target.id)!
      expect(survivor.data.width).toBe(800)
      expect(survivor.data.readonly).toBe(true)
      expect(survivor.data.mainline).toBe(true)
      // Chain edges: first→second→third.
      expect(secondDoc.edges).toHaveLength(2)

      // A third materialization with no new messages is a full no-op.
      const third = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(graphBody(third.res).added).toBe(0)
    })

    it('folds every step of one agent turn into a single card', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      session.append('user/message', createUserMessage({
        content: [{ type: 'text', text: 'prompt' }], source: { kind: 'user' },
      }), { surfaceOp: 'append' } as never)
      // Step 0: reasoning + a tool call, no answer text yet.
      session.append('assistant/message', {
        turn: 1,
        step: 0,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [
            { type: 'reasoning', text: '先查一下。' },
            { type: 'tool-call', id: 'call-1' as ToolCallId, name: 'read', arguments: '{"file_path":"a.ts"}' },
          ],
        }),
        stream: [],
      } as never, { surfaceOp: 'append' } as never)
      session.append('tool/result', {
        turn: 1,
        step: 0,
        message: createToolResultMessage({
          callId: 'call-1' as ToolCallId,
          isError: false,
          content: [{ type: 'text', text: 'export const a = 1' }],
        }),
      } as never, { surfaceOp: 'append' } as never)
      // Step 1: the final answer text.
      session.append('assistant/message', {
        turn: 1,
        step: 1,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [{ type: 'text', text: 'answer' }],
        }),
        stream: [],
      } as never, { surfaceOp: 'append' } as never)

      const res = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(res.res.statusCode).toBe(200)
      const doc = graphBody(res.res)
      // One turn → one card (question header + answer), never one card per step.
      expect(doc.added).toBe(1)
      expect(doc.nodes).toHaveLength(1)
      const node = doc.nodes[0]!
      expect(node.id).toBe(`conv-${session.id}-${node.data.source!.seq}`)
      expect(node.data.lines).toEqual(['> prompt', '', 'answer'])
      // Flow keeps the step order, and the answer text points at its real line
      // (line 3) rather than the card's first line.
      expect(node.data.flow).toEqual([
        { kind: 'reasoning', text: '先查一下。' },
        // The successful read settles to `done` and carries its complete
        // result, which the canvas draws with the chat's read card.
        {
          kind: 'tool',
          name: 'read',
          label: '{"file_path":"a.ts"}',
          status: 'done',
          body: 'export const a = 1',
        },
        { kind: 'text', from: 3, to: 3 },
      ])
    })

    it('stacks consecutive turn cards below each other', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      for (const [turn, text] of [[1, 'a1'], [2, 'a2']] as const) {
        session.append('user/message', createUserMessage({
          content: [{ type: 'text', text: `q${turn}` }], source: { kind: 'user' },
        }), { surfaceOp: 'append' } as never)
        session.append('assistant/message', {
          turn,
          step: 0,
          message: createAssistantMessage({
            source: { provider: 'test', model: 'test' },
            content: [{ type: 'text', text }],
          }),
          stream: [],
        } as never, { surfaceOp: 'append' } as never)
      }

      const res = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      const doc = graphBody(res.res)
      expect(doc.nodes).toHaveLength(2)
      const [first, second] = doc.nodes
      // A merged turn card is tall; the next turn must start below it, not at
      // a fixed 160px step that would overlap the answer body.
      expect(second!.position.y).toBeGreaterThan(first!.position.y + 100)
      expect(second!.position.x).toBe(first!.position.x)
    })

    it('folds tool calls and their outcomes into the assistant thinking timeline', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      session.append('assistant/message', {
        turn: 1,
        step: 0,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [
            { type: 'reasoning', text: '先查一下。' },
            { type: 'tool-call', id: 'call-1' as ToolCallId, name: 'read', arguments: '{"file_path":"a.ts"}' },
          ],
        }),
        stream: [],
      } as never, { surfaceOp: 'append' } as never)
      session.append('tool/result', {
        turn: 1,
        step: 0,
        message: createToolResultMessage({
          callId: 'call-1' as ToolCallId,
          isError: false,
          content: [{ type: 'text', text: 'export const a = 1' }],
        }),
      } as never, { surfaceOp: 'append' } as never)

      const res = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(res.res.statusCode).toBe(200)
      const doc = graphBody(res.res)
      expect(doc.added).toBe(1)
      const node = doc.nodes[0]!
      // Reasoning first (info), then the tool invocation (running) — the
      // successful result is folded away (success lines are not rendered,
      // matching ask-loop), so no third step.
      expect(node.data.thinking).toEqual([
        { label: '先查一下。', status: 'info' },
        { label: '{"file_path":"a.ts"}', tool: 'read', status: 'running' },
      ])
    })

    it('shows failed tool results in the thinking timeline', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      session.append('assistant/message', {
        turn: 1,
        step: 0,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [
            { type: 'tool-call', id: 'call-x' as ToolCallId, name: 'pwsh', arguments: '{"command":"nope"}' },
          ],
        }),
        stream: [],
      } as never, { surfaceOp: 'append' } as never)
      session.append('tool/result', {
        turn: 1,
        step: 0,
        message: createToolResultMessage({
          callId: 'call-x' as ToolCallId,
          isError: true,
          content: [{ type: 'text', text: 'command not found' }],
        }),
      } as never, { surfaceOp: 'append' } as never)

      const res = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      const doc = graphBody(res.res)
      const node = doc.nodes[0]!
      expect(node.data.thinking).toEqual([
        { label: '{"command":"nope"}', tool: 'pwsh', status: 'running' },
        { label: 'command not found', tool: 'pwsh', status: 'error' },
      ])
    })

    it('backfills the thinking timeline onto older assistant nodes without touching user settings', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      session.append('user/message', createUserMessage({
        content: [{ type: 'text', text: 'prompt' }], source: { kind: 'user' },
      }), { surfaceOp: 'append' } as never)
      session.append('assistant/message', {
        turn: 1,
        step: 0,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [
            { type: 'reasoning', text: 'think' },
            { type: 'text', text: 'answer' },
          ],
        }),
        stream: [],
      } as never, { surfaceOp: 'append' } as never)

      // First materialization: the user+assistant pair merges into ONE node
      // (the question is a blockquote header above the answer).
      const first = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      const firstDoc = graphBody(first.res)
      expect(firstDoc.added).toBe(1)
      expect(firstDoc.nodes).toHaveLength(1)
      const merged = firstDoc.nodes[0]!
      expect(merged.data.lines).toEqual(['> prompt', '', 'answer'])

      // The user resizes the merged node and saves (presentation-only tweak).
      const withSettings = {
        nodes: [{ ...merged, data: { ...merged.data, width: 720, bgColor: '#3b2f2f' } }],
        edges: firstDoc.edges,
      }
      const saved = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify(withSettings))
      expect(saved.res.statusCode).toBe(200)

      // Materializing again is a no-op (added 0): content already current,
      // and the user's width/color survive untouched.
      const second = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(graphBody(second.res).added).toBe(0)
      const refreshed = graphBody(second.res)
      const node = refreshed.nodes.find(n => n.id === merged.id)!
      expect(node.data.thinking).toEqual([{ label: 'think', status: 'info' }])
      expect(node.data.width).toBe(720)
      expect(node.data.bgColor).toBe('#3b2f2f')
      expect(node.data.source).toEqual({ sessionId: session.id, seq: merged.data.source!.seq, role: 'assistant' })
    })

    it('absorbs a pre-merge assistant node into its question, preserving user presentation', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      session.append('user/message', createUserMessage({
        content: [{ type: 'text', text: 'q1' }], source: { kind: 'user' },
      }), { surfaceOp: 'append' } as never)
      session.append('assistant/message', {
        turn: 1,
        step: 0,
        message: createAssistantMessage({
          source: { provider: 'test', model: 'test' },
          content: [{ type: 'text', text: 'a1' }],
        }),
        stream: [],
      } as never, { surfaceOp: 'append' } as never)

      // First materialization produces the merged node (one card, question
      // header + answer).
      const first = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      const firstDoc = graphBody(first.res)
      expect(firstDoc.added).toBe(1)
      const mergedNode = firstDoc.nodes[0]!
      expect(mergedNode.data.lines).toEqual(['> q1', '', 'a1'])

      // Simulate an OLD (pre-merge) board: both a standalone user node AND a
      // standalone assistant node are present, the assistant resized/colored.
      const oldUser = { ...mergedNode, id: `conv-${session.id}-0`, data: { ...mergedNode.data, lines: ['q1'] } }
      const oldAssistant = {
        ...mergedNode,
        id: `conv-${session.id}-1`,
        data: { ...mergedNode.data, lines: ['a1'], width: 720, bgColor: '#3b2f2f' },
      }
      const oldDoc = {
        nodes: [oldUser, oldAssistant],
        edges: [{ id: `conv-edge-${oldUser.id}-${oldAssistant.id}`, source: oldUser.id, target: oldAssistant.id }],
      }
      const saved = await call(route('/mindgraph/graph'), 'POST', `/mindgraph/graph?sessionId=${session.id}`, JSON.stringify(oldDoc))
      expect(saved.res.statusCode).toBe(200)

      // Re-materialize: the old standalone nodes are absorbed (removed), and
      // the merged node appears — the user's width/color carry over.
      const second = await call(route('/mindgraph/materialize'), 'POST', `/mindgraph/materialize?sessionId=${session.id}`)
      expect(second.res.statusCode).toBe(200)
      const refreshed = graphBody(second.res)
      expect(refreshed.nodes).toHaveLength(1)
      const node = refreshed.nodes[0]!
      expect(node.id).toBe(`conv-${session.id}-0`)
      expect(node.data.lines).toEqual(['> q1', '', 'a1'])
      // Presentation survives from the old assistant card (same content role).
      expect(node.data.width).toBe(720)
      expect(node.data.bgColor).toBe('#3b2f2f')
      expect(node.data.source!.role).toBe('assistant')
    })
  })


  describe('GET/POST /mindgraph/revision', () => {
    it('saves a revision and lists it back with the lines', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const save = await call(
        route('/mindgraph/revision'), 'POST',
        `/mindgraph/revision?sessionId=${session.id}`,
        JSON.stringify({ nodeId: 'node-1', lines: ['a', 'b', 'c'] }),
      )
      expect(save.res.statusCode).toBe(200)
      expect(JSON.parse(save.res.chunks.join(''))).toEqual({ nodeId: 'node-1', revision: 1 })

      const list = await call(route('/mindgraph/revision'), 'GET', `/mindgraph/revision?sessionId=${session.id}&nodeId=node-1`)
      expect(list.res.statusCode).toBe(200)
      const history = JSON.parse(list.res.chunks.join(''))
      expect(history.current).toBe(1)
      expect(history.versions).toHaveLength(1)
      expect(history.versions[0]).toMatchObject({ revision: 1, lines: ['a', 'b', 'c'] })
    })

    it('is idempotent for unchanged content (reuses the last revision)', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const url = `/mindgraph/revision?sessionId=${session.id}`
      await call(route('/mindgraph/revision'), 'POST', url, JSON.stringify({ nodeId: 'node-2', lines: ['x'] }))
      const again = await call(route('/mindgraph/revision'), 'POST', url, JSON.stringify({ nodeId: 'node-2', lines: ['x'] }))
      expect(JSON.parse(again.res.chunks.join(''))).toEqual({ nodeId: 'node-2', revision: 1 })
      const changed = await call(route('/mindgraph/revision'), 'POST', url, JSON.stringify({ nodeId: 'node-2', lines: ['x', 'y'] }))
      expect(JSON.parse(changed.res.chunks.join(''))).toEqual({ nodeId: 'node-2', revision: 2 })
    })

    it('keeps per-node histories independent and errors on bad input', async () => {
      const { route } = await mountApi()
      const session = createLiveSession()
      const url = `/mindgraph/revision?sessionId=${session.id}`
      await call(route('/mindgraph/revision'), 'POST', url, JSON.stringify({ nodeId: 'a', lines: ['1'] }))
      await call(route('/mindgraph/revision'), 'POST', url, JSON.stringify({ nodeId: 'b', lines: ['2'] }))
      const listB = await call(route('/mindgraph/revision'), 'GET', `/mindgraph/revision?sessionId=${session.id}&nodeId=b`)
      expect(JSON.parse(listB.res.chunks.join('')).versions).toHaveLength(1)

      const bad = await call(
        route('/mindgraph/revision'), 'POST', url,
        JSON.stringify({ nodeId: 'a', lines: 'not-an-array' }),
      )
      expect(bad.res.statusCode).toBe(400)
      const missing = await call(route('/mindgraph/revision'), 'GET', `/mindgraph/revision?sessionId=${session.id}`)
      expect(missing.res.statusCode).toBe(400)
    })
  })


  describe('lifecycle', () => {
    it('unregisters routes on fiber disposal', async () => {
      const { registrations } = await mountApi()
      // graph, materialize, ask (SSE), revision, revision/lines routes
      expect(registrations).toHaveLength(5)
      await ctx?.fiber.dispose()
      ctx = undefined
      for (const entry of registrations) expect(entry.disposed()).toBe(true)
    })
  })
})
