/**
 * Node-half composition test for dsh-plugin-mindgraph: the host
 * plugin must mount the per-session projection service, keep the graph tools
 * internal (not registered in the global ToolRuntime), and drive the tool
 * bodies through `runGraphTool` exactly as the canvas ask loop does
 * (PRD-mindgraph §5.1/§5.2).
 */
import { Context } from '@deepseek-ai/cordis'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import SessionStore, { type Session, SessionId, SessionSeq } from '@deepseek-ai/dsh-session'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import AgentRegistry from '@deepseek-ai/dsh-agent'
import SessionQueryEngine from '@deepseek-ai/dsh-session-query'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import Storage from '@deepseek-ai/dsh-storage'
import AgentDefaultModelConfig from '@deepseek-ai/dsh-agent-default-model'
import AgentLoop from '@deepseek-ai/dsh-agent-loop'
import { mountAgentLoopTestDependencies } from '@deepseek-ai/dsh-agent-loop-testkit'
import { createUserMessage, MessageId, ToolCallId } from '@deepseek-ai/dsh-llm'
import type { StreamChunk } from '@deepseek-ai/dsh-llm'
import * as MindGraphPlugin from '../src/index.ts'
import type { MindGraphProjection } from '../src/graph.ts'
import { askMindGraph, composeAskSystemPrompt, runGraphTool } from '../src/graph-ask.ts'
import { transcriptText, materializeConversation } from '../src/conversation.ts'
import { MemoryStorageBackend } from './helpers/memory-storage.ts'
import { MockAdapter } from '../../../core/agent-loop/tests/mock-adapter.ts'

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

async function mount(llmOverride?: () => AsyncGenerator<StreamChunk>): Promise<Context> {
  ctx = new Context()
  await ctx.plugin(SessionStore).await()
  await ctx.plugin(TestSessionQueryEngine).await()
  await ctx.plugin(SystemPrompt).await()
  await ctx.plugin(ToolRuntime).await()
  await ctx.plugin(Storage).await()
  // In-memory json backend: the canvas documents live here (per-session
  // storage records), so tests exercise persistence without disk.
  ctx.storage.backend.register('json', new MemoryStorageBackend())
  // The plugin's inject list requires `llm`; node tests pass a stub (or a
  // scripted stream for ask-loop tests) to satisfy the composition seam —
  // no test here drives a real model call.
  ctx.provide('llm', llmOverride
    ? { stream: (): AsyncGenerator<StreamChunk> => llmOverride() } as never
    : { stream: async function* () {} } as never)
  // The inject list also requires `agents` (the ask route creates one);
  // non-ask tests never reach it, so a stub satisfies the seam.
  ctx.provide('agents', {
    create: () => {
      throw new Error('agents stub: ask route not exercised in this mount')
    },
  } as never)
  await ctx.plugin(MindGraphPlugin).await()
  return ctx
}

/** Mount with the REAL agent registry: the blank-session engaged marker
    (`turn/start` + `turn/end` fake turn) reads `ctx.agents.turnBoundaryOf`,
    so the marker's behavior needs the boundary projection, not a stub.
    AgentRegistry itself provides `agents`, which also satisfies the
    plugin's inject seam. */
async function mountForEngaged(): Promise<Context> {
  ctx = new Context()
  await ctx.plugin(SessionStore).await()
  await ctx.plugin(TestSessionQueryEngine).await()
  await ctx.plugin(SystemPrompt).await()
  await ctx.plugin(ToolRuntime).await()
  await ctx.plugin(Storage).await()
  ctx.storage.backend.register('json', new MemoryStorageBackend())
  await ctx.plugin(SessionProjectionRegistry).await()
  await ctx.plugin(AgentRegistry).await()
  ctx.provide('llm', { stream: async function* () {} } as never)
  await ctx.plugin(MindGraphPlugin).await()
  return ctx
}

/** Mount with the FULL agent loop stack: the ask loop drives a first-class
      dsh agent (`ctx.agents.create`), so its tests need AgentLoop + the
      tool executor + the session-projection registry, with a mock LLM
      adapter serving the scripted responses. */
async function mountForAsk(
  responses: Array<StreamChunk[] | ((options: unknown) => StreamChunk[])>,
): Promise<Context> {
  ctx = new Context()
  await mountAgentLoopTestDependencies(ctx, { tools: { mode: 'native' } })
  await ctx.plugin(AgentLoop, { agents: [] })
  await ctx.plugin(AgentDefaultModelConfig, { provider: 'mock', model: 'mock' })
  ctx.llm.registerAdapter(['mock'], new MockAdapter(responses))
  await ctx.plugin(TestSessionQueryEngine)
  await ctx.plugin(Storage)
  ctx.storage.backend.register('json', new MemoryStorageBackend())
  await ctx.plugin(MindGraphPlugin)
  return ctx
}

