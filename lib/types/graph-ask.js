/**
 * MindGraph graph-reading tool bodies and the ask loop that runs them.
 *
 * The tools are internal machinery: the canvas ask (`askMindGraph`) runs a
 * first-class dsh agent (session id `canvas-ask-<ts>`) whose scoped context
 * registers the graph tools, and reports progress back through an event
 * stream (the `/mindgraph/ask` SSE route). The tools are never registered
 * globally — an external session agent that wants them can call
 * `installMindGraphTools` on its own scoped context.
 */
import { createUserMessage } from '@deepseek-ai/dsh-llm';
import { SessionId } from '@deepseek-ai/dsh-session';
import { headingOf } from "./graph.js";
import { installMindGraphTools } from "./tools.js";
/**
 * Run one of the four mindgraph tools against a folded graph snapshot.
 * @param graph - folded graph document.
 * @param name - tool name.
 * @param args - model-provided arguments.
 * @returns the canonical tool result (plain JSON value).
 */
export async function runGraphTool(graph, name, args) {
    const nodes = graph.nodes;
    const edges = graph.edges;
    switch (name) {
        case 'list_node_labels': {
            const startIndex = typeof args.startIndex === 'number' ? args.startIndex : 0;
            const limit = typeof args.limit === 'number' ? args.limit : 10;
            const nodeList = nodes.slice(startIndex, startIndex + limit).map(n => ({
                id: n.id,
                label: headingOf(n.data.lines),
                lineCount: n.data.lines.length,
            }));
            const allEdges = edges.map(e => ({ id: e.id, source: e.source, target: e.target }));
            return {
                nodes: nodeList,
                totalNodes: nodes.length,
                edges: allEdges,
                totalEdges: edges.length,
            };
        }
        case 'node_info': {
            const nodeId = String(args.nodeId ?? '');
            const node = nodes.find(x => x.id === nodeId);
            if (!node)
                return { error: 'Node not found' };
            const lines = node.data.lines;
            const incomingEdges = edges.filter(e => e.target === nodeId).map(e => ({
                edgeId: e.id,
                sourceNodeId: e.source,
                sourceLabel: headingOf(nodes.find(n => n.id === e.source)?.data.lines),
            }));
            const outgoingEdges = edges.filter(e => e.source === nodeId).map(e => ({
                edgeId: e.id,
                targetNodeId: e.target,
                targetLabel: headingOf(nodes.find(n => n.id === e.target)?.data.lines),
            }));
            const headings = [];
            for (const [index, line] of lines.entries()) {
                const match = line.match(/^(#{1,6})\s+(.*)/);
                if (match) {
                    const headingLevel = match[1]?.length ?? 0;
                    headings.push({ level: headingLevel, startLine: index + 1, text: match[2]?.trim() ?? '' });
                }
            }
            return {
                nodeId: node.id,
                label: headingOf(node.data.lines),
                totalLines: lines.length,
                headings,
                connections: {
                    incoming: incomingEdges,
                    outgoing: outgoingEdges,
                    totalIncoming: incomingEdges.length,
                    totalOutgoing: outgoingEdges.length,
                },
                note: '使用 read_line(nodeId, startLine, endLine) 读取指定行范围内容',
            };
        }
        case 'read_line': {
            const nodeId = typeof args.nodeId === 'string' ? args.nodeId : '';
            const node = nodes.find(x => x.id === nodeId);
            if (!node)
                return { error: 'Node not found' };
            const lines = node.data.lines;
            const totalLines = lines.length;
            const startLine = typeof args.startLine === 'number' ? args.startLine : NaN;
            const endLineIn = typeof args.endLine === 'number' ? args.endLine : startLine;
            const startIdx = startLine - 1;
            if (!Number.isInteger(startIdx) || startIdx < 0 || startIdx >= totalLines) {
                return { error: 'Start line out of bounds', availableRange: `1 - ${totalLines}`, totalLines };
            }
            const endIdx = Math.min(Number.isInteger(endLineIn) ? endLineIn - 1 : startIdx, totalLines - 1);
            if (endIdx < startIdx) {
                return { error: 'End line before start line', availableRange: `1 - ${totalLines}`, totalLines };
            }
            const selectedLines = lines.slice(startIdx, endIdx + 1);
            return {
                content: selectedLines.join('\n'),
                startLine,
                endLine: endIdx + 1,
                lineCount: selectedLines.length,
                totalLines,
            };
        }
        case 'search_keyword': {
            const query = String(args.query ?? '');
            const nodeId = typeof args.nodeId === 'string' ? args.nodeId : undefined;
            const caseSensitive = args.caseSensitive === true;
            const useRegex = args.useRegex === true;
            const limit = typeof args.limit === 'number' ? args.limit : 20;
            let targetNodes = nodes;
            if (nodeId !== undefined) {
                const node = nodes.find(x => x.id === nodeId);
                if (!node)
                    return { error: 'Node not found' };
                targetNodes = [node];
            }
            let regex = null;
            if (useRegex) {
                try {
                    regex = new RegExp(query, caseSensitive ? '' : 'i');
                }
                catch {
                    return { error: 'Invalid regex pattern' };
                }
            }
            const matches = [];
            for (const node of targetNodes) {
                const lines = node.data.lines;
                for (const [index, line] of lines.entries()) {
                    if (matches.length >= limit)
                        break;
                    let matched = false;
                    if (regex) {
                        matched = regex.test(line);
                    }
                    else if (caseSensitive) {
                        matched = line.includes(query);
                    }
                    else {
                        matched = line.toLowerCase().includes(query.toLowerCase());
                    }
                    if (matched) {
                        const preview = line.length > 160 ? `${line.slice(0, 160)}...` : line;
                        matches.push({ nodeId: node.id, nodeLabel: node.data.label, lineNumber: index + 1, line, preview });
                    }
                }
            }
            return {
                nodeId: nodeId ?? null,
                query,
                totalMatches: matches.length,
                matches,
                limit,
                moreResults: matches.length >= limit && matches.length > 0,
            };
        }
        default:
            return { error: `Unknown tool: ${name}` };
    }
}
/** The four tool schemas fed to the model in tool calls. */
export const GRAPH_TOOL_SCHEMAS = [
    {
        name: 'list_node_labels',
        description: '批量获取节点标题，附带全局连接信息。建议每次请求 5-10 个节点。',
        parameters: {
            type: 'object',
            properties: {
                startIndex: { type: 'number', description: '起始索引，默认 0' },
                limit: { type: 'number', description: '返回数量，默认 10' },
            },
        },
    },
    {
        name: 'node_info',
        description: '获取特定节点的详细信息，包括结构、行数和连接关系（入边和出边）。',
        parameters: {
            type: 'object',
            properties: {
                nodeId: { type: 'string', description: '节点 id' },
            },
            required: ['nodeId'],
        },
    },
    {
        name: 'read_line',
        description: '读取指定行范围的内容，支持单行或范围读取。优先尝试读取全文，必要时再分段读取（每次 5-10 行）。',
        parameters: {
            type: 'object',
            properties: {
                nodeId: { type: 'string', description: '节点 id' },
                startLine: { type: 'number', description: '起始行号（1-based）' },
                endLine: { type: 'number', description: '结束行号（1-based，可选）' },
            },
            required: ['nodeId', 'startLine'],
        },
    },
    {
        name: 'search_keyword',
        description: '搜索关键词，不指定 nodeId 则全局搜索。支持大小写敏感与正则。',
        parameters: {
            type: 'object',
            properties: {
                nodeId: { type: 'string', description: '限定搜索的节点 id（可选）' },
                query: { type: 'string', description: '关键词或正则表达式' },
                caseSensitive: { type: 'boolean', description: '是否大小写敏感，默认 false' },
                useRegex: { type: 'boolean', description: '是否按正则匹配，默认 false' },
                limit: { type: 'number', description: '最大返回条数，默认 20' },
            },
            required: ['query'],
        },
    },
];
const ASK_SYSTEM_PROMPT = '你是 MindGraph 画布上的知识助手。画布由多个节点组成，每个节点是一段 Markdown 文本，节点之间可以互相连线；' +
    '回答时可以用 `list_node_labels` 看节点名册与连接，用 `node_info` 读单个节点的结构、标题与连接，用 `read_line` 按行读内容，用 `search_keyword` 按关键词/正则搜行。' +
    '引用画布内容时：先读相关节点的内容（至少 `node_info`，必要时 `read_line` 拿行原文），' +
    '然后按节点 id 的**尾部段**写引用标签——格式 `[[画布节点 <短ID> @v<版本号> 第<A-B>行] 这里写注释说明]`；' +
    '短 ID 是节点 id 最后一个 `-` 分段（最多 8 位，例如 `conv-session-...-9` 写 `9`）；`@v<版本号>` 是该节点当前的版本号（读 `node_info` 时若看到 revision 就带上，否则省略）；' +
    '引用整节点时省略 `第A-B行`，无注释时省略 `] 注释]` 部分。' +
    '回答基于画布已有内容，信息不足就明确说明；回答使用与用户提问相同的语言。' +
    '不要考虑“保存”或“落回画布”——你的回答会自动被保存为新节点。';
/**
 * Compose the ask system prompt: the built-in base (tool usage + node
 * reference format) always stays; a client-provided custom prompt, when
 * non-empty, is appended as an extra instruction block.
 * @param custom - optional custom prompt from the settings modal.
 * @returns the full system prompt.
 */
export function composeAskSystemPrompt(custom) {
    const trimmed = custom.trim();
    return trimmed.length === 0 ? ASK_SYSTEM_PROMPT : `${ASK_SYSTEM_PROMPT}\n\n${trimmed}`;
}
/**
 * First line of a tool call's raw argument JSON, capped for one row.
 * @param args - the raw arguments string recorded on the assistant block.
 * @returns the row label; empty when the call carries no arguments.
 */
function firstArgumentLine(args) {
    const line = (args ?? '').trim().split('\n')[0] ?? '';
    return line.slice(0, 120);
}
/** Renders the user turn for the ask loop. */
function renderUserTurn(question, references) {
    if (references.length === 0)
        return question;
    const blocks = references.map((ref, i) => {
        const range = ref.startLine !== undefined
            ? (ref.endLine !== undefined && ref.endLine !== ref.startLine ? `${ref.startLine}-${ref.endLine}` : String(ref.startLine))
            : '整节点';
        return `[引用 ${i + 1}] 节点 ${ref.nodeId}（${range}）${ref.text ? `：\n${ref.text}` : ''}`;
    });
    return `${question}\n\n以下内容来自画布引用：\n${blocks.join('\n\n')}`;
}
/**
 * Run one MindGraph ask: drive a first-class dsh agent over the folded
 * graph and materialize the answer as an `ai-response` node with a
 * reference edge back to the first cited node.
 *
 * The agent is an ephemeral canvas-owned session (`canvas-ask-<ts>`):
 * its scoped context registers the graph tools (read-only; the ask loop
 * owns materialization) bound to the CANVAS session via a
 * `mindgraph:canvasSession` override — the ephemeral session has no
 * graph. The ask loop pre-creates the answer node and streams the
 * agent's assistant frames (reasoning deltas, text deltas, tool-call
 * deltas) verbatim; once the agent runs idle, the final assistant
 * message is read back and written into the pre-created node, and the
 * ephemeral session is disposed.
 *
 * @param ctx - host context; `ctx.agents`, `ctx.mindgraph`, and the LLM
 *   route must be present.
 * @param sessionId - the canvas session to materialize onto.
 * @param question - raw user ask text.
 * @param references - optional canvas references carried into the prompt.
 * @param customPrompt - optional custom system prompt appended to the default.
 * @param signal - aborts the whole ask (and the underlying agent run).
 * @returns an event stream the caller forwards to the SSE route.
 */
export async function* askMindGraph(ctx, sessionId, question, references = [], customPrompt = '', signal = new AbortController().signal) {
    const projection = ctx.mindgraph.session(sessionId);
    const graph = await projection.graph();
    if (ctx.get('llm') === undefined) {
        yield { kind: 'error', message: 'LLM service is not available; the ask route works only in a profile with an LLM adapter' };
        return;
    }
    const selection = ctx.get('agentDefaultModel')?.currentSelection();
    if (selection === undefined) {
        yield { kind: 'error', message: 'no default model configured; set the agent-default-model settings before asking' };
        return;
    }
    const steps = [];
    /** Complete result text per tool-call id, folded into the settled flow. */
    const toolResults = new Map();
    // Pre-create the answer node up front (empty body, live steps) and
    // announce its id as the FIRST event. The client streams directly into
    // this node, so settle only needs to update the same id — no id flip,
    // no new flash, the block the user was watching is the final block.
    const firstRef = references[0];
    const cited = firstRef ? graph.nodes.find(n => n.id === firstRef.nodeId) : undefined;
    const position = cited
        ? { x: cited.position.x + 420, y: cited.position.y }
        : { x: 80, y: 80 };
    const nodeId = `ai-${Date.now()}`;
    await projection.addNode({
        id: nodeId,
        type: 'ai-response',
        position,
        data: {
            label: '',
            lines: [],
            type: 'ai-response',
            question,
            ai: { question, steps: [] },
        },
    });
    if (firstRef && cited) {
        const edgeId = `edge-ai-${Date.now()}`;
        const isTargetOnLeft = position.x < cited.position.x;
        const sourceHandle = firstRef.startLine !== undefined
            ? (isTargetOnLeft ? `handle-p-left-${firstRef.startLine}` : `handle-p-right-${firstRef.startLine}`)
            : 'handle-bottom-source';
        await projection.addEdge({
            id: edgeId,
            source: firstRef.nodeId,
            target: nodeId,
            animated: true,
            ...(sourceHandle === undefined ? {} : { sourceHandle }),
        });
        yield { kind: 'node', nodeId, edgeId };
    }
    else {
        yield { kind: 'node', nodeId };
    }
    const finalize = async (content) => {
        const lines = content.split('\n');
        // Ordered body parts: the agent's process rows (reasoning + tool calls)
        // stay at their transcript positions, then the final answer body. The
        // canvas renders this inline instead of a separate thinking panel.
        const flow = [];
        for (const step of steps) {
            if (step.tool !== undefined) {
                const outcome = step.callId === undefined ? undefined : toolResults.get(step.callId);
                flow.push({
                    kind: 'tool',
                    name: step.tool,
                    label: step.label,
                    status: step.status === 'error'
                        ? 'error'
                        : outcome !== undefined && !outcome.isError ? 'done' : 'running',
                    // The invocation row keeps the complete result; the separate error
                    // row already carries the failure text as its label.
                    ...(step.status !== 'error' && outcome !== undefined && outcome.text.length > 0
                        ? { body: outcome.text }
                        : {}),
                });
            }
            else if (step.label.trim().length > 0) {
                flow.push({ kind: 'reasoning', text: step.label });
            }
        }
        if (content.trim().length > 0)
            flow.push({ kind: 'text', from: 1, to: lines.length });
        await projection.updateNode(nodeId, {
            label: headingOf(lines),
            lines,
            type: 'ai-response',
            question,
            ...(flow.length > 0 ? { flow } : {}),
            ai: {
                question,
                steps: steps.map(step => ({
                    label: step.label,
                    ...(step.tool === undefined ? {} : { tool: step.tool }),
                    status: step.status,
                })),
            },
        });
        return nodeId;
    };
    // ---- First-class agent drive ----
    const askId = SessionId(`canvas-ask-${Date.now()}`);
    // Frame pump: agent assistant frames are delivered on the loop's own
    // fiber; a generator callback cannot await, so push into a channel the
    // generator drains.
    const channel = new AskEventChannel();
    const handle = await ctx.agents.create({
        sessionId: askId,
        meta: { cwd: ctx.get('workspace')?.cwd?.() ?? process.cwd() },
        agentOptions: {
            provider: selection.provider,
            model: selection.model,
            ...(selection.reasoningEffort === undefined ? {} : { reasoningEffort: selection.reasoningEffort }),
        },
        signal,
        setup: (agentCtx) => {
            // Bind the graph tools to the CANVAS session (the ephemeral ask
            // session has no graph) via an explicit override.
            installMindGraphTools(agentCtx, true, sessionId);
            agentCtx.systemPrompt?.section({
                name: 'mindgraph:ask',
                order: 0,
                complete: true,
                text: composeAskSystemPrompt(customPrompt),
            });
        },
    });
    try {
        const disposeStream = ctx.on('agent/assistant-stream', ({ agent: subject, frame }) => {
            if (subject.id !== askId)
                return;
            if (frame.type !== 'chunk')
                return;
            const chunk = frame.chunk;
            if (chunk.type === 'reasoning-delta') {
                channel.push({ kind: 'thinking', text: chunk.text });
            }
            else if (chunk.type === 'text-delta') {
                channel.push({ kind: 'text', delta: chunk.text });
            }
            else if (chunk.type === 'tool-call-delta') {
                // `index`/`id` let the client fold the argument deltas back into the
                // single tool row this call materialized, instead of one row per delta.
                channel.push({ kind: 'tool-call', name: chunk.name ?? '', arguments: chunk.argumentsDelta, index: chunk.index, id: chunk.id });
            }
        });
        // Steps are rebuilt from the committed assistant message blocks (one
        // entry per reasoning block / tool call) — not from individual stream
        // deltas — so the materialized timeline matches session reality.
        const toolNamesById = new Map();
        const disposeEvents = ctx.on('session/event', (session, event) => {
            if (session.id !== askId)
                return;
            if (event.type === 'assistant/message') {
                const blocks = event.data.message.content;
                const hasToolCall = blocks.some(b => b.type === 'tool-call');
                for (const block of blocks) {
                    if (block.type === 'reasoning') {
                        const text = (block.text ?? '').trim();
                        if (text.length > 0)
                            steps.push({ label: text, status: 'info' });
                    }
                    else if (block.type === 'text' && hasToolCall) {
                        // A text block in a message that also carries a tool call is
                        // process narration (the model talked while picking the call).
                        const text = block.text?.trim() ?? '';
                        if (text.length > 0)
                            steps.push({ label: text, status: 'info' });
                    }
                    else if (block.type === 'tool-call') {
                        // The label is the call's first argument line (never the tool
                        // name): the canvas renders it as the row summary, and
                        // `toUiNode` reads a running step's label back as the call's args.
                        steps.push({
                            label: firstArgumentLine(block.arguments),
                            tool: block.name ?? '',
                            ...(block.id === undefined ? {} : { callId: String(block.id) }),
                            status: 'running',
                        });
                        if (block.id !== undefined)
                            toolNamesById.set(String(block.id), block.name ?? '');
                    }
                }
            }
            else if (event.type === 'tool/result') {
                const failed = event.data.message.isError === true;
                // The tool result's text is the call's complete output (read window,
                // terminal output, search matches...); errors are prefixed with
                // `Error: ` by the executor.
                const content = event.data.message.content;
                const raw = content
                    .filter(b => b.type === 'text')
                    .map(b => b.text ?? '')
                    .join('')
                    .trim();
                const callId = String(event.data.message.source?.callId ?? '');
                if (callId.length > 0) {
                    toolResults.set(callId, { text: raw, isError: failed });
                    // Mirror the result to the live canvas card as soon as it settles.
                    channel.push({ kind: 'tool-result', id: callId, text: raw, isError: failed });
                }
                if (failed) {
                    const errorText = raw.replace(/^Error:\s*/i, '');
                    const tool = toolNamesById.get(callId);
                    steps.push({
                        label: errorText.length > 0 ? errorText : 'tool result failed',
                        ...(tool === undefined ? {} : { tool }),
                        status: 'error',
                    });
                }
            }
        });
        handle.agent.followup(createUserMessage({
            content: [{ type: 'text', text: renderUserTurn(question, references) }],
            source: { kind: 'user' },
        }));
        // Drain the channel: agent frames flow in while it runs; when it idles
        // the channel ends and the loop exits after the queue empties.
        const idle = handle.agent.whenIdle().then(() => { channel.end(); });
        for await (const event of channel) {
            signal.throwIfAborted();
            yield event;
        }
        await idle;
        disposeStream();
        disposeEvents();
        // The final text block is the answer body.
        let finalText = '';
        try {
            const events = handle.agent.session.snapshotEvents();
            for (let i = events.length - 1; i >= 0; i -= 1) {
                const event = events[i];
                if (event && event.type === 'assistant/message') {
                    const blocks = event.data.message.content;
                    const text = blocks
                        .filter(b => b.type === 'text')
                        .map(b => b.text ?? '')
                        .join('\n');
                    if (text.trim().length > 0) {
                        finalText = text;
                        break;
                    }
                }
            }
        }
        catch {
            /* no readable transcript; leave finalText empty */
        }
        const doneId = await finalize(finalText.length > 0 ? finalText : '（未产生文本回答）');
        yield { kind: 'done', nodeId: doneId };
    }
    finally {
        await handle.dispose().catch(() => { });
    }
}
/** A tiny async channel used to pump agent frames through a generator. */
class AskEventChannel {
    queue = [];
    waiters = [];
    ended = false;
    push(value) {
        const waiter = this.waiters.shift();
        if (waiter !== undefined) {
            waiter({ value, done: false });
        }
        else {
            this.queue.push(value);
        }
    }
    /** Close the channel: the iterator drains the queue, then finishes. */
    end() {
        this.ended = true;
        while (this.waiters.length > 0) {
            const waiter = this.waiters.shift();
            if (waiter === undefined)
                continue;
            waiter({ value: undefined, done: true });
        }
    }
    async *[Symbol.asyncIterator]() {
        while (true) {
            const next = this.queue.shift();
            if (next !== undefined) {
                yield next;
                continue;
            }
            if (this.ended)
                return;
            const value = await new Promise(resolve => this.waiters.push(resolve));
            if (value.done)
                return;
            yield value.value;
        }
    }
}
//# sourceMappingURL=graph-ask.js.map