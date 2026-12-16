import { defineTool } from '@deepseek-ai/dsh-tools';
import { runGraphTool } from "./graph-ask.js";
/** Render a tool result as one JSON string (single-line, compact). */
function jsonRender(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value) }];
}
/**
 * Bind the projection for the requested session. Canvas ask agents pass an
 * explicit `sessionOverride` (the canvas the question came from — their own
 * ephemeral session has no graph); without one, the tool binds the calling
 * agent's session.
 * @returns the session projection, or undefined when no source names a session.
 */
function boundProjection(sessionOverride, ctx, exec) {
    const mindgraph = ctx.get('mindgraph');
    if (mindgraph === undefined)
        return undefined;
    const session = sessionOverride ?? exec.agent?.session?.id;
    return session === undefined ? undefined : mindgraph.session(session);
}
/** Run one mindgraph tool against the caller's session projection. */
async function runBoundTool(sessionOverride, ctx, exec, name, args) {
    const projection = boundProjection(sessionOverride, ctx, exec);
    if (projection === undefined) {
        // Historical contract: a bare dispatch (no agent session) reports the
        // problem through the declared `error` output property while keeping the
        // rest of the output shape complete enough to pass schema validation.
        const result = await runGraphTool({ nodes: [], edges: [] }, name, args);
        return { ...result, error: 'mindgraph: no bound session for this tool call' };
    }
    const graph = await projection.graph();
    const result = await runGraphTool(graph, name, args);
    // A graph-tool failure is returned (not thrown) in the legacy shape
    // `{ error }`. The native tool executor marks `isError` only for thrown
    // bodies, so lift the error into a throw — the agent loop then sees a
    // failed tool/result and the ask loop records an error timeline step.
    if (isToolErrorResult(result)) {
        throw new Error(result.error);
    }
    return result;
}
/** True when a graph tool produced its legacy error envelope. */
function isToolErrorResult(result) {
    return typeof result === 'object' && result !== null && typeof result.error === 'string';
}
/**
 * Install the graph tools into `ctx.tools`, returning the disposer that
 * unregisters them. The canvas ask agent calls this on its scoped context so
 * the tools are visible only to canvas-backed agents — never globals.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 * @param readOnly - when true, only the four read tools are installed and
 *   `put_node` (answer materialization) is omitted — the ask loop owns
 *   materialization into its pre-created node.
 * @param sessionOverride - explicit canvas session the tools bind to,
 *   overriding the calling agent's own (ephemeral) session.
 */
