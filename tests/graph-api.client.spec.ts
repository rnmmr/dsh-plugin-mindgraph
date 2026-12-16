/**
 * Tests for the browser-side host API client: graph round-trips, node
 * shape conversion, revision calls, and the ask SSE frame parser.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { MindGraph } from '../src/types.ts'
import {
  askMindGraph,
  fetchGraph,
  listNodeRevisions,
  materializeConversation,
  saveGraph,
  saveNodeRevision,
  toServerNode,
  toUiNode,
  type AskEvent,
  type MindGraphNode,
} from '../src/client/graph-api.ts'

const sid = 'session-1' as SessionId

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Stub fetch with one JSON responder and return the recorded calls. */
function stubFetch(handler: (url: string, init: RequestInit | undefined) => Response | Promise<Response>) {
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => handler(String(input), init))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** A JSON HTTP response. */
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

/** An SSE response body from frame strings. */
function sse(frames: readonly string[]): Response {
  const encoder = new TextEncoder()
  const bytes = frames.map(frame => encoder.encode(frame))
  let index = 0
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      const chunk = bytes[index++]
      if (chunk === undefined) controller.close()
      else controller.enqueue(chunk)
    },
  })
  return new Response(stream, { status: 200 })
}

/** One server-shaped node with the required fields. */
type ServerNodeInput = Partial<Omit<MindGraphNode, 'data'>> & { data?: Partial<MindGraphNode['data']> }
function serverNode(over: ServerNodeInput = {}): MindGraphNode {
  const { data, ...rest } = over
  return {
    id: 'node-1',
    type: 'text',
    position: { x: 1, y: 2 },
    ...rest,
    data: { label: 'Title', lines: ['# Title', 'body'], type: 'text', ...data },
  } as MindGraphNode
}

describe('graph routes', () => {
  it('materializes the transcript for the encoded session id', async () => {
    const fetchMock = stubFetch(() => json({ nodes: [], edges: [], added: 2 }))
    await expect(materializeConversation(sid)).resolves.toEqual({ nodes: [], edges: [], added: 2 })
    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/materialize?sessionId=session-1', { method: 'POST' })
  })

  it('rejects a failed materialize', async () => {
    stubFetch(() => new Response('', { status: 500 }))
    await expect(materializeConversation(sid)).rejects.toThrow('Failed to materialize conversation: 500')
  })

  it('loads a graph and keeps the server lines', async () => {
    const graph: MindGraph = { nodes: [serverNode()], edges: [] }
    const fetchMock = stubFetch(() => json(graph))
    await expect(fetchGraph(sid)).resolves.toEqual(graph)
    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/graph?sessionId=session-1')
  })

  it('rejects a failed graph load', async () => {
    stubFetch(() => new Response('', { status: 404 }))
    await expect(fetchGraph(sid)).rejects.toThrow('Failed to load graph: 404')
  })

  it('posts the node and edge lists', async () => {
    const node = serverNode()
    const fetchMock = stubFetch(() => json({ nodes: [node], edges: [] }))
    await expect(saveGraph(sid, [node], [])).resolves.toEqual({ nodes: [node], edges: [] })
    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/graph?sessionId=session-1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodes: [node], edges: [] }),
    })
  })

  it('surfaces the host error text on a failed save', async () => {
    stubFetch(() => json({ error: 'too large' }, 413))
    await expect(saveGraph(sid, [], [])).rejects.toThrow('too large')
  })

  it('falls back to the status when the failure body is not JSON', async () => {
    stubFetch(() => new Response('nope', { status: 500 }))
    await expect(saveGraph(sid, [], [])).rejects.toThrow('Failed to save graph: 500')
  })
})

