/**
 * Node-half composition test for @deepseek-ai/dsh-client-mindgraph: the host
 * plugin must mount the per-session projection service and the four graph
 * tools under ToolRuntime, with each canvas bound to the calling agent's
 * session (PRD-mindgraph §5.1/§5.2).
 */
import { Context } from '@deepseek-ai/cordis'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import SessionStore, { type Session, SessionId } from '@deepseek-ai/dsh-session'
import SessionQueryEngine from '@deepseek-ai/dsh-session-query'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime, { type ToolExecutionResult } from '@deepseek-ai/dsh-tools'
import { ToolCallId } from '@deepseek-ai/dsh-llm'
import * as MindGraphPlugin from '../src/index.ts'
import type { MindGraphProjection } from '../src/graph.ts'

/**
 * Cold-read backend for the node tests: `readSession` resolves live sessions
 * through the store and repels everything else, so an unknown session id
 * rejects the fold exactly like a missing persisted log.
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

let ctx: Context | undefined
let sessionSeq = 0

afterEach(async () => {
  await ctx?.fiber.dispose()
  ctx = undefined
})

async function mount(): Promise<Context> {
  ctx = new Context()
  await ctx.plugin(SessionStore).await()
  await ctx.plugin(TestSessionQueryEngine).await()
  await ctx.plugin(SystemPrompt).await()
  await ctx.plugin(ToolRuntime).await()
  // The plugin's inject list requires `llm`; no node test streams a model
  // call, so a stub satisfies the composition seam.
  ctx.provide('llm', {
    stream: async function* () {},
  } as never)
  await ctx.plugin(MindGraphPlugin).await()
  return ctx
}

/** Create one live session owned by the current test fiber. */
function liveSession(): Session {
  sessionSeq += 1
  return ctx!.sessions.create(SessionId(`plugin-session-${sessionSeq}`))
}

/** The projection for a live session, as a tool call would bind it. */