export function installMindGraphTools(ctx, readOnly = false, sessionOverride) {
    const disposers = [];
    disposers.push(ctx.tools.register(defineTool({
        name: 'list_node_labels',
        description: '批量获取节点标题，附带全局连接信息。建议每次请求 5-10 个节点。',
        parameters: {
            startIndex: { type: 'number', description: '起始索引，默认 0' },
            limit: { type: 'number', description: '返回数量，默认 10' },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    nodes: {
                        type: 'array',
                        required: true,
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            properties: {
                                id: { type: 'string', required: true },
                                label: { type: 'string', required: true },
                                lineCount: { type: 'number', required: true },
                            },
                        },
                    },
                    totalNodes: { type: 'number', required: true },
                    edges: {
                        type: 'array',
                        required: true,
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            properties: {
                                id: { type: 'string', required: true },
                                source: { type: 'string', required: true },
                                target: { type: 'string', required: true },
                            },
                        },
                    },
                    totalEdges: { type: 'number', required: true },
                    error: { type: 'string', description: 'present when the tool call is not bound to a session' },
                },
            },
            render: jsonRender,
        },
        async execute(args, exec) {
            return await runBoundTool(sessionOverride, ctx, exec, 'list_node_labels', args);
        },
    })));
    disposers.push(ctx.tools.register(defineTool({
        name: 'node_info',
        description: '获取特定节点的详细信息，包括结构、行数和连接关系（入边和出边）。',
        parameters: {
            nodeId: { type: 'string', required: true, description: '节点 id' },
        },
        output: {
            schema: { type: 'json' },
            render: jsonRender,
        },
        async execute(args, exec) {
            return await runBoundTool(sessionOverride, ctx, exec, 'node_info', args);
        },
    })));
    disposers.push(ctx.tools.register(defineTool({
        name: 'read_line',
        description: '读取指定行范围的内容，支持单行或范围读取。优先尝试读取全文，必要时再分段读取（每次 5-10 行）。',
        parameters: {
            nodeId: { type: 'string', required: true, description: '节点 id' },
            startLine: { type: 'number', required: true, description: '起始行号（1-based）' },
            endLine: { type: 'number', description: '结束行号（1-based，可选）' },
        },
        output: {
            schema: { type: 'json' },
            render: jsonRender,
        },
        async execute(args, exec) {
            return await runBoundTool(sessionOverride, ctx, exec, 'read_line', args);
        },
    })));
    disposers.push(ctx.tools.register(defineTool({
        name: 'search_keyword',
        description: '搜索关键词，不指定 nodeId 则全局搜索。支持大小写敏感与正则。',
        parameters: {
            nodeId: { type: 'string', description: '限定搜索的节点 id（可选）' },
            query: { type: 'string', required: true, description: '关键词或正则表达式' },
            caseSensitive: { type: 'boolean', description: '是否大小写敏感，默认 false' },
            useRegex: { type: 'boolean', description: '是否按正则匹配，默认 false' },
            limit: { type: 'number', description: '最大返回条数，默认 20' },
        },
        output: {
            schema: { type: 'json' },
            render: jsonRender,
        },
        async execute(args, exec) {
            return await runBoundTool(sessionOverride, ctx, exec, 'search_keyword', args);
        },
    })));
    // put_node writes the canvas; the read-only ask agent must not expose it
    // (the ask loop owns materialization into its pre-created node).
    if (!readOnly) {
        disposers.push(ctx.tools.register(defineTool({
            name: 'put_node',
            description: '将一段回答/内容作为新节点写入画布（AI 回答物化）。节点标题写在 Markdown 正文里（可用 # 标题），可指定来源节点自动连线。',
            parameters: {
                content: { type: 'string', required: true, description: '节点正文（Markdown）。若要标题，用 # 写在正文首行' },
                question: { type: 'string', description: '用户原始问题；若提供则自动作为 # 标题写在节点 Markdown 首行' },
                sourceNodeId: { type: 'string', description: '来源节点 id；若提供则从该节点连一条线到新节点' },
            },
            output: {
                schema: { type: 'json' },
                render: jsonRender,
            },
            async execute(args, exec) {
                const projection = boundProjection(sessionOverride, ctx, exec);
                if (!projection)
                    return { error: 'mindgraph: no bound session for this tool call' };
                const content = String(args.content ?? '').trim();
                if (!content)
                    return { error: 'content required' };
                const question = typeof args.question === 'string' && args.question.trim() ? args.question.trim() : undefined;
                const sourceNodeId = typeof args.sourceNodeId === 'string' ? args.sourceNodeId : undefined;
                // The user's question becomes the # heading at the node's top (the
                // title lives in the markdown body — nodes have no separate label row).
                const body = question ? `# ${question}\n\n${content}` : content;
                // Place the new node near its source (or cascade from existing nodes):
                // never stack every answer at the same spot.
                const graph = await projection.graph();
                const source = typeof sourceNodeId === 'string'
                    ? graph.nodes.find(n => n.id === sourceNodeId)
                    : undefined;
                const first = graph.nodes[0];
                const position = source
                    ? { x: source.position.x + 360, y: source.position.y + 60 }
                    : first
                        ? { x: first.position.x + 360, y: first.position.y + 200 }
                        : { x: 80, y: -160 };
                const node = await projection.addNode({
                    type: 'ai-response',
                    position,
                    data: {
                        label: '',
                        lines: body.split('\n'),
                        type: 'ai-response',
                        ai: { question: question ?? '', steps: [] },
                    },
                });
                if (sourceNodeId !== undefined) {
                    // Only connect when the cited source node actually exists in the
                    // folded graph — a stale/existent-less id would persist a zombie
                    // edge (dangling endpoint the canvas could never render).
                    if (source) {
                        await projection.addEdge({
                            id: `e-${Date.now()}`,
                            source: sourceNodeId,
                            target: node.id,
                            animated: true,
                            // Whole-node citation: anchor the edge at the node's bottom
                            // center handle (mirrors the ask-loop reference edge).
                            sourceHandle: 'handle-bottom-source',
                        });
                    }
                }
                return {
                    nodeId: node.id,
                    type: 'ai-response',
                    label: '',
                    lineCount: node.data.lines.length,
                    content: body,
                    connectedTo: sourceNodeId ?? null,
                };
            },
        })));
    }
    // Unregister in reverse registration order on disposal.
    return () => {
        for (const dispose of disposers.reverse())
            dispose();
    };
}
/**
 * The materialization rule injected into a canvas agent's system prompt.
 * Tells the model that after it answers a question, it SHOULD call
 * `put_node` to pin the conclusion back onto the canvas as a new node — the
 * T3 "answer materializes back to the canvas" loop. Without this section the
 * tool exists but the model rarely reaches for it; a description-only hint
 * is not enough.
 */
const MATERIALIZE_SECTION = {
    name: 'mindgraph:materialize',
    // Placed with the hosted tool sections (after bash/psh/read/write/edit),
    // well before the lsdk slop and deliverable references.
    order: 1400,
    text: '当你所在的会话带有 MindGraph 画布（本次对话引用了画布节点，或会话上下文里存在 mindgraph 工具）时，' +
        '回答完用户问题后，应调用 put_node 工具把结论物化回画布（AI 回答作为画布新节点保存）：\n' +
        '- content 参数填入你的完整回答正文（Markdown），需要标题时用 # 写在正文首行；\n' +
        '- question 参数填入用户本次原始问题（建议填），会作为 # 标题自动写在节点正文顶部；\n' +
        '- 若本次回答基于某个画布节点（例如对话引用了该节点），把该节点 id 填入 sourceNodeId，画布会自动连线。\n' +
        'put_node 只是把回答钉回画布，不影响你给用户的文字回复；若用户明确表达了不需要画布节点，则不调用。',
};
/**
 * Install the materialization rule on the agent's system prompt assembly.
 * Returns the disposer that removes it, or `undefined` when the system-prompt
 * service is absent (the section simply never contributes).
 *
 * The `systemPrompt` service is deliberately NOT injected (matching the
 * `agentDefaultModel` pattern in api.ts): a deployment or test harness
 * without the service still mounts the plugin — the section simply never
 * contributes. Read through the reflection layer instead.
 */
export function installMindGraphMaterialize(ctx) {
    return ctx.get('systemPrompt')?.section(MATERIALIZE_SECTION);
}
//# sourceMappingURL=tools.js.map