describe('node shape conversion', () => {
  it('reuses UI steps already carried by the node', () => {
    const steps = [{ kind: 'thought', text: 'x' }] as const
    const ui = toUiNode(serverNode({ data: { steps: steps as never } }))
    expect(ui.data.content).toBe('# Title\nbody')
    expect(ui.data.steps).toBe(steps)
  })

  it('recovers UI steps from the persisted AI report', () => {
    const ui = toUiNode(serverNode({
      type: 'ai-response',
      data: {
        type: 'ai-response',
        ai: {
          question: 'q',
          steps: [
            { label: 'thought', status: 'info' },
            { label: 'args', status: 'running', tool: 'read_line' },
            { label: 'ok', status: 'done', tool: 'read_line' },
            { label: 'bad', status: 'error', tool: 'read_line' },
          ],
        },
      },
    }))
    expect(ui.data.steps).toEqual([
      { kind: 'thought', text: 'thought' },
      { kind: 'tool_call', name: 'read_line', args: 'args' },
      { kind: 'tool_result', name: 'read_line', ok: true, summary: 'ok' },
      { kind: 'tool_result', name: 'read_line', ok: false, summary: 'bad' },
    ])
  })

  it('leaves steps absent when the node carries no AI report', () => {
    const ui = toUiNode(serverNode())
    expect(ui.data.steps).toBeUndefined()
  })

  it('splits UI content into server lines for a plain text node', () => {
    const node: MindGraphNode = {
      id: 'n',
      type: 'text',
      position: { x: 0, y: 0 },
      data: { label: 'L', lines: [], type: 'text', content: 'a\nb' },
    }
    const server = toServerNode(node)
    expect(server.data.lines).toEqual(['a', 'b'])
    expect(server.data.type).toBe('text')
    expect(server.data.ai).toBeUndefined()
  })

  it('folds the UI timeline into the AI report for an AI node', () => {
    const node: MindGraphNode = {
      id: 'n',
      type: 'text',
      position: { x: 0, y: 0 },
      data: {
        label: 'L', lines: [], type: 'text', ai: { question: 'why', steps: [] },
        steps: [
          { kind: 'thought', text: 'thinking' },
          { kind: 'tool_call', name: 'read_line', args: '{"path":"a"}' },
          { kind: 'tool_result', name: 'read_line', ok: false, summary: 'failed' },
        ],
      },
    }
    const server = toServerNode(node)
    expect(server.data.type).toBe('ai-response')
    expect(server.data.ai).toEqual({
      question: 'why',
      steps: [
        { label: 'thinking', status: 'info' },
        { label: '{"path":"a"}', tool: 'read_line', status: 'running' },
        { label: 'failed', tool: 'read_line', status: 'error' },
      ],
    })
  })

  it('creates an empty AI report when an AI node has none', () => {
    const node: MindGraphNode = {
      id: 'n',
      type: 'ai-response',
      position: { x: 0, y: 0 },
      data: { label: 'L', lines: [], type: 'ai-response', content: '' },
    }
    expect(toServerNode(node).data.ai).toEqual({ question: '', steps: [] })
  })

  it('keeps the server ai report when there are no UI steps', () => {
    const node: MindGraphNode = {
      id: 'n',
      type: 'ai-response',
      position: { x: 0, y: 0 },
      data: {
        label: 'L', lines: [], type: 'ai-response', content: '',
        ai: { question: 'why', steps: [{ label: 'a', status: 'info' }] },
      },
    }
    expect(toServerNode(node).data.ai).toEqual(node.data.ai)
  })

  it('fills missing timeline fields when folding UI steps', () => {
    const node: MindGraphNode = {
      id: 'n',
      type: 'text',
      position: { x: 0, y: 0 },
      data: {
        label: 'L', lines: [], type: 'ai-response', content: '',
        steps: [
          { kind: 'thought' },
          { kind: 'tool_call' },
          { kind: 'tool_result', ok: true },
        ],
      },
    }
    expect(toServerNode(node).data.ai).toEqual({
      question: '',
      steps: [
        { label: '', status: 'info' },
        { label: '', tool: '', status: 'running' },
        { label: '', tool: '', status: 'done' },
      ],
    })
  })
})

describe('revision routes', () => {
  it('posts lines and returns the captured revision', async () => {
    const fetchMock = stubFetch(() => json({ revision: 4 }))
    await expect(saveNodeRevision(sid, 'node-1', ['a'])).resolves.toBe(4)
    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/revision?sessionId=session-1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodeId: 'node-1', lines: ['a'] }),
    })
  })

  it('defaults a body without a revision to zero', async () => {
    stubFetch(() => json({}))
    await expect(saveNodeRevision(sid, 'node-1', [])).resolves.toBe(0)
  })

  it('rejects a failed revision save', async () => {
    stubFetch(() => new Response('', { status: 500 }))
    await expect(saveNodeRevision(sid, 'node-1', [])).rejects.toThrow('Failed to save revision: 500')
  })

  it('lists a node history', async () => {
    const history = { current: 2, versions: [{ revision: 2, lines: ['a'], at: 1 }] }
    const fetchMock = stubFetch(() => json(history))
    await expect(listNodeRevisions(sid, 'node-1')).resolves.toEqual(history)
    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/revision?sessionId=session-1&nodeId=node-1')
  })

  it('rejects a failed history read', async () => {
    stubFetch(() => new Response('', { status: 404 }))
    await expect(listNodeRevisions(sid, 'node-1')).rejects.toThrow('Failed to list revisions: 404')
  })
})