describe('dsh-client-mindgraph node plugin', () => {
  it('mounts the mindgraph service', async () => {
    const c = await mount()
    expect(c.mindgraph).toBeDefined()
    const projection = c.mindgraph.session(liveSession().id)
    expect(await projection.graph()).toEqual({ nodes: [], edges: [] })
  })

  it('registers the four graph tools', async () => {
    const c = await mount()
    for (const name of ['list_node_labels', 'node_info', 'read_line', 'search_keyword']) {
      expect(c.tools.get(name), `tool ${name} should be registered`).toBeDefined()
    }
  })

  it('round-trips node and edge mutations through the session projection', async () => {
    const c = await mount()
    const session = liveSession()
    const svc = c.mindgraph.session(session.id)

    const node = svc.addNode({
      type: 'text',
      position: { x: 10, y: 20 },
      data: { label: 'Title', lines: ['a', 'b'], type: 'text' },
    })
    let doc = await svc.graph()
    expect(doc.nodes).toHaveLength(1)
    expect(doc.nodes[0]?.data.label).toBe('Title')

    svc.addEdge({ source: node.id, target: node.id })
    doc = await svc.graph()
    expect(doc.edges).toHaveLength(1)

    svc.updateNode(node.id, { label: 'Renamed', lines: ['c'], type: 'text' })
    doc = await svc.graph()
    expect(doc.nodes[0]?.data.lines).toEqual(['c'])

    svc.removeNode(node.id)
    doc = await svc.graph()
    expect(doc.nodes).toHaveLength(0)
    expect(doc.edges).toHaveLength(0)
  })

  it('keeps each session canvas independent', async () => {
    const c = await mount()
    const one = liveSession()
    const two = liveSession()
    c.mindgraph.session(one.id).addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'only-one', lines: ['x'], type: 'text' },
    })
    const doc = await c.mindgraph.session(two.id).graph()
    expect(doc.nodes).toHaveLength(0)
  })

  it('folds the session event log on every read', async () => {
    const c = await mount()
    const session = liveSession()
    const svc = c.mindgraph.session(session.id)
    svc.addNode({
      type: 'text',
      position: { x: 1, y: 2 },
      data: { label: 'Persist', lines: ['x'], type: 'text' },
    })

    // A fresh projection over the same live session replays the log.
    const replayed = await c.mindgraph.session(session.id).graph()
    expect(replayed.nodes).toHaveLength(1)
    expect(replayed.nodes[0]?.data.label).toBe('Persist')
  })

  it('rejects mutations targeting a session that is not live', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(SessionId('ghost'))
    expect(() => svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'x', lines: ['x'], type: 'text' },
    })).toThrow('is not live')
  })

  it('rejects cold reads for unknown sessions', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(SessionId('ghost'))
    await expect(svc.graph()).rejects.toMatchObject({ code: 'SESSION_QUERY_SESSION_NOT_FOUND' })
  })

  it('searches node content by keyword', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'Notes', lines: ['the needle in the haystack', 'irrelevant'], type: 'text' },
    })

    const hits = await svc.search('needle')
    expect(hits).toHaveLength(1)
    expect(hits[0]?.label).toBe('Notes')

    const labelHit = await svc.search('notes')
    expect(labelHit).toHaveLength(1)
    expect(labelHit[0]?.label).toBe('Notes')

    expect(await svc.search('zzz-nothing')).toEqual([])
  })

  it('describes the graph for the system prompt', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    expect(await svc.describe()).toBe('(empty graph)')
    const node = svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'A', lines: ['1', '2'], type: 'text' },
    })
    expect(await svc.describe()).toBe(`- [${node.id}] A (text, 2 lines)`)
  })

  it('handles unknown node updates, ghost edges, and edge replacement', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    expect(svc.updateNode('missing', { label: 'x', lines: [], type: 'text' })).toBeUndefined()

    const target = svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'T', lines: ['t'], type: 'text' },
    })
    const source = svc.addNode({
      type: 'text',
      position: { x: 10, y: 0 },
      data: { label: 'S', lines: ['s'], type: 'text' },
    })

    svc.addEdge({ id: 'e1', source: source.id, target: target.id, label: 'links' })
    svc.addEdge({ id: 'e1', source: target.id, target: source.id })
    const edges = (await svc.graph()).edges
    expect(edges).toHaveLength(1)
    expect(edges[0]?.source).toBe(target.id)
    expect(edges[0]?.label).toBeUndefined()
  })

  it('drops edges when removing the target node', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    const a = svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'A', lines: ['a'], type: 'text' },
    })
    const b = svc.addNode({
      type: 'text',
      position: { x: 10, y: 0 },
      data: { label: 'B', lines: ['b'], type: 'text' },
    })
    svc.addEdge({ source: a.id, target: b.id })
    svc.removeNode(b.id)
    expect((await svc.graph()).edges).toHaveLength(0)
  })

  describe('graph tools', () => {
    let seq = 0
    let session: Session
    let svc: MindGraphProjection

    beforeEach(async () => {
      await mount()
      session = liveSession()
      svc = ctx!.mindgraph.session(session.id)
    })

    /** Drive one tool through the full registry pipeline, bound to the session. */
    async function runTool(name: string, args: unknown): Promise<ToolExecutionResult> {
      seq += 1
      return ctx!.tools.execute({
        signal: new AbortController().signal,
        callId: ToolCallId(`t-${seq}`),
        name,
        arguments: args,
        agent: { id: session.id, session },
      } as never)
    }

    /** Drive one tool without an agent binding (bare registry dispatch). */
    async function runToolUnbound(name: string, args: unknown): Promise<ToolExecutionResult> {
      seq += 1
      return ctx!.tools.execute({
        signal: new AbortController().signal,
        callId: ToolCallId(`t-${seq}`),
        name,
        arguments: args,
      })
    }

    /** Unwrap a successful result, failing loudly on tool errors. */
    function value(result: ToolExecutionResult): unknown {
      expect(result.isError, JSON.stringify(result)).toBe(false)
      return (result as Extract<ToolExecutionResult, { isError: false }>).value
    }

    /** Seed three nodes (headings, long line, label-only match) and one edge. */
    async function seed(): Promise<{ a: string; b: string; c: string }> {
      const a = svc.addNode({
        type: 'text',
        position: { x: 0, y: 0 },
        data: { label: 'Alpha', lines: ['# Heading one', 'alpha body', '## Sub', 'needle here', 'x'.repeat(200)], type: 'text' },
      })
      const b = svc.addNode({
        type: 'text',
        position: { x: 10, y: 0 },
        data: { label: 'Beta', lines: ['beta needle', 'plain'], type: 'text' },
      })
      const c = svc.addNode({
        type: 'text',
        position: { x: 20, y: 0 },
        data: { label: 'Needle', lines: ['nothing'], type: 'text' },
      })
      svc.addEdge({ source: a.id, target: b.id, label: 'to' })
      return { a: a.id, b: b.id, c: c.id }
    }

    it('rejects calls without a bound session', async () => {
      const result = await runToolUnbound('list_node_labels', {})
      const failed = value(result) as { error: string }
      expect(failed.error).toBe('mindgraph: no bound session for this tool call')
    })

    it('lists node labels with pagination and global edges', async () => {
      const ids = await seed()
      const all = value(await runTool('list_node_labels', {})) as {
        nodes: Array<{ id: string; label: string; lineCount: number }>
        totalNodes: number
        edges: Array<{ id: string; source: string; target: string }>
        totalEdges: number
      }
      expect(all.totalNodes).toBe(3)
      expect(all.nodes.map(n => n.label)).toEqual(['Alpha', 'Beta', 'Needle'])
      expect(all.nodes[0]?.lineCount).toBe(5)
      expect(all.totalEdges).toBe(1)
      expect(all.edges[0]?.source).toBe(ids.a)

      const page = value(await runTool('list_node_labels', { startIndex: 1, limit: 1 })) as { nodes: Array<{ label: string }> }
      expect(page.nodes.map(n => n.label)).toEqual(['Beta'])
    })

    it('reports node info with headings and connections', async () => {
      const ids = await seed()
      svc.addEdge({ source: 'ghost', target: ids.a })
      svc.addEdge({ source: ids.a, target: 'ghost2' })

      const info = value(await runTool('node_info', { nodeId: ids.a })) as {
        label: string
        totalLines: number
        headings: Array<{ level: number; startLine: number; text: string }>
        connections: {
          incoming: Array<{ edgeId: string; sourceNodeId: string; sourceLabel: string }>
          outgoing: Array<{ edgeId: string; targetNodeId: string; targetLabel: string }>
          totalIncoming: number
          totalOutgoing: number
        }
      }
      expect(info.label).toBe('Alpha')
      expect(info.totalLines).toBe(5)
      expect(info.headings).toEqual([
        { level: 1, startLine: 1, text: 'Heading one' },
        { level: 2, startLine: 3, text: 'Sub' },
      ])
      expect(info.connections.incoming).toHaveLength(1)
      expect(info.connections.incoming[0]?.sourceLabel).toBe('Unknown')
      expect(info.connections.outgoing.map(e => e.targetLabel)).toEqual(['Beta', 'Unknown'])
      expect(info.connections.totalIncoming).toBe(1)
      expect(info.connections.totalOutgoing).toBe(2)

      const missing = value(await runTool('node_info', { nodeId: 'missing' })) as { error: string }
      expect(missing.error).toBe('Node not found')
    })

    it('reads single lines and ranges with bounds checks', async () => {
      const ids = await seed()

      const range = value(await runTool('read_line', { nodeId: ids.a, startLine: 2, endLine: 4 })) as {
        content: string
        startLine: number
        endLine: number
        lineCount: number
        totalLines: number
      }
      expect(range.content).toBe('alpha body\n## Sub\nneedle here')
      expect(range).toMatchObject({ startLine: 2, endLine: 4, lineCount: 3, totalLines: 5 })

      const single = value(await runTool('read_line', { nodeId: ids.a, startLine: 3 })) as { content: string }
      expect(single.content).toBe('## Sub')

      expect((value(await runTool('read_line', { nodeId: 'missing', startLine: 1 })) as { error: string }).error).toBe('Node not found')

      const beforeStart = value(await runTool('read_line', { nodeId: ids.a, startLine: 0 })) as { error: string; availableRange: string }
      expect(beforeStart.error).toBe('Start line out of bounds')
      expect(beforeStart.availableRange).toBe('1 - 5')

      const inverted = value(await runTool('read_line', { nodeId: ids.a, startLine: 3, endLine: 1 })) as { error: string }
      expect(inverted.error).toBe('End line before start line')

      const clamped = value(await runTool('read_line', { nodeId: ids.a, startLine: 5, endLine: 999 })) as { content: string; endLine: number }
      expect(clamped.content).toBe('x'.repeat(200))
      expect(clamped.endLine).toBe(5)
    })

    it('searches keywords globally and per node', async () => {
      const ids = await seed()

      const all = value(await runTool('search_keyword', { query: 'needle' })) as {
        nodeId: string | null
        totalMatches: number
        matches: Array<{ nodeId: string; lineNumber: number }>
        moreResults: boolean
      }
      expect(all.nodeId).toBeNull()
      expect(all.totalMatches).toBe(2)
      expect(all.matches.map(m => [m.nodeId, m.lineNumber])).toEqual([[ids.a, 4], [ids.b, 1]])
      expect(all.moreResults).toBe(false)

      const cased = value(await runTool('search_keyword', { query: 'ALPHA', caseSensitive: true })) as { totalMatches: number }
      expect(cased.totalMatches).toBe(0)

      const labelOnly = value(await runTool('search_keyword', { nodeId: ids.c, query: 'Needle' })) as {
        totalMatches: number
        matches: unknown[]
        moreResults: boolean
      }
      expect(labelOnly.totalMatches).toBe(0)
      expect(labelOnly.matches).toEqual([])
      expect(labelOnly.moreResults).toBe(false)

      expect((value(await runTool('search_keyword', { nodeId: 'missing', query: 'x' })) as { error: string }).error).toBe('Node not found')
    })

    it('supports regex search, limits, and previews', async () => {
      const ids = await seed()

      const regex = value(await runTool('search_keyword', { nodeId: ids.a, query: '^alpha', useRegex: true })) as { totalMatches: number }
      expect(regex.totalMatches).toBe(1)

      const caseSensitiveRegex = value(await runTool('search_keyword', { nodeId: ids.a, query: '^ALPHA', useRegex: true, caseSensitive: true })) as {
        totalMatches: number
      }
      expect(caseSensitiveRegex.totalMatches).toBe(0)

      expect((value(await runTool('search_keyword', { query: '([bad', useRegex: true })) as { error: string }).error).toBe('Invalid regex pattern')

      const limited = value(await runTool('search_keyword', { query: 'needle', limit: 1 })) as { totalMatches: number; moreResults: boolean }
      expect(limited.totalMatches).toBe(1)
      expect(limited.moreResults).toBe(true)

      const long = value(await runTool('search_keyword', { nodeId: ids.a, query: 'xxxxxxxxxx', caseSensitive: true })) as {
        matches: Array<{ lineNumber: number; line: string; preview: string }>
      }
      expect(long.matches[0]?.lineNumber).toBe(5)
      expect(long.matches[0]?.line).toBe('x'.repeat(200))
      expect(long.matches[0]?.preview).toBe(`${'x'.repeat(160)}...`)
    })
  })
})
