import { defineTool } from '@deepseek-ai/dsh-tools';
/** Render a tool result as one JSON string block (single-line, compact). */
function jsonRender(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value) }];
}
/**
 * Bind the projection for the agent's own session.
 * @returns the session projection, or undefined when no agent attached the call (e.g. a bare registry dispatch).
 */
function boundProjection(ctx, exec) {
    const session = exec.agent?.session;
    return session === undefined ? undefined : ctx.mindgraph.session(session.id);
}
/**
 * Register the four graph tools.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 */
export function applyMindGraphTools(ctx) {
    ctx.tools.register(defineTool({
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
            const projection = boundProjection(ctx, exec);
            if (projection === undefined) {
                return { error: 'mindgraph: no bound session for this tool call', nodes: [], totalNodes: 0, edges: [], totalEdges: 0 };
            }
            const { startIndex = 0, limit = 10 } = args;
            const { nodes, edges } = await projection.graph();
            const nodeList = nodes.slice(startIndex, startIndex + limit).map(n => ({
                id: n.id,
                label: n.data.label,
                lineCount: n.data.lines.length,
            }));
            const allEdges = edges.map(e => ({ id: e.id, source: e.source, target: e.target }));
            return {
                nodes: nodeList,
                totalNodes: nodes.length,
                edges: allEdges,
                totalEdges: edges.length,
            };
        },
    }));
    ctx.tools.register(defineTool({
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
            const projection = boundProjection(ctx, exec);
            if (projection === undefined)
                return { error: 'mindgraph: no bound session for this tool call' };
            const { nodeId } = args;
            const { nodes, edges } = await projection.graph();
            const node = nodes.find(x => x.id === nodeId);
            if (!node)
                return { error: 'Node not found' };
            const lines = node.data.lines;
            const totalLines = lines.length;
            const incomingEdges = edges.filter(e => e.target === nodeId).map(e => ({
                edgeId: e.id,
                sourceNodeId: e.source,
                sourceLabel: nodes.find(n => n.id === e.source)?.data.label ?? 'Unknown',
            }));
            const outgoingEdges = edges.filter(e => e.source === nodeId).map(e => ({
                edgeId: e.id,
                targetNodeId: e.target,
                targetLabel: nodes.find(n => n.id === e.target)?.data.label ?? 'Unknown',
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
                label: node.data.label,
                totalLines,
                headings,
                connections: {
                    incoming: incomingEdges,
                    outgoing: outgoingEdges,
                    totalIncoming: incomingEdges.length,
                    totalOutgoing: outgoingEdges.length,
                },
                note: '使用 read_line(nodeId, startLine, endLine) 读取指定行范围内容',
            };
        },
    }));
    ctx.tools.register(defineTool({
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
            const projection = boundProjection(ctx, exec);
            if (projection === undefined)
                return { error: 'mindgraph: no bound session for this tool call' };
            const { nodeId, startLine, endLine } = args;
            const node = (await projection.graph()).nodes.find(x => x.id === nodeId);
            if (!node)
                return { error: 'Node not found' };
            const lines = node.data.lines;
            const totalLines = lines.length;
            const startIdx = startLine - 1;
            let endIdx = endLine !== undefined ? endLine - 1 : startIdx;
            if (startIdx < 0 || startIdx >= totalLines) {
                return { error: 'Start line out of bounds', availableRange: `1 - ${totalLines}`, totalLines };
            }
            endIdx = Math.min(endIdx, totalLines - 1);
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
        },
    }));
    ctx.tools.register(defineTool({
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
            const projection = boundProjection(ctx, exec);
            if (projection === undefined)
                return { error: 'mindgraph: no bound session for this tool call' };
            const { nodeId, query, caseSensitive = false, useRegex = false, limit = 20 } = args;
            const { nodes } = await projection.graph();
            let targetNodes = nodes;
            if (nodeId) {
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
        },
    }));
}
//# sourceMappingURL=tools.js.map