/** Create one live session owned by the current test fiber. */
function liveSession(): Session {
  sessionSeq += 1
  return ctx!.sessions.create(SessionId(`plugin-session-${sessionSeq}`))
}

/** The projection for a live session, as a tool call would bind it. */

describe('dsh-plugin-mindgraph node plugin', () => {
  describe('ask system prompt composition', () => {
    it('returns the default prompt unchanged for an empty custom prompt', () => {
      expect(composeAskSystemPrompt('')).toContain('list_node_labels')
      expect(composeAskSystemPrompt('   ')).not.toContain('\n\n')
    })

    it('appends a non-empty custom prompt after the default', () => {
      const composed = composeAskSystemPrompt('回答时先给出结论。')
      expect(composed).toContain('list_node_labels')
      expect(composed.endsWith('\n\n回答时先给出结论。')).toBe(true)
    })

    it('trims the custom prompt before appending', () => {
      expect(composeAskSystemPrompt('  结尾。  ')).toMatch(/\n\n结尾。$/)
    })
  })
  it('extracts real user prompts but skips context injections', () => {
    // A real user prompt (kind user, no form) is transcript material.
    const real = transcriptText({
      type: 'user/message', seq: SessionSeq(1), time: 1,
      data: createUserMessage({
        content: [{ type: 'text', text: 'hello canvas' }], source: { kind: 'user' },
      }),
    } as never)
    expect(real).toEqual({ seq: 1, role: 'user', text: 'hello canvas' })

    // An injected context message (file notice / skill / cron) must NOT
    // become a canvas node — producers declare it via source.form.
    const injected = transcriptText({
      type: 'user/message', seq: SessionSeq(2), time: 2,
      data: createUserMessage({
        content: [{ type: 'text', text: 'file changed: src/a.ts' }],
        source: { kind: 'user', form: 'notice', summary: 'file changed' } as never,
      }),
    } as never)
    expect(injected).toBeNull()

    // A non-user producer kind is context too.
    const agentRelay = transcriptText({
      type: 'user/message', seq: SessionSeq(3), time: 3,
      data: { role: 'user', content: [{ type: 'text', text: 'relayed text' }], source: { kind: 'model', provider: 'mock', model: 'mock' } } as never,
    } as never)
    expect(agentRelay).toBeNull()

    // Assistant text blocks are transcript material.
    const assistant = transcriptText({
      type: 'assistant/message', seq: SessionSeq(4), time: 4,
      data: {
        turn: 1, step: 1,
        message: { id: MessageId('assistant-4'), role: 'assistant', source: { kind: 'model', provider: 'mock', model: 'mock' }, content: [{ type: 'text', text: 'the answer' }] },
        stream: [],
      },
      surfaceOp: 'append',
    })
    expect(assistant).toEqual({
      seq: 4,
      turn: 1,
      role: 'assistant',
      text: 'the answer',
      parts: [{ kind: 'text', text: 'the answer' }],
    })

    // Assistant reasoning blocks fold into the node's thinking timeline.
    const withThinking = transcriptText({
      type: 'assistant/message', seq: SessionSeq(5), time: 5,
      data: {
        turn: 1, step: 1,
        message: {
          id: MessageId('assistant-5'),
          role: 'assistant',
          source: { kind: 'model', provider: 'mock', model: 'mock' },
          content: [
            { type: 'reasoning', text: '先想想。' },
            { type: 'text', text: 'final answer' },
            { type: 'reasoning', text: '   \n  ' },
          ],
        },
        stream: [],
      },
      surfaceOp: 'append',
    })
    expect(withThinking).toEqual({
      seq: 5,
      turn: 1,
      role: 'assistant',
      text: 'final answer',
      thinking: ['先想想。'],
      parts: [
        { kind: 'reasoning', text: '先想想。' },
        { kind: 'text', text: 'final answer' },
      ],
    })

    // Assistant tool invocations surface as tools (paired by id with their
    // tool/result outcome in materializeConversation).
    const withTools = transcriptText({
      type: 'assistant/message', seq: SessionSeq(6), time: 6,
      data: {
        turn: 1, step: 2,
        message: {
          id: MessageId('assistant-6'),
          role: 'assistant',
          source: { kind: 'model', provider: 'mock', model: 'mock' },
          content: [
            { type: 'reasoning', text: '查一下。' },
            { type: 'tool-call', id: ToolCallId('call-1'), name: 'read', arguments: '{"file_path":"a.ts"}' },
            { type: 'tool-call', id: ToolCallId('call-2'), name: 'pwsh', arguments: '{"command":"ls"}' },
            { type: 'text', text: 'done' },
          ],
        },
        stream: [],
      },
      surfaceOp: 'append',
    })
    expect(withTools).toEqual({
      seq: 6,
      turn: 1,
      role: 'assistant',
      text: 'done',
      thinking: ['查一下。'],
      tools: [
        { id: 'call-1', name: 'read', arguments: '{"file_path":"a.ts"}' },
        { id: 'call-2', name: 'pwsh', arguments: '{"command":"ls"}' },
      ],
      parts: [
        { kind: 'reasoning', text: '查一下。' },
        { kind: 'tool', call: { id: 'call-1', name: 'read', arguments: '{"file_path":"a.ts"}' } },
        { kind: 'tool', call: { id: 'call-2', name: 'pwsh', arguments: '{"command":"ls"}' } },
        { kind: 'text', text: 'done' },
      ],
    })

    // A message that is only tool calls (no text, no reasoning) still counts.
    const toolOnly = transcriptText({
      type: 'assistant/message', seq: SessionSeq(7), time: 7,
      data: {
        turn: 1, step: 3,
        message: {
          id: MessageId('assistant-7'),
          role: 'assistant',
          source: { kind: 'model', provider: 'mock', model: 'mock' },
          content: [{ type: 'tool-call', id: ToolCallId('call-3'), name: 'node_info', arguments: '{"nodeId":"x"}' }],
        },
        stream: [],
      },
      surfaceOp: 'append',
    })
    expect(toolOnly).toEqual({
      seq: 7,
      turn: 1,
      role: 'assistant',
      text: '',
      tools: [{ id: 'call-3', name: 'node_info', arguments: '{"nodeId":"x"}' }],
      parts: [{ kind: 'tool', call: { id: 'call-3', name: 'node_info', arguments: '{"nodeId":"x"}' } }],
    })
  })

  it('materializes an ordered flow with the question header and line ranges', async () => {
    const c = await mount()
    const session = liveSession()
    session.append('user/message', createUserMessage({
      content: [{ type: 'text', text: 'Q' }], source: { kind: 'user' },
    }), { surfaceOp: 'append' })
    session.append('assistant/message', {
      turn: 1,
      step: 1,
      message: {
        id: MessageId('assistant-1'),
        role: 'assistant',
        source: { kind: 'model', provider: 'mock', model: 'mock' },
        content: [
          { type: 'reasoning', text: 'R' },
          { type: 'text', text: 'A' },
          { type: 'tool-call', id: ToolCallId('call-1'), name: 'read', arguments: '{"path":"a"}' },
          { type: 'text', text: 'B' },
        ],
      },
      stream: [],
    }, { surfaceOp: 'append' })
    session.append('tool/result', {
      turn: 1,
      step: 1,
      message: {
        id: MessageId('result-1'),
        role: 'tool',
        toolCallId: ToolCallId('call-1'),
        source: { kind: 'tool', callId: ToolCallId('call-1') },
        content: [{ type: 'text', text: 'boom' }],
        isError: true,
      },
    }, { surfaceOp: 'append' })
    const chain = await materializeConversation(c, session.id)
    expect(chain).not.toBeNull()
    const node = chain?.nodes[0]
    expect(node?.data.question).toBe('Q')
    expect(node?.data.lines).toEqual(['> Q', '', 'A', '', 'B'])
    expect(node?.data.flow).toEqual([
      { kind: 'reasoning', text: 'R' },
      { kind: 'text', from: 3, to: 3 },
      { kind: 'tool', name: 'read', label: '{"path":"a"}', status: 'running' },
      { kind: 'tool', name: 'read', label: 'boom', status: 'error' },
      { kind: 'text', from: 5, to: 5 },
    ])
  })

  it('mounts the mindgraph service', async () => {
    const c = await mount()
    expect(c.mindgraph).toBeDefined()
    const projection = c.mindgraph.session(liveSession().id)
    expect(await projection.graph()).toEqual({ nodes: [], edges: [] })
  })

  it('keeps the graph tools unregistered until installed per session', async () => {
    const c = await mount()
    // Interned: not registered on the global registry — must not leak.
    for (const name of ['list_node_labels', 'node_info', 'read_line', 'search_keyword', 'put_node']) {
      expect(c.tools.get(name), `tool ${name} should NOT be registered globally`).toBeUndefined()
    }
  })

  it('runs the graph tool bodies internally via runGraphTool', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    await svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'Alpha', lines: ['# Heading', 'needle here'], type: 'text' },
    })
    const list = await runGraphTool(await svc.graph(), 'list_node_labels', {})
    expect((list as { totalNodes: number }).totalNodes).toBe(1)
    const hit = await runGraphTool(await svc.graph(), 'search_keyword', { query: 'needle' })
    expect((hit as { totalMatches: number }).totalMatches).toBe(1)
  })

  it('round-trips node and edge mutations through the session projection', async () => {
    const c = await mount()
    const session = liveSession()
    const svc = c.mindgraph.session(session.id)

    const node = await svc.addNode({
      type: 'text',
      position: { x: 10, y: 20 },
      data: { label: 'Title', lines: ['a', 'b'], type: 'text' },
    })
    let doc = await svc.graph()
    expect(doc.nodes).toHaveLength(1)
    expect(doc.nodes[0]?.data.label).toBe('Title')

    await svc.addEdge({ source: node.id, target: node.id })
    doc = await svc.graph()
    expect(doc.edges).toHaveLength(1)

    await svc.updateNode(node.id, { label: 'Renamed', lines: ['c'], type: 'text' })
    doc = await svc.graph()
    expect(doc.nodes[0]?.data.lines).toEqual(['c'])

    await svc.removeNode(node.id)
    doc = await svc.graph()
    expect(doc.nodes).toHaveLength(0)
    expect(doc.edges).toHaveLength(0)
  })

  it('keeps each session canvas independent', async () => {
    const c = await mount()
    const one = liveSession()
    const two = liveSession()
    await c.mindgraph.session(one.id).addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'only-one', lines: ['x'], type: 'text' },
    })
    const doc = await c.mindgraph.session(two.id).graph()
    expect(doc.nodes).toHaveLength(0)
  })

  it('persists the canvas document across projections', async () => {
    const c = await mount()
    const session = liveSession()
    const svc = c.mindgraph.session(session.id)
    await svc.addNode({
      type: 'text',
      position: { x: 1, y: 2 },
      data: { label: 'Persist', lines: ['x'], type: 'text' },
    })

    // A fresh projection over the same session reads the storage document.
    const replayed = await c.mindgraph.session(session.id).graph()
    expect(replayed.nodes).toHaveLength(1)
    expect(replayed.nodes[0]?.data.label).toBe('Persist')
  })

  it('permits canvas writes for any session id (no live-session gate)', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(SessionId('ghost'))
    const node = await svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'ghost-canvas', lines: ['x'], type: 'text' },
    })
    expect(node.id).toBeTruthy()
  })

  describe('blank-session engaged marker', () => {
    /** Turn boundary events currently committed to the session, in order. */
    function turnEvents(session: Session): string[] {
      const events = session.snapshotEvents().filter(event =>
        event.type === 'turn/start' || event.type === 'turn/end')
      return events.map(event => event.type)
    }

    it('records a balanced fake turn when the canvas gains content', async () => {
      await mountForEngaged()
      const session = liveSession()
      expect(ctx!.agents.turnBoundaryOf(session).lastTurn).toBe(0)

      await ctx!.mindgraph.session(session.id).addNode({
        type: 'text',
        position: { x: 0, y: 0 },
        data: { label: 'First', lines: ['# 内容'], type: 'text' },
      })

      // The Host blank bit flips on the first turn/start; the pair stays
      // balanced so the next live turn continues cleanly at turn 2.
      expect(turnEvents(session)).toEqual(['turn/start', 'turn/end'])
      expect(ctx!.agents.turnBoundaryOf(session).lastTurn).toBe(1)
      expect(ctx!.agents.turnBoundaryOf(session).openTurnStartSeq).toBeNull()
    })

    it('does not mark an empty canvas (blank stays reusable)', async () => {
      await mountForEngaged()
      const session = liveSession()
      const projection = ctx!.mindgraph.session(session.id)
      // An empty render shell the ask loop pre-creates — no lines — is not
      // "touched" content.
      await projection.addNode({
        id: 'ai-shell',
        type: 'ai-response',
        position: { x: 0, y: 0 },
        data: { label: '', lines: [], type: 'ai-response', ai: { question: '', steps: [] } },
      })
      expect(turnEvents(session)).toEqual([])
      expect(ctx!.agents.turnBoundaryOf(session).lastTurn).toBe(0)
    })

    it('does not double-mark a session that already started a turn', async () => {
      await mountForEngaged()
      const session = liveSession()
      // A previously started session (e.g. one real user message) must not
      // receive the marker: the boundary guard skips it.
      session.append('turn/start', { turn: 1 })
      session.append('turn/end', { turn: 1, reason: { kind: 'completed' } })

      await ctx!.mindgraph.session(session.id).addNode({
        type: 'text',
        position: { x: 0, y: 0 },
        data: { label: 'Later', lines: ['x'], type: 'text' },
      })

      expect(turnEvents(session)).toEqual(['turn/start', 'turn/end'])
      expect(ctx!.agents.turnBoundaryOf(session).lastTurn).toBe(1)
    })

    it('skips offline sessions (no live session -> no marker)', async () => {
      await mountForEngaged()
      const svc = ctx!.mindgraph.session(SessionId('ghost-engaged'))
      await svc.addNode({
        type: 'text',
        position: { x: 0, y: 0 },
        data: { label: 'Ghost', lines: ['x'], type: 'text' },
      })
      // No live session exists for the id; the canvas still persists, and
      // nothing threw.
      expect((await svc.graph()).nodes).toHaveLength(1)
    })
  })

  it('reads an empty canvas for unknown sessions (no cold-read rejection)', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(SessionId('ghost'))
    await expect(svc.graph()).resolves.toEqual({ nodes: [], edges: [] })
  })

  it('searches node content by keyword', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    await svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'Notes', lines: ['# Meeting notes', 'the needle in the haystack', 'irrelevant'], type: 'text' },
    })

    const hits = await svc.search('needle')
    expect(hits).toHaveLength(1)
    expect(hits[0]?.label).toBe('Meeting notes')

    const labelHit = await svc.search('notes')
    expect(labelHit).toHaveLength(1)
    expect(labelHit[0]?.label).toBe('Meeting notes')

    expect(await svc.search('zzz-nothing')).toEqual([])
  })

  it('describes the graph for the system prompt', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    expect(await svc.describe()).toBe('(empty graph)')
    const node = await svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'A', lines: ['1', '2'], type: 'text' },
    })
    expect(await svc.describe()).toBe(`- [${node.id}] 未命名 (text, 2 lines)`)
  })

  it('handles unknown node updates, ghost edges, and edge replacement', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    expect(await svc.updateNode('missing', { label: 'x', lines: [], type: 'text' })).toBeUndefined()

    const target = await svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'T', lines: ['t'], type: 'text' },
    })
    const source = await svc.addNode({
      type: 'text',
      position: { x: 10, y: 0 },
      data: { label: 'S', lines: ['s'], type: 'text' },
    })

    await svc.addEdge({ id: 'e1', source: source.id, target: target.id, label: 'links' })
    await svc.addEdge({ id: 'e1', source: target.id, target: source.id })
    const edges = (await svc.graph()).edges
    expect(edges).toHaveLength(1)
    expect(edges[0]?.source).toBe(target.id)
    expect(edges[0]?.label).toBeUndefined()
  })

  it('drops edges when removing the target node', async () => {
    const c = await mount()
    const svc = c.mindgraph.session(liveSession().id)
    const a = await svc.addNode({
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'A', lines: ['a'], type: 'text' },
    })
    const b = await svc.addNode({
      type: 'text',
      position: { x: 10, y: 0 },
      data: { label: 'B', lines: ['b'], type: 'text' },
    })
    await svc.addEdge({ source: a.id, target: b.id })
    await svc.removeNode(b.id)
    expect((await svc.graph()).edges).toHaveLength(0)
  })

  describe('graph tools', () => {
    let session: Session
    let svc: MindGraphProjection

    beforeEach(async () => {
      await mount()
      session = liveSession()
      svc = ctx!.mindgraph.session(session.id)
    })

    /** Drive one tool body directly (the ask loop calls runGraphTool with a folded graph). */
    async function runTool(name: string, args: unknown): Promise<unknown> {
      return runGraphTool(await svc.graph(), name, args as Record<string, unknown>)
    }

    /** Seed three nodes (headings, long line, label-only match) and one edge. */
    async function seed(): Promise<{ a: string; b: string; c: string }> {
      const a = await svc.addNode({
        type: 'text',
        position: { x: 0, y: 0 },
        data: { label: 'Alpha', lines: ['# Heading one', 'alpha body', '## Sub', 'needle here', 'x'.repeat(200)], type: 'text' },
      })
      const b = await svc.addNode({
        type: 'text',
        position: { x: 10, y: 0 },
        data: { label: 'Beta', lines: ['beta needle', 'plain'], type: 'text' },
      })
      const c = await svc.addNode({
        type: 'text',
        position: { x: 20, y: 0 },
        data: { label: 'Needle', lines: ['nothing'], type: 'text' },
      })
      await svc.addEdge({ source: a.id, target: b.id, label: 'to' })
      return { a: a.id, b: b.id, c: c.id }
    }

    it('lists node labels with pagination and global edges', async () => {
      const ids = await seed()
      const all = await runTool('list_node_labels', {}) as {
        nodes: Array<{ id: string; label: string; lineCount: number }>
        totalNodes: number
        edges: Array<{ id: string; source: string; target: string }>
        totalEdges: number
      }
      expect(all.totalNodes).toBe(3)
      expect(all.nodes.map(n => n.label)).toEqual(['Heading one', '未命名', '未命名'])
      expect(all.nodes[0]?.lineCount).toBe(5)
      expect(all.totalEdges).toBe(1)
      expect(all.edges[0]?.source).toBe(ids.a)

      const page = await runTool('list_node_labels', { startIndex: 1, limit: 1 }) as { nodes: Array<{ label: string }> }
      expect(page.nodes.map(n => n.label)).toEqual(['未命名'])
    })

    it('reports node info with headings and connections', async () => {
      const ids = await seed()
      await svc.addEdge({ source: 'ghost', target: ids.a })
      await svc.addEdge({ source: ids.a, target: 'ghost2' })

      const info = await runTool('node_info', { nodeId: ids.a }) as {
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
      expect(info.label).toBe('Heading one')
      expect(info.totalLines).toBe(5)
      expect(info.headings).toEqual([
        { level: 1, startLine: 1, text: 'Heading one' },
        { level: 2, startLine: 3, text: 'Sub' },
      ])
      expect(info.connections.incoming).toHaveLength(1)
      expect(info.connections.incoming[0]?.sourceLabel).toBe('未命名')
      expect(info.connections.outgoing.map(e => e.targetLabel)).toEqual(['未命名', '未命名'])
      expect(info.connections.totalIncoming).toBe(1)
      expect(info.connections.totalOutgoing).toBe(2)

      const missing = await runTool('node_info', { nodeId: 'missing' }) as { error: string }
      expect(missing.error).toBe('Node not found')
    })

    it('reads single lines and ranges with bounds checks', async () => {
      const ids = await seed()

      const range = await runTool('read_line', { nodeId: ids.a, startLine: 2, endLine: 4 }) as {
        content: string
        startLine: number
        endLine: number
        lineCount: number
        totalLines: number
      }
      expect(range.content).toBe('alpha body\n## Sub\nneedle here')
      expect(range).toMatchObject({ startLine: 2, endLine: 4, lineCount: 3, totalLines: 5 })

      const single = await runTool('read_line', { nodeId: ids.a, startLine: 3 }) as { content: string }
      expect(single.content).toBe('## Sub')

      const missingLine = await runTool('read_line', { nodeId: 'missing', startLine: 1 }) as { error: string }
      expect(missingLine.error).toBe('Node not found')

      const beforeStart = await runTool('read_line', { nodeId: ids.a, startLine: 0 }) as { error: string; availableRange: string }
      expect(beforeStart.error).toBe('Start line out of bounds')
      expect(beforeStart.availableRange).toBe('1 - 5')

      const inverted = await runTool('read_line', { nodeId: ids.a, startLine: 3, endLine: 1 }) as { error: string }
      expect(inverted.error).toBe('End line before start line')

      const clamped = await runTool('read_line', { nodeId: ids.a, startLine: 5, endLine: 999 }) as { content: string; endLine: number }
      expect(clamped.content).toBe('x'.repeat(200))
      expect(clamped.endLine).toBe(5)
    })

    it('searches keywords globally and per node', async () => {
      const ids = await seed()

      const all = await runTool('search_keyword', { query: 'needle' }) as {
        nodeId: string | null
        totalMatches: number
        matches: Array<{ nodeId: string; lineNumber: number }>
        moreResults: boolean
      }
      expect(all.nodeId).toBeNull()
      expect(all.totalMatches).toBe(2)
      expect(all.matches.map(m => [m.nodeId, m.lineNumber])).toEqual([[ids.a, 4], [ids.b, 1]])
      expect(all.moreResults).toBe(false)

      const cased = await runTool('search_keyword', { query: 'ALPHA', caseSensitive: true }) as { totalMatches: number }
      expect(cased.totalMatches).toBe(0)

      const labelOnly = await runTool('search_keyword', { nodeId: ids.c, query: 'Needle' }) as {
        totalMatches: number
        matches: unknown[]
        moreResults: boolean
      }
      expect(labelOnly.totalMatches).toBe(0)
      expect(labelOnly.matches).toEqual([])
      expect(labelOnly.moreResults).toBe(false)

      const missingSearch = await runTool('search_keyword', { nodeId: 'missing', query: 'x' }) as { error: string }
      expect(missingSearch.error).toBe('Node not found')
    })

    it('supports regex search, limits, and previews', async () => {
      const ids = await seed()

      const regex = await runTool('search_keyword', { nodeId: ids.a, query: '^alpha', useRegex: true }) as { totalMatches: number }
      expect(regex.totalMatches).toBe(1)

      const caseSensitiveRegex = await runTool('search_keyword', { nodeId: ids.a, query: '^ALPHA', useRegex: true, caseSensitive: true }) as {
        totalMatches: number
      }
      expect(caseSensitiveRegex.totalMatches).toBe(0)

      const badRegex = await runTool('search_keyword', { query: '([bad', useRegex: true }) as { error: string }
      expect(badRegex.error).toBe('Invalid regex pattern')

      const limited = await runTool('search_keyword', { query: 'needle', limit: 1 }) as { totalMatches: number; moreResults: boolean }
      expect(limited.totalMatches).toBe(1)
      expect(limited.moreResults).toBe(true)

      const long = await runTool('search_keyword', { nodeId: ids.a, query: 'xxxxxxxxxx', caseSensitive: true }) as {
        matches: Array<{ lineNumber: number; line: string; preview: string }>
      }
      expect(long.matches[0]?.lineNumber).toBe(5)
      expect(long.matches[0]?.line).toBe('x'.repeat(200))
      expect(long.matches[0]?.preview).toBe(`${'x'.repeat(160)}...`)
    })
  })

  describe('ask loop', () => {
    /** One assistant round carrying reasoning deltas and a final text answer. */
    function reasoningRound(reasoning: string[], answer: string): StreamChunk[] {
      return [
        ...reasoning.map<StreamChunk>(text => ({ type: 'reasoning-delta', index: 0, text })),
        { type: 'block-end', index: 0, block: { type: 'reasoning', text: reasoning.join('') } },
        { type: 'text-delta', index: 1, text: answer },
        { type: 'block-end', index: 1, block: { type: 'text', text: answer } },
        { type: 'finish', reason: { kind: 'stop' } },
      ]
    }

    /** Mount with a scripted llm stream playing `chunks` per request. */
    async function mountWithLlm(
      chunks: readonly StreamChunk[] | ((round: number) => readonly StreamChunk[]),
    ): Promise<Context> {
      const script = typeof chunks === 'function'
        ? [1, 2, 3, 4, 5].map(round => chunks(round))
        : [chunks]
      return mountForAsk(script as Array<StreamChunk[]>)
    }

    it('records one aggregated thought step on a reasoning-only answer', async () => {
      const c = await mountWithLlm(reasoningRound(['先看画布。', '再想想。'], '画布上还没有内容。'))
      const session = liveSession()

      const events: string[] = []
      for await (const event of askMindGraph(c, session.id, '画布上有啥？')) {
        events.push(event.kind)
        if (event.kind === 'error') throw new Error(event.message)
      }

      // Live progress streams reasoning deltas as thinking; the answer
      // round's text arrives as one final `text` event (not thinking).
      expect(events.filter(kind => kind === 'thinking')).toHaveLength(2)
      expect(events.filter(kind => kind === 'text')).toHaveLength(1)
      expect(events.at(-1)).toBe('done')

      const node = (await c.mindgraph.session(session.id).graph()).nodes[0]
      expect(node?.type).toBe('ai-response')
      expect(node?.data.lines).toEqual(['画布上还没有内容。'])
      // The materialized timeline carries the thought (no tool) as one entry.
      expect(node?.data.ai?.steps).toEqual([
        { label: '先看画布。再想想。', status: 'info' },
      ])
    })

    it('keeps thought/narration steps alongside tool call steps', async () => {
      const firstRound: StreamChunk[] = [
        { type: 'reasoning-delta', index: 0, text: '先搜一下关键词。' },
        { type: 'block-end', index: 0, block: { type: 'reasoning', text: '先搜一下关键词。' } },
        { type: 'text-delta', index: 1, text: '让我先看看画布上有什么。' },
        { type: 'block-end', index: 1, block: { type: 'text', text: '让我先看看画布上有什么。' } },
        { type: 'tool-call-delta', index: 2, id: 'c1' as never, argumentsDelta: '{"query":"needle"}' },
        { type: 'block-end', index: 2, block: { type: 'tool-call', id: 'c1' as never, name: 'search_keyword', arguments: '{"query":"needle"}' } },
        { type: 'finish', reason: { kind: 'tool-calls' } },
      ]
      const secondRound: StreamChunk[] = [
        { type: 'text-delta', index: 0, text: '# 找到 1 处' },
        { type: 'block-end', index: 0, block: { type: 'text', text: '# 找到 1 处' } },
        { type: 'finish', reason: { kind: 'stop' } },
      ]
      const c = await mountWithLlm(round => (round === 1 ? firstRound : secondRound))
      const graph = c.mindgraph.session(liveSession().id)
      await graph.addNode({
        type: 'text',
        position: { x: 0, y: 0 },
        data: { label: 'Note', lines: ['# Note', 'the needle'], type: 'text' },
      })
      const session = liveSession()

      const events: string[] = []
      for await (const event of askMindGraph(c, session.id, '搜 needle')) {
        events.push(event.kind)
        if (event.kind === 'error') throw new Error(event.message)
      }

      // The native agent streams narration as plain answer text (no
      // revocation — that was the hand-rolled loop's own protocol): one
      // `text` for the pre-call narration, one `tool-call`, then the final
      // answer round's `text`.
      const toolCallAt = events.indexOf('tool-call')
      expect(toolCallAt).toBeGreaterThanOrEqual(0)
      // DSH's agent loop never revokes streamed text.
      expect(events.indexOf('text-revoke')).toBe(-1)
      expect(events.filter(kind => kind === 'text')).toHaveLength(2)

      const nodes = (await c.mindgraph.session(session.id).graph()).nodes
      const answer = nodes.find(n => n.type === 'ai-response')
      // Narration folds into the timeline; only the tool call line remains
      // (no success "done" entry); the answer body is the final round text.
      expect(answer?.data.lines).toEqual(['# 找到 1 处'])
      expect(answer?.data.ai?.steps).toEqual([
        { label: '先搜一下关键词。', status: 'info' },
        { label: '让我先看看画布上有什么。', status: 'info' },
        // The running step's label is the call's first argument line, not the
        // tool name: the canvas renders it as the row summary.
        { label: '{"query":"needle"}', tool: 'search_keyword', status: 'running' },
      ])
    })

    it('records a failure as an error step line', async () => {
      const firstRound: StreamChunk[] = [
        { type: 'tool-call-delta', index: 0, id: 'c1' as never, argumentsDelta: '{"nodeId":"ghost"}' },
        { type: 'block-end', index: 0, block: { type: 'tool-call', id: 'c1' as never, name: 'node_info', arguments: '{"nodeId":"ghost"}' } },
        { type: 'finish', reason: { kind: 'tool-calls' } },
      ]
      const secondRound: StreamChunk[] = [
        { type: 'text-delta', index: 0, text: '没找到该节点。' },
        { type: 'block-end', index: 0, block: { type: 'text', text: '没找到该节点。' } },
        { type: 'finish', reason: { kind: 'stop' } },
      ]
      const c = await mountWithLlm(round => (round === 1 ? firstRound : secondRound))
      const session = liveSession()

      for await (const event of askMindGraph(c, session.id, '查 ghost')) {
        if (event.kind === 'error') throw new Error(event.message)
      }

      const nodes = (await c.mindgraph.session(session.id).graph()).nodes
      const answer = nodes.find(n => n.type === 'ai-response')
      expect(answer?.data.ai?.steps).toEqual([
        { label: '{"nodeId":"ghost"}', tool: 'node_info', status: 'running' },
        { label: 'Node not found', tool: 'node_info', status: 'error' },
      ])
      expect(answer?.data.lines).toEqual(['没找到该节点。'])
    })

    it('drops blank reasoning so an empty thought never reaches the node', async () => {
      const c = await mountWithLlm(reasoningRound(['   \n  '], '# 答案'))
      const session = liveSession()

      for await (const event of askMindGraph(c, session.id, 'q')) {
        if (event.kind === 'error') throw new Error(event.message)
      }

      const node = (await c.mindgraph.session(session.id).graph()).nodes[0]
      expect(node?.data.ai?.steps).toEqual([])
      expect(node?.data.lines).toEqual(['# 答案'])
    })
  })
});