/** Collect every event an ask generator yields. */
async function collect(stream: AsyncGenerator<AskEvent>): Promise<AskEvent[]> {
  const events: AskEvent[] = []
  for await (const event of stream) events.push(event)
  return events
}

describe('ask stream', () => {
  it('posts the question, references, and prompt, and parses SSE frames across chunk boundaries', async () => {
    const fetchMock = stubFetch(() => sse([
      'data: {"kind":"node","nodeId":"a1"}\n\n',
      'data: {"kind":"thinking","text":"th',
      'ink"}\n\n',
      'ignored: preamble\ndata: {"kind":"tool-call","name":"read_line","index":0,"id":"c1"}\n\n',
      'data: {"kind":"tool-result","id":"c1","text":"body","isError":false}\n\n',
      'data: {"kind":"text","delta":"answer"}\n\n',
      'data: {"kind":"text-revoke","delta":"answer"}\n\n',
      'data: {"kind":"done","nodeId":"a1"}\n\n',
      'data: {"kind":"text","delta":"never"}\n\n',
    ]))
    const events = await collect(askMindGraph('session-1', 'why?', [{ nodeId: 'n1' }], ' prompt text '))

    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/ask?sessionId=session-1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'why?', references: [{ nodeId: 'n1' }], prompt: ' prompt text ' }),
    })
    expect(events.map(event => event.kind)).toEqual([
      'node', 'thinking', 'tool-call', 'tool-result', 'text', 'text-revoke', 'done',
    ])
  })

  it('omits the prompt when it is blank and forwards the abort signal', async () => {
    const fetchMock = stubFetch(() => sse(['data: {"kind":"done","nodeId":"a1"}\n\n']))
    const controller = new AbortController()
    await collect(askMindGraph('s', 'q', [], '   ', controller.signal))
    expect(fetchMock).toHaveBeenCalledWith('/mindgraph/ask?sessionId=s', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'q', references: [] }),
      signal: controller.signal,
    })
  })

  it('reports the host error text for a refused ask', async () => {
    stubFetch(() => json({ error: 'no model' }, 503))
    await expect(collect(askMindGraph('s', 'q'))).rejects.toThrow('no model')
  })

  it('falls back to the status for a refused ask without a JSON body', async () => {
    stubFetch(() => new Response('', { status: 503 }))
    await expect(collect(askMindGraph('s', 'q'))).rejects.toThrow('Failed to ask mindgraph: 503')
  })

  it('rejects a successful response without a body', async () => {
    stubFetch(() => new Response(null, { status: 200 }))
    await expect(collect(askMindGraph('s', 'q'))).rejects.toThrow('Failed to ask mindgraph: 200')
  })

  it('releases the body lock when the consumer stops early', async () => {
    let stream: ReadableStream<Uint8Array> | undefined
    stubFetch(() => {
      const encoder = new TextEncoder()
      stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode('data: {"kind":"thinking","text":"a"}\n\n'))
        },
      })
      return new Response(stream, { status: 200 })
    })
    const generator = askMindGraph('s', 'q')
    const first = await generator.next()
    expect(first.value).toEqual({ kind: 'thinking', text: 'a' })
    await generator.return(undefined)
    expect(stream?.locked).toBe(false)
  })

  it('stops at end of stream without a done event and skips frames without data', async () => {
    stubFetch(() => sse([]))
    expect(await collect(askMindGraph('s', 'q'))).toEqual([])
    stubFetch(() => sse([
      'event: ping\n\n',
      'data: {"kind":"thinking","text":"a"}\n\n',
    ]))
    const noticed = await collect(askMindGraph('s', 'q'))
    expect(noticed).toEqual([{ kind: 'thinking', text: 'a' }])
  })
})
