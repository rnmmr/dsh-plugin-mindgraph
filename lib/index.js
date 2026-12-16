import { brandString } from "@deepseek-ai/dsh-brand";
import { createUserMessage } from "@deepseek-ai/dsh-llm";
import { SessionId } from "@deepseek-ai/dsh-session";
import { randomUUID } from "node:crypto";
import { defineTool } from "@deepseek-ai/dsh-tools";
//#region lib/types/constants.js
/** Request-body ceiling for the graph batch-append route (DoS guard). */
const MAX_GRAPH_BODY_BYTES = 512 * 1024;
/** Request-body ceiling for the ask route (question + references + draft). */
const MAX_ASK_BODY_BYTES = 256 * 1024;
//#endregion
//#region lib/types/graph.js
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
/**
* Infer a node's display title from its markdown body: the first `#` heading,
* or '未命名' when the body has none. Nodes no longer carry a separate label
* row — the title lives in the markdown (PRD: 标题写 md 里).
*/
function headingOf(lines) {
	for (const line of lines ?? []) {
		const match = line.match(/^\s*#{1,6}\s+(.*)$/);
		if (match && match[1]?.trim()) return match[1].trim();
	}
	return "未命名";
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
function markEngaged(ctx, sessionId) {
	const session = ctx.sessions.get(sessionId);
	if (session === void 0) return;
	const boundary = ctx.get("agents")?.turnBoundaryOf?.(session);
	if (boundary === void 0 || boundary.openTurnStartSeq !== null || boundary.lastTurn > 0) return;
	session.append("turn/start", { turn: 1 });
	session.append("turn/end", {
		turn: 1,
		reason: { kind: "completed" }
	});
}
function applyMindGraphService(ctx) {
	ctx.provide("mindgraph", { session(sessionId) {
		return createProjection(ctx, sessionId);
	} });
}
/**
* One open KV unit per context, shared by every session projection. The
* storage backend contract allows exactly one open handle per descriptor
* name, so projections must reuse the same unit instead of opening their own
* (records are keyed per session inside the one unit).
*/
const unitByContext = /* @__PURE__ */ new WeakMap();
function createProjection(ctx, sessionId) {
	let doc = {
		nodes: [],
		edges: []
	};
	const openUnit = async () => {
		const cached = unitByContext.get(ctx);
		if (cached !== void 0) return cached;
		const opening = (async () => {
			const storage = ctx.get("storage");
			if (storage === void 0) throw new Error("mindgraph: storage service is not provided");
			const backend = storage.backend.get("json");
			if (backend.kv === void 0) throw new Error("mindgraph: json storage backend has no kv facet");
			return backend.kv.open({
				name: "mindgraph_graphs",
				version: 1,
				tables: ["graphs"],
				hasGlobal: false
			});
		})();
		unitByContext.set(ctx, opening);
		return opening;
	};
	const persist = async () => {
		await (await openUnit()).putRecord("graphs", sessionId, doc);
	};
	/**
	* Once the canvas holds a node with actual content, mark the bound Session
	* engaged through a balanced fake turn (idempotent: the boundary guard in
	* `markEngaged` skips sessions that already started). User-typed nodes and
	* finished AI answers both carry non-empty `lines`; the empty rendering
	* shell the ask loop pre-creates does not count as touched.
	*/
	const engageIfContent = () => {
		if (!doc.nodes.some((node) => (node.data.lines?.length ?? 0) > 0)) return;
		markEngaged(ctx, sessionId);
	};
	const load = async () => {
		doc = {
			nodes: [],
			edges: []
		};
		const { tables } = await (await openUnit()).loadAll();
		const stored = tables.graphs?.[sessionId];
		if (stored !== null && typeof stored === "object") {
			const value = stored;
			if (Array.isArray(value.nodes)) doc.nodes = value.nodes;
			if (Array.isArray(value.edges)) doc.edges = value.edges;
		}
		return doc;
	};
	return {
		graph: async () => {
			if (doc.nodes.length === 0 && doc.edges.length === 0) await load();
			return {
				nodes: [...doc.nodes],
				edges: [...doc.edges]
			};
		},
		addNode: async (input) => {
			const node = {
				id: input.id ?? randomUUID(),
				type: input.type,
				position: input.position,
				data: input.data
			};
			doc = doc.nodes.findIndex((n) => n.id === node.id) >= 0 ? {
				...doc,
				nodes: doc.nodes.map((n) => n.id === node.id ? node : n)
			} : {
				...doc,
				nodes: [...doc.nodes, node]
			};
			await persist();
			engageIfContent();
			return { ...node };
		},
		updateNode: async (id, data) => {
			const current = doc.nodes.find((node) => node.id === id);
			if (current === void 0) return void 0;
			const node = {
				...current,
				data
			};
			doc = {
				...doc,
				nodes: doc.nodes.map((n) => n.id === id ? node : n)
			};
			await persist();
			engageIfContent();
			return { ...node };
		},
		removeNode: async (id) => {
			doc = {
				nodes: doc.nodes.filter((n) => n.id !== id),
				edges: doc.edges.filter((e) => e.id !== id && e.source !== id && e.target !== id)
			};
			await persist();
		},
		addEdge: async (input) => {
			const edge = {
				id: input.id ?? randomUUID(),
				source: input.source,
				target: input.target,
				...input.label === void 0 ? {} : { label: input.label },
				...input.animated === void 0 ? {} : { animated: input.animated },
				...input.sourceHandle === void 0 ? {} : { sourceHandle: input.sourceHandle }
			};
			doc = {
				...doc,
				edges: [...doc.edges.filter((e) => e.id !== edge.id), edge]
			};
			await persist();
		},
		describe: async () => {
			if (doc.nodes.length === 0 && doc.edges.length === 0) await load();
			const parts = [];
			for (const node of doc.nodes) parts.push(`- [${node.id}] ${headingOf(node.data.lines)} (${node.type}, ${node.data.lines.length} lines)`);
			if (parts.length === 0) return "(empty graph)";
			return parts.join("\n");
		},
		search: async (keyword) => {
			if (doc.nodes.length === 0 && doc.edges.length === 0) await load();
			const kw = keyword.toLowerCase();
			const hits = [];
			for (const node of doc.nodes) {
				const text = node.data.lines.join("\n");
				if (headingOf(node.data.lines).toLowerCase().includes(kw) || text.toLowerCase().includes(kw)) {
					const idx = text.toLowerCase().indexOf(kw);
					const snippet = idx >= 0 ? text.slice(Math.max(0, idx - 40), idx + 120) : text.slice(0, 160);
					hits.push({
						id: node.id,
						label: headingOf(node.data.lines),
						snippet
					});
				}
			}
			return hits;
		}
	};
}
//#endregion
//#region lib/types/tools.js
/** Render a tool result as one JSON string (single-line, compact). */
function jsonRender(_args, value) {
	return [{
		type: "text",
		text: JSON.stringify(value)
	}];
}
/**
* Bind the projection for the requested session. Canvas ask agents pass an
* explicit `sessionOverride` (the canvas the question came from — their own
* ephemeral session has no graph); without one, the tool binds the calling
* agent's session.
* @returns the session projection, or undefined when no source names a session.
*/
function boundProjection(sessionOverride, ctx, exec) {
	const mindgraph = ctx.get("mindgraph");
	if (mindgraph === void 0) return void 0;
	const session = sessionOverride ?? exec.agent?.session?.id;
	return session === void 0 ? void 0 : mindgraph.session(session);
}
/** Run one mindgraph tool against the caller's session projection. */
async function runBoundTool(sessionOverride, ctx, exec, name, args) {
	const projection = boundProjection(sessionOverride, ctx, exec);
	if (projection === void 0) return {
		...await runGraphTool({
			nodes: [],
			edges: []
		}, name, args),
		error: "mindgraph: no bound session for this tool call"
	};
	const result = await runGraphTool(await projection.graph(), name, args);
	if (isToolErrorResult(result)) throw new Error(result.error);
	return result;
}
/** True when a graph tool produced its legacy error envelope. */
function isToolErrorResult(result) {
	return typeof result === "object" && result !== null && typeof result.error === "string";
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
function installMindGraphTools(ctx, readOnly = false, sessionOverride) {
	const disposers = [];
	disposers.push(ctx.tools.register(defineTool({
		name: "list_node_labels",
		description: "批量获取节点标题，附带全局连接信息。建议每次请求 5-10 个节点。",
		parameters: {
			startIndex: {
				type: "number",
				description: "起始索引，默认 0"
			},
			limit: {
				type: "number",
				description: "返回数量，默认 10"
			}
		},
		output: {
			schema: {
				type: "object",
				additionalProperties: false,
				properties: {
					nodes: {
						type: "array",
						required: true,
						items: {
							type: "object",
							additionalProperties: false,
							properties: {
								id: {
									type: "string",
									required: true
								},
								label: {
									type: "string",
									required: true
								},
								lineCount: {
									type: "number",
									required: true
								}
							}
						}
					},
					totalNodes: {
						type: "number",
						required: true
					},
					edges: {
						type: "array",
						required: true,
						items: {
							type: "object",
							additionalProperties: false,
							properties: {
								id: {
									type: "string",
									required: true
								},
								source: {
									type: "string",
									required: true
								},
								target: {
									type: "string",
									required: true
								}
							}
						}
					},
					totalEdges: {
						type: "number",
						required: true
					},
					error: {
						type: "string",
						description: "present when the tool call is not bound to a session"
					}
				}
			},
			render: jsonRender
		},
		async execute(args, exec) {
			return await runBoundTool(sessionOverride, ctx, exec, "list_node_labels", args);
		}
	})));
	disposers.push(ctx.tools.register(defineTool({
		name: "node_info",
		description: "获取特定节点的详细信息，包括结构、行数和连接关系（入边和出边）。",
		parameters: { nodeId: {
			type: "string",
			required: true,
			description: "节点 id"
		} },
		output: {
			schema: { type: "json" },
			render: jsonRender
		},
		async execute(args, exec) {
			return await runBoundTool(sessionOverride, ctx, exec, "node_info", args);
		}
	})));
	disposers.push(ctx.tools.register(defineTool({
		name: "read_line",
		description: "读取指定行范围的内容，支持单行或范围读取。优先尝试读取全文，必要时再分段读取（每次 5-10 行）。",
		parameters: {
			nodeId: {
				type: "string",
				required: true,
				description: "节点 id"
			},
			startLine: {
				type: "number",
				required: true,
				description: "起始行号（1-based）"
			},
			endLine: {
				type: "number",
				description: "结束行号（1-based，可选）"
			}
		},
		output: {
			schema: { type: "json" },
			render: jsonRender
		},
		async execute(args, exec) {
			return await runBoundTool(sessionOverride, ctx, exec, "read_line", args);
		}
	})));
	disposers.push(ctx.tools.register(defineTool({
		name: "search_keyword",
		description: "搜索关键词，不指定 nodeId 则全局搜索。支持大小写敏感与正则。",
		parameters: {
			nodeId: {
				type: "string",
				description: "限定搜索的节点 id（可选）"
			},
			query: {
				type: "string",
				required: true,
				description: "关键词或正则表达式"
			},
			caseSensitive: {
				type: "boolean",
				description: "是否大小写敏感，默认 false"
			},
			useRegex: {
				type: "boolean",
				description: "是否按正则匹配，默认 false"
			},
			limit: {
				type: "number",
				description: "最大返回条数，默认 20"
			}
		},
		output: {
			schema: { type: "json" },
			render: jsonRender
		},
		async execute(args, exec) {
			return await runBoundTool(sessionOverride, ctx, exec, "search_keyword", args);
		}
	})));
	if (!readOnly) disposers.push(ctx.tools.register(defineTool({
		name: "put_node",
		description: "将一段回答/内容作为新节点写入画布（AI 回答物化）。节点标题写在 Markdown 正文里（可用 # 标题），可指定来源节点自动连线。",
		parameters: {
			content: {
				type: "string",
				required: true,
				description: "节点正文（Markdown）。若要标题，用 # 写在正文首行"
			},
			question: {
				type: "string",
				description: "用户原始问题；若提供则自动作为 # 标题写在节点 Markdown 首行"
			},
			sourceNodeId: {
				type: "string",
				description: "来源节点 id；若提供则从该节点连一条线到新节点"
			}
		},
		output: {
			schema: { type: "json" },
			render: jsonRender
		},
		async execute(args, exec) {
			const projection = boundProjection(sessionOverride, ctx, exec);
			if (!projection) return { error: "mindgraph: no bound session for this tool call" };
			const content = String(args.content ?? "").trim();
			if (!content) return { error: "content required" };
			const question = typeof args.question === "string" && args.question.trim() ? args.question.trim() : void 0;
			const sourceNodeId = typeof args.sourceNodeId === "string" ? args.sourceNodeId : void 0;
			const body = question ? `# ${question}\n\n${content}` : content;
			const graph = await projection.graph();
			const source = typeof sourceNodeId === "string" ? graph.nodes.find((n) => n.id === sourceNodeId) : void 0;
			const first = graph.nodes[0];
			const position = source ? {
				x: source.position.x + 360,
				y: source.position.y + 60
			} : first ? {
				x: first.position.x + 360,
				y: first.position.y + 200
			} : {
				x: 80,
				y: -160
			};
			const node = await projection.addNode({
				type: "ai-response",
				position,
				data: {
					label: "",
					lines: body.split("\n"),
					type: "ai-response",
					ai: {
						question: question ?? "",
						steps: []
					}
				}
			});
			if (sourceNodeId !== void 0) {
				if (source) await projection.addEdge({
					id: `e-${Date.now()}`,
					source: sourceNodeId,
					target: node.id,
					animated: true,
					sourceHandle: "handle-bottom-source"
				});
			}
			return {
				nodeId: node.id,
				type: "ai-response",
				label: "",
				lineCount: node.data.lines.length,
				content: body,
				connectedTo: sourceNodeId ?? null
			};
		}
	})));
	return () => {
		for (const dispose of disposers.reverse()) dispose();
	};
}
//#endregion
//#region lib/types/graph-ask.js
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
/**
* Run one of the four mindgraph tools against a folded graph snapshot.
* @param graph - folded graph document.
* @param name - tool name.
* @param args - model-provided arguments.
* @returns the canonical tool result (plain JSON value).
*/
async function runGraphTool(graph, name, args) {
	const nodes = graph.nodes;
	const edges = graph.edges;
	switch (name) {
		case "list_node_labels": {
			const startIndex = typeof args.startIndex === "number" ? args.startIndex : 0;
			const limit = typeof args.limit === "number" ? args.limit : 10;
			const nodeList = nodes.slice(startIndex, startIndex + limit).map((n) => ({
				id: n.id,
				label: headingOf(n.data.lines),
				lineCount: n.data.lines.length
			}));
			const allEdges = edges.map((e) => ({
				id: e.id,
				source: e.source,
				target: e.target
			}));
			return {
				nodes: nodeList,
				totalNodes: nodes.length,
				edges: allEdges,
				totalEdges: edges.length
			};
		}
		case "node_info": {
			const nodeId = String(args.nodeId ?? "");
			const node = nodes.find((x) => x.id === nodeId);
			if (!node) return { error: "Node not found" };
			const lines = node.data.lines;
			const incomingEdges = edges.filter((e) => e.target === nodeId).map((e) => ({
				edgeId: e.id,
				sourceNodeId: e.source,
				sourceLabel: headingOf(nodes.find((n) => n.id === e.source)?.data.lines)
			}));
			const outgoingEdges = edges.filter((e) => e.source === nodeId).map((e) => ({
				edgeId: e.id,
				targetNodeId: e.target,
				targetLabel: headingOf(nodes.find((n) => n.id === e.target)?.data.lines)
			}));
			const headings = [];
			for (const [index, line] of lines.entries()) {
				const match = line.match(/^(#{1,6})\s+(.*)/);
				if (match) {
					const headingLevel = match[1]?.length ?? 0;
					headings.push({
						level: headingLevel,
						startLine: index + 1,
						text: match[2]?.trim() ?? ""
					});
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
					totalOutgoing: outgoingEdges.length
				},
				note: "使用 read_line(nodeId, startLine, endLine) 读取指定行范围内容"
			};
		}
		case "read_line": {
			const nodeId = typeof args.nodeId === "string" ? args.nodeId : "";
			const node = nodes.find((x) => x.id === nodeId);
			if (!node) return { error: "Node not found" };
			const lines = node.data.lines;
			const totalLines = lines.length;
			const startLine = typeof args.startLine === "number" ? args.startLine : NaN;
			const endLineIn = typeof args.endLine === "number" ? args.endLine : startLine;
			const startIdx = startLine - 1;
			if (!Number.isInteger(startIdx) || startIdx < 0 || startIdx >= totalLines) return {
				error: "Start line out of bounds",
				availableRange: `1 - ${totalLines}`,
				totalLines
			};
			const endIdx = Math.min(Number.isInteger(endLineIn) ? endLineIn - 1 : startIdx, totalLines - 1);
			if (endIdx < startIdx) return {
				error: "End line before start line",
				availableRange: `1 - ${totalLines}`,
				totalLines
			};
			const selectedLines = lines.slice(startIdx, endIdx + 1);
			return {
				content: selectedLines.join("\n"),
				startLine,
				endLine: endIdx + 1,
				lineCount: selectedLines.length,
				totalLines
			};
		}
		case "search_keyword": {
			const query = String(args.query ?? "");
			const nodeId = typeof args.nodeId === "string" ? args.nodeId : void 0;
			const caseSensitive = args.caseSensitive === true;
			const useRegex = args.useRegex === true;
			const limit = typeof args.limit === "number" ? args.limit : 20;
			let targetNodes = nodes;
			if (nodeId !== void 0) {
				const node = nodes.find((x) => x.id === nodeId);
				if (!node) return { error: "Node not found" };
				targetNodes = [node];
			}
			let regex = null;
			if (useRegex) try {
				regex = new RegExp(query, caseSensitive ? "" : "i");
			} catch {
				return { error: "Invalid regex pattern" };
			}
			const matches = [];
			for (const node of targetNodes) {
				const lines = node.data.lines;
				for (const [index, line] of lines.entries()) {
					if (matches.length >= limit) break;
					let matched = false;
					if (regex) matched = regex.test(line);
					else if (caseSensitive) matched = line.includes(query);
					else matched = line.toLowerCase().includes(query.toLowerCase());
					if (matched) {
						const preview = line.length > 160 ? `${line.slice(0, 160)}...` : line;
						matches.push({
							nodeId: node.id,
							nodeLabel: node.data.label,
							lineNumber: index + 1,
							line,
							preview
						});
					}
				}
			}
			return {
				nodeId: nodeId ?? null,
				query,
				totalMatches: matches.length,
				matches,
				limit,
				moreResults: matches.length >= limit && matches.length > 0
			};
		}
		default: return { error: `Unknown tool: ${name}` };
	}
}
const ASK_SYSTEM_PROMPT = "你是 MindGraph 画布上的知识助手。画布由多个节点组成，每个节点是一段 Markdown 文本，节点之间可以互相连线；回答时可以用 `list_node_labels` 看节点名册与连接，用 `node_info` 读单个节点的结构、标题与连接，用 `read_line` 按行读内容，用 `search_keyword` 按关键词/正则搜行。引用画布内容时：先读相关节点的内容（至少 `node_info`，必要时 `read_line` 拿行原文），然后按节点 id 的**尾部段**写引用标签——格式 `[[画布节点 <短ID> @v<版本号> 第<A-B>行] 这里写注释说明]`；短 ID 是节点 id 最后一个 `-` 分段（最多 8 位，例如 `conv-session-...-9` 写 `9`）；`@v<版本号>` 是该节点当前的版本号（读 `node_info` 时若看到 revision 就带上，否则省略）；引用整节点时省略 `第A-B行`，无注释时省略 `] 注释]` 部分。回答基于画布已有内容，信息不足就明确说明；回答使用与用户提问相同的语言。不要考虑“保存”或“落回画布”——你的回答会自动被保存为新节点。";
/**
* Compose the ask system prompt: the built-in base (tool usage + node
* reference format) always stays; a client-provided custom prompt, when
* non-empty, is appended as an extra instruction block.
* @param custom - optional custom prompt from the settings modal.
* @returns the full system prompt.
*/
function composeAskSystemPrompt(custom) {
	const trimmed = custom.trim();
	return trimmed.length === 0 ? ASK_SYSTEM_PROMPT : `${ASK_SYSTEM_PROMPT}\n\n${trimmed}`;
}
/**
* First line of a tool call's raw argument JSON, capped for one row.
* @param args - the raw arguments string recorded on the assistant block.
* @returns the row label; empty when the call carries no arguments.
*/
function firstArgumentLine(args) {
	return ((args ?? "").trim().split("\n")[0] ?? "").slice(0, 120);
}
/** Renders the user turn for the ask loop. */
function renderUserTurn(question, references) {
	if (references.length === 0) return question;
	return `${question}\n\n以下内容来自画布引用：\n${references.map((ref, i) => {
		const range = ref.startLine !== void 0 ? ref.endLine !== void 0 && ref.endLine !== ref.startLine ? `${ref.startLine}-${ref.endLine}` : String(ref.startLine) : "整节点";
		return `[引用 ${i + 1}] 节点 ${ref.nodeId}（${range}）${ref.text ? `：\n${ref.text}` : ""}`;
	}).join("\n\n")}`;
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
async function* askMindGraph(ctx, sessionId, question, references = [], customPrompt = "", signal = new AbortController().signal) {
	const projection = ctx.mindgraph.session(sessionId);
	const graph = await projection.graph();
	if (ctx.get("llm") === void 0) {
		yield {
			kind: "error",
			message: "LLM service is not available; the ask route works only in a profile with an LLM adapter"
		};
		return;
	}
	const selection = ctx.get("agentDefaultModel")?.currentSelection();
	if (selection === void 0) {
		yield {
			kind: "error",
			message: "no default model configured; set the agent-default-model settings before asking"
		};
		return;
	}
	const steps = [];
	/** Complete result text per tool-call id, folded into the settled flow. */
	const toolResults = /* @__PURE__ */ new Map();
	const firstRef = references[0];
	const cited = firstRef ? graph.nodes.find((n) => n.id === firstRef.nodeId) : void 0;
	const position = cited ? {
		x: cited.position.x + 420,
		y: cited.position.y
	} : {
		x: 80,
		y: 80
	};
	const nodeId = `ai-${Date.now()}`;
	await projection.addNode({
		id: nodeId,
		type: "ai-response",
		position,
		data: {
			label: "",
			lines: [],
			type: "ai-response",
			question,
			ai: {
				question,
				steps: []
			}
		}
	});
	if (firstRef && cited) {
		const edgeId = `edge-ai-${Date.now()}`;
		const isTargetOnLeft = position.x < cited.position.x;
		const sourceHandle = firstRef.startLine !== void 0 ? isTargetOnLeft ? `handle-p-left-${firstRef.startLine}` : `handle-p-right-${firstRef.startLine}` : "handle-bottom-source";
		await projection.addEdge({
			id: edgeId,
			source: firstRef.nodeId,
			target: nodeId,
			animated: true,
			...sourceHandle === void 0 ? {} : { sourceHandle }
		});
		yield {
			kind: "node",
			nodeId,
			edgeId
		};
	} else yield {
		kind: "node",
		nodeId
	};
	const finalize = async (content) => {
		const lines = content.split("\n");
		const flow = [];
		for (const step of steps) if (step.tool !== void 0) {
			const outcome = step.callId === void 0 ? void 0 : toolResults.get(step.callId);
			flow.push({
				kind: "tool",
				name: step.tool,
				label: step.label,
				status: step.status === "error" ? "error" : outcome !== void 0 && !outcome.isError ? "done" : "running",
				...step.status !== "error" && outcome !== void 0 && outcome.text.length > 0 ? { body: outcome.text } : {}
			});
		} else if (step.label.trim().length > 0) flow.push({
			kind: "reasoning",
			text: step.label
		});
		if (content.trim().length > 0) flow.push({
			kind: "text",
			from: 1,
			to: lines.length
		});
		await projection.updateNode(nodeId, {
			label: headingOf(lines),
			lines,
			type: "ai-response",
			question,
			...flow.length > 0 ? { flow } : {},
			ai: {
				question,
				steps: steps.map((step) => ({
					label: step.label,
					...step.tool === void 0 ? {} : { tool: step.tool },
					status: step.status
				}))
			}
		});
		return nodeId;
	};
	const askId = SessionId(`canvas-ask-${Date.now()}`);
	const channel = new AskEventChannel();
	const handle = await ctx.agents.create({
		sessionId: askId,
		meta: { cwd: ctx.get("workspace")?.cwd?.() ?? process.cwd() },
		agentOptions: {
			provider: selection.provider,
			model: selection.model,
			...selection.reasoningEffort === void 0 ? {} : { reasoningEffort: selection.reasoningEffort }
		},
		signal,
		setup: (agentCtx) => {
			installMindGraphTools(agentCtx, true, sessionId);
			agentCtx.systemPrompt?.section({
				name: "mindgraph:ask",
				order: 0,
				complete: true,
				text: composeAskSystemPrompt(customPrompt)
			});
		}
	});
	try {
		const disposeStream = ctx.on("agent/assistant-stream", ({ agent: subject, frame }) => {
			if (subject.id !== askId) return;
			if (frame.type !== "chunk") return;
			const chunk = frame.chunk;
			if (chunk.type === "reasoning-delta") channel.push({
				kind: "thinking",
				text: chunk.text
			});
			else if (chunk.type === "text-delta") channel.push({
				kind: "text",
				delta: chunk.text
			});
			else if (chunk.type === "tool-call-delta") channel.push({
				kind: "tool-call",
				name: chunk.name ?? "",
				arguments: chunk.argumentsDelta,
				index: chunk.index,
				id: chunk.id
			});
		});
		const toolNamesById = /* @__PURE__ */ new Map();
		const disposeEvents = ctx.on("session/event", (session, event) => {
			if (session.id !== askId) return;
			if (event.type === "assistant/message") {
				const blocks = event.data.message.content;
				const hasToolCall = blocks.some((b) => b.type === "tool-call");
				for (const block of blocks) if (block.type === "reasoning") {
					const text = (block.text ?? "").trim();
					if (text.length > 0) steps.push({
						label: text,
						status: "info"
					});
				} else if (block.type === "text" && hasToolCall) {
					const text = block.text?.trim() ?? "";
					if (text.length > 0) steps.push({
						label: text,
						status: "info"
					});
				} else if (block.type === "tool-call") {
					steps.push({
						label: firstArgumentLine(block.arguments),
						tool: block.name ?? "",
						...block.id === void 0 ? {} : { callId: String(block.id) },
						status: "running"
					});
					if (block.id !== void 0) toolNamesById.set(String(block.id), block.name ?? "");
				}
			} else if (event.type === "tool/result") {
				const failed = event.data.message.isError === true;
				const raw = event.data.message.content.filter((b) => b.type === "text").map((b) => b.text ?? "").join("").trim();
				const callId = String(event.data.message.source?.callId ?? "");
				if (callId.length > 0) {
					toolResults.set(callId, {
						text: raw,
						isError: failed
					});
					channel.push({
						kind: "tool-result",
						id: callId,
						text: raw,
						isError: failed
					});
				}
				if (failed) {
					const errorText = raw.replace(/^Error:\s*/i, "");
					const tool = toolNamesById.get(callId);
					steps.push({
						label: errorText.length > 0 ? errorText : "tool result failed",
						...tool === void 0 ? {} : { tool },
						status: "error"
					});
				}
			}
		});
		handle.agent.followup(createUserMessage({
			content: [{
				type: "text",
				text: renderUserTurn(question, references)
			}],
			source: { kind: "user" }
		}));
		const idle = handle.agent.whenIdle().then(() => {
			channel.end();
		});
		for await (const event of channel) {
			signal.throwIfAborted();
			yield event;
		}
		await idle;
		disposeStream();
		disposeEvents();
		let finalText = "";
		try {
			const events = handle.agent.session.snapshotEvents();
			for (let i = events.length - 1; i >= 0; i -= 1) {
				const event = events[i];
				if (event && event.type === "assistant/message") {
					const text = event.data.message.content.filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n");
					if (text.trim().length > 0) {
						finalText = text;
						break;
					}
				}
			}
		} catch {}
		yield {
			kind: "done",
			nodeId: await finalize(finalText.length > 0 ? finalText : "（未产生文本回答）")
		};
	} finally {
		await handle.dispose().catch(() => {});
	}
}
/** A tiny async channel used to pump agent frames through a generator. */
var AskEventChannel = class {
	queue = [];
	waiters = [];
	ended = false;
	push(value) {
		const waiter = this.waiters.shift();
		if (waiter !== void 0) waiter({
			value,
			done: false
		});
		else this.queue.push(value);
	}
	/** Close the channel: the iterator drains the queue, then finishes. */
	end() {
		this.ended = true;
		while (this.waiters.length > 0) {
			const waiter = this.waiters.shift();
			if (waiter === void 0) continue;
			waiter({
				value: void 0,
				done: true
			});
		}
	}
	async *[Symbol.asyncIterator]() {
		while (true) {
			const next = this.queue.shift();
			if (next !== void 0) {
				yield next;
				continue;
			}
			if (this.ended) return;
			const value = await new Promise((resolve) => this.waiters.push(resolve));
			if (value.done) return;
			yield value.value;
		}
	}
};
//#endregion
//#region lib/types/conversation.js
/** Text of a message-producing event, or null for non-message events. */
function transcriptText(event) {
	switch (event.type) {
		case "user/message": {
			const source = event.data.source;
			if (source?.kind !== "user" || source.form !== void 0) return null;
			const text = event.data.content.filter((part) => part.type === "text").map((part) => typeof part.text === "string" ? part.text : "").join("\n");
			return text.trim().length > 0 ? {
				seq: event.seq,
				role: "user",
				text
			} : null;
		}
		case "assistant/message": {
			const content = event.data.message.content;
			const parts = [];
			const textParts = [];
			const thinking = [];
			const tools = [];
			for (const part of content) if (part.type === "text") {
				const text = typeof part.text === "string" ? part.text : "";
				parts.push({
					kind: "text",
					text
				});
				textParts.push(text);
			} else if (part.type === "reasoning") {
				const text = (typeof part.text === "string" ? part.text : "").trim();
				if (text.length === 0) continue;
				parts.push({
					kind: "reasoning",
					text
				});
				thinking.push(text);
			} else if (part.type === "tool-call" && typeof part.id === "string" && typeof part.name === "string" && part.name.length > 0) {
				const call = {
					id: part.id,
					name: part.name,
					arguments: typeof part.arguments === "string" ? part.arguments : ""
				};
				parts.push({
					kind: "tool",
					call
				});
				tools.push(call);
			}
			const text = textParts.join("\n\n");
			if (text.trim().length === 0 && thinking.length === 0 && tools.length === 0) return null;
			return {
				seq: event.seq,
				turn: event.data.turn,
				role: "assistant",
				text,
				...thinking.length > 0 ? { thinking } : {},
				...tools.length > 0 ? { tools } : {},
				...parts.length > 0 ? { parts } : {}
			};
		}
		default: return null;
	}
}
/** Deterministic read-only node id for a transcript message. */
function transcriptNodeId(sessionId, seq) {
	return `conv-${sessionId}-${seq}`;
}
/** Vertical gap between transcript cards (mirrors the canvas layout). */
const CHAIN_GAP = 56;
/**
* Approximate a card's rendered height before the client measures it: card
* insets, the question header, the collapsed process group (one 24px row),
* and one 21px line per markdown line. Paragraph wrapping is not counted, so
* a wide card is under-estimated — deliberate, an over-estimate would leave
* holes on a narrow board.
*/
function estimateCardHeight(data) {
	const hasProcess = (data.flow?.some((part) => part.kind !== "text") ?? false) || (data.thinking?.length ?? 0) > 0 || (data.ai?.steps.length ?? 0) > 0;
	return 28 + (data.question === void 0 ? 0 : 32) + (hasProcess ? 32 : 0) + Math.max(1, data.lines.length) * 21;
}
/**
* Fold a session's raw log into a read-only transcript chain, positioned
* left of the free-form board.
* @param ctx - host context; `ctx.sessionQuery` must be provided.
* @param sessionId - session whose transcript to materialize.
* @returns the chain (nodes + mainline edges), or null when the session has
*   no readable transcript (unknown / still seeded empty).
*/
async function materializeConversation(ctx, sessionId) {
	const sessionQuery = ctx.get("sessionQuery");
	if (sessionQuery === void 0) return null;
	let events;
	try {
		events = (await sessionQuery.readSession(sessionId)).events;
	} catch {
		return null;
	}
	const messages = [];
	const toolResults = /* @__PURE__ */ new Map();
	for (const event of events) {
		if (event.type !== "tool/result") continue;
		const callId = event.data.message.source?.callId;
		if (typeof callId !== "string") continue;
		const text = event.data.message.content.filter((part) => part.type === "text").map((part) => typeof part.text === "string" ? part.text : "").join("\n").trim();
		if (!toolResults.has(callId)) toolResults.set(callId, {
			text,
			isError: event.data.message.isError === true
		});
	}
	for (const event of events) {
		const message = transcriptText(event);
		if (message !== null) messages.push(message);
	}
	if (messages.length === 0) return null;
	const turns = groupIntoTurns(messages);
	const nodes = [];
	const edges = [];
	let previousId;
	let nextY = 0;
	for (const turn of turns) {
		const id = transcriptNodeId(sessionId, turn.seq);
		const thinking = turn.role === "assistant" && (turn.thinking !== void 0 || turn.tools !== void 0) ? buildThinkingTrace(turn, toolResults) : void 0;
		const flow = turn.role === "assistant" ? buildFlow(turn, toolResults) : void 0;
		const data = {
			label: turn.role === "user" ? `问:${firstLineOf(turn.answer)}` : `答:${firstLineOf(turn.answer)}`,
			lines: turn.text.split("\n"),
			type: "text",
			readonly: true,
			source: {
				sessionId,
				seq: turn.seq,
				role: turn.role
			},
			mainline: true,
			...turn.question !== void 0 ? { question: turn.question } : {},
			...flow !== void 0 && flow.length > 0 ? { flow } : {},
			...thinking !== void 0 && thinking.length > 0 ? { thinking } : {}
		};
		nodes.push({
			id,
			type: "text",
			position: {
				x: 0,
				y: nextY
			},
			data
		});
		nextY += estimateCardHeight(data) + CHAIN_GAP;
		if (previousId !== void 0) edges.push({
			id: `conv-edge-${previousId}-${id}`,
			source: previousId,
			target: id,
			animated: false,
			sourceHandle: "handle-bottom-source"
		});
		previousId = id;
	}
	return {
		nodes,
		edges
	};
}
/** Prefix every line of a user message as a markdown blockquote header. */
function quoteUserText(text) {
	return text.split("\n").map((line) => `> ${line}`).join("\n");
}
/**
* Group the extracted messages into canvas nodes: every user question merges
* with all assistant step messages of the turn that follows it — one agent
* turn → one card. An agent turn is a single thought: its reasoning, tool
* calls, narration and final answer belong on one card's flow, never on one
* card per step. A user message with no reply yet stays standalone.
*/
function groupIntoTurns(messages) {
	const turns = [];
	let pendingUser;
	let group;
	/** Close the open assistant group into one card (consuming its question). */
	const flush = () => {
		if (group === void 0) return;
		const user = pendingUser;
		pendingUser = void 0;
		const answer = (group.parts.length > 0 ? group.parts.flatMap((part) => part.kind === "text" ? [part.text] : []) : group.text).join("\n\n");
		const header = user === void 0 ? "" : quoteUserText(user.text);
		const text = user === void 0 ? answer : answer.trim().length === 0 ? header : `${header}\n\n${answer}`;
		turns.push({
			seq: user?.seq ?? group.seq,
			role: "assistant",
			text,
			answer,
			...user === void 0 ? {} : { question: user.text },
			...group.thinking.length > 0 ? { thinking: group.thinking } : {},
			...group.tools.length > 0 ? { tools: group.tools } : {},
			...group.parts.length > 0 ? { parts: group.parts } : {}
		});
		group = void 0;
	};
	for (const message of messages) {
		if (message.role === "user") {
			flush();
			if (pendingUser !== void 0) turns.push({
				seq: pendingUser.seq,
				role: "user",
				text: pendingUser.text,
				answer: pendingUser.text
			});
			pendingUser = message;
			continue;
		}
		if (group === void 0 || group.turn === void 0 || message.turn !== group.turn) {
			flush();
			group = {
				turn: message.turn,
				seq: message.seq,
				text: [],
				thinking: [],
				tools: [],
				parts: []
			};
		}
		group.text.push(message.text);
		if (message.thinking !== void 0) group.thinking.push(...message.thinking);
		if (message.tools !== void 0) group.tools.push(...message.tools);
		if (message.parts !== void 0) group.parts.push(...message.parts);
	}
	flush();
	if (pendingUser !== void 0) turns.push({
		seq: pendingUser.seq,
		role: "user",
		text: pendingUser.text,
		answer: pendingUser.text
	});
	return turns;
}
/**
* Build the ordered thinking timeline for one assistant message: reasoning
* blocks first, then one invocation per tool call. Matched outcomes fold in
* a result line — successful results are dropped by the renderer anyway
* (matching ask-loop), so only failures and argument lines appear.
*/
function buildThinkingTrace(message, toolResults) {
	const steps = [];
	for (const text of message.thinking ?? []) steps.push({
		label: text,
		status: "info"
	});
	for (const tool of message.tools ?? []) {
		const outcome = toolResults.get(tool.id);
		const args = tool.arguments.trim().split("\n")[0] ?? "";
		steps.push({
			label: args.length > 0 ? args.slice(0, 120) : "",
			tool: tool.name,
			status: "running"
		});
		if (outcome !== void 0 && outcome.text.length > 0 && outcome.isError) steps.push({
			label: outcome.text.slice(0, 240),
			tool: tool.name,
			status: "error"
		});
	}
	return steps;
}
/**
* Build the ordered body flow for one agent turn: reasoning and tool
* rows at their transcript positions, text parts pointing at their line
* ranges in the composed node text. The text ranges use the same composition
* as `groupIntoTurns` (questions rendered as a blockquote header, answer
* blocks joined by one blank line), so paragraph handles and line references
* keep their anchors.
* @param turn - the materialized turn.
* @param toolResults - outcomes paired by tool-call id.
* @returns ordered parts, or undefined when the message has nothing to show.
*/
function buildFlow(turn, toolResults) {
	const parts = turn.parts;
	if (parts === void 0 || parts.length === 0) return void 0;
	const headerLines = turn.question === void 0 ? 0 : quoteUserText(turn.question).split("\n").length;
	let line = headerLines === 0 ? 1 : headerLines + 2;
	const flow = [];
	for (const part of parts) {
		if (part.kind === "reasoning") {
			flow.push({
				kind: "reasoning",
				text: part.text
			});
			continue;
		}
		if (part.kind === "tool") {
			const outcome = toolResults.get(part.call.id);
			const args = part.call.arguments.trim().split("\n")[0] ?? "";
			flow.push({
				kind: "tool",
				name: part.call.name,
				label: args.length > 0 ? args.slice(0, 120) : "",
				status: outcome !== void 0 && !outcome.isError ? "done" : "running",
				...outcome !== void 0 && !outcome.isError && outcome.text.length > 0 ? { body: outcome.text } : {}
			});
			if (outcome !== void 0 && outcome.text.length > 0 && outcome.isError) flow.push({
				kind: "tool",
				name: part.call.name,
				label: outcome.text.slice(0, 240),
				status: "error"
			});
			continue;
		}
		const count = part.text.split("\n").length;
		if (part.text.trim().length > 0) flow.push({
			kind: "text",
			from: line,
			to: line + count - 1
		});
		line += count + 1;
	}
	return flow.length > 0 ? flow : void 0;
}
/** First non-empty line of a block of text (for the node label). */
function firstLineOf(text) {
	return (text.split("\n").map((s) => s.trim()).find((s) => s.length > 0) ?? "…").slice(0, 48);
}
//#endregion
//#region lib/types/api.js
/** Thrown when a request body exceeds its route's ceiling. */
var BodyTooLargeError = class extends Error {};
/**
* Read the whole request body, refusing bodies past `limit`.
* @param req - the incoming request.
* @param limit - maximum accepted body length in bytes.
* @returns the raw UTF-8 body.
*/
function readBody(req, limit) {
	return new Promise((resolve, reject) => {
		let size = 0;
		const chunks = [];
		req.on("data", (chunk) => {
			size += chunk.length;
			if (size > limit) {
				req.pause();
				reject(new BodyTooLargeError());
				return;
			}
			chunks.push(chunk);
		});
		req.on("end", () => {
			resolve(Buffer.concat(chunks).toString("utf8"));
		});
		req.on("error", reject);
	});
}
/** Brand a validated inbound session id for the service boundary. */
function sessionIdOf(value) {
	return brandString(value);
}
/**
* Validate an incoming ordered body flow. Malformed entries reject the whole
* node (the wire edge stays strict), while an absent flow stays absent.
* @param raw - the untrusted `data.flow` value.
* @returns the normalized parts, or undefined when the shape is invalid.
*/
function parseFlow(raw) {
	if (raw === void 0) return void 0;
	if (!Array.isArray(raw)) return void 0;
	const parts = [];
	for (const item of raw) {
		if (typeof item !== "object" || item === null) return void 0;
		const part = item;
		if (part.kind === "reasoning") {
			if (typeof part.text !== "string") return void 0;
			parts.push({
				kind: "reasoning",
				text: part.text
			});
		} else if (part.kind === "tool") {
			if (typeof part.name !== "string" || typeof part.label !== "string") return void 0;
			if (part.status !== "running" && part.status !== "done" && part.status !== "error") return void 0;
			if (part.body !== void 0 && typeof part.body !== "string") return void 0;
			parts.push({
				kind: "tool",
				name: part.name,
				label: part.label,
				status: part.status,
				...typeof part.body === "string" ? { body: part.body } : {}
			});
		} else if (part.kind === "text") {
			if (typeof part.from !== "number" || typeof part.to !== "number") return void 0;
			if (!Number.isFinite(part.from) || !Number.isFinite(part.to)) return void 0;
			parts.push({
				kind: "text",
				from: part.from,
				to: part.to
			});
		} else return;
	}
	return parts;
}
/**
* Validate the raw POST body into a graph target, or undefined when the body
* is not well-formed. Strict enough to guard the projection's invariants
* (ids, types, positions, and data are all shape-checked at the wire edge).
*/
function parseGraphTarget(request) {
	const rawNodes = request.nodes;
	const rawEdges = request.edges;
	if (rawNodes !== void 0 && !Array.isArray(rawNodes)) return void 0;
	if (rawEdges !== void 0 && !Array.isArray(rawEdges)) return void 0;
	const nodes = [];
	for (const item of rawNodes ?? []) {
		if (typeof item !== "object" || item === null) return void 0;
		const raw = item;
		if (typeof raw.id !== "string" || raw.id.length === 0) return void 0;
		if (raw.type !== "text" && raw.type !== "ai-response") return void 0;
		const position = raw.position;
		if (typeof position !== "object" || position === null) return void 0;
		if (typeof position.x !== "number" || typeof position.y !== "number") return void 0;
		const data = raw.data;
		if (typeof data !== "object" || data === null) return void 0;
		if (typeof data.label !== "string" || data.type !== raw.type) return void 0;
		if (!Array.isArray(data.lines) || !data.lines.every((line) => typeof line === "string")) return void 0;
		if (data.ai !== void 0) {
			const ai = data.ai;
			if (typeof ai !== "object" || ai === null) return void 0;
			if (typeof ai.question !== "string") return void 0;
			if (!Array.isArray(ai.steps)) return void 0;
			for (const step of ai.steps) {
				if (typeof step !== "object" || step === null) return void 0;
				const s = step;
				if (typeof s.label !== "string" || typeof s.status !== "string") return void 0;
				if (s.tool !== void 0 && typeof s.tool !== "string") return void 0;
			}
		}
		if (data.question !== void 0 && typeof data.question !== "string") return void 0;
		const flow = parseFlow(data.flow);
		if (data.flow !== void 0 && flow === void 0) return void 0;
		const parsed = {
			label: data.label,
			lines: [...data.lines],
			type: raw.type,
			...data.width !== void 0 && typeof data.width === "number" && Number.isFinite(data.width) ? { width: data.width } : {},
			...data.bgColor !== void 0 && typeof data.bgColor === "string" && data.bgColor.length > 0 ? { bgColor: data.bgColor } : {},
			...data.fontSize !== void 0 && typeof data.fontSize === "number" && Number.isFinite(data.fontSize) ? { fontSize: data.fontSize } : {},
			...data.showThinking === false ? { showThinking: false } : {},
			...data.readonly === true ? { readonly: true } : {},
			...data.mainline === true ? { mainline: true } : {},
			...data.question !== void 0 && typeof data.question === "string" && data.question.length > 0 ? { question: data.question } : {},
			...flow !== void 0 ? { flow } : {},
			...data.thinking !== void 0 && Array.isArray(data.thinking) ? { thinking: data.thinking.map((step) => {
				if (typeof step !== "object" || step === null) return {
					label: "",
					status: "info"
				};
				const s = step;
				return {
					label: typeof s.label === "string" ? s.label : "",
					status: s.status === "done" || s.status === "error" || s.status === "info" || s.status === "running" ? s.status : "info",
					...typeof s.tool === "string" ? { tool: s.tool } : {}
				};
			}) } : {},
			...data.source !== void 0 && typeof data.source === "object" && data.source !== null ? { source: {
				sessionId: String(data.source.sessionId),
				seq: Number(data.source.seq),
				role: data.source.role === "assistant" ? "assistant" : "user"
			} } : {}
		};
		if (data.ai !== void 0) parsed.ai = {
			question: data.ai.question,
			steps: data.ai.steps.map((step) => {
				const s = step;
				return {
					label: s.label,
					status: s.status,
					...s.tool !== void 0 ? { tool: s.tool } : {}
				};
			})
		};
		nodes.push({
			id: raw.id,
			type: raw.type,
			position: {
				x: position.x,
				y: position.y
			},
			data: parsed
		});
	}
	const edges = [];
	for (const item of rawEdges ?? []) {
		if (typeof item !== "object" || item === null) return void 0;
		const raw = item;
		if (typeof raw.id !== "string" || raw.id.length === 0) return void 0;
		if (typeof raw.source !== "string" || raw.source.length === 0) return void 0;
		if (typeof raw.target !== "string" || raw.target.length === 0) return void 0;
		if (raw.label !== void 0 && typeof raw.label !== "string") return void 0;
		if (raw.animated !== void 0 && typeof raw.animated !== "boolean") return void 0;
		if (raw.sourceHandle !== void 0 && typeof raw.sourceHandle !== "string") return void 0;
		edges.push({
			id: raw.id,
			source: raw.source,
			target: raw.target,
			...raw.label !== void 0 ? { label: raw.label } : {},
			...raw.animated !== void 0 ? { animated: raw.animated } : {},
			...raw.sourceHandle !== void 0 ? { sourceHandle: raw.sourceHandle } : {}
		});
	}
	return {
		nodes,
		edges
	};
}
/** True when a folded node equals a wire target node (data includes `ai` + readonly markers). */
function sameNode(current, target) {
	return current.type === target.type && current.position.x === target.position.x && current.position.y === target.position.y && current.data.label === target.data.label && current.data.type === target.data.type && current.data.lines.length === target.data.lines.length && current.data.lines.every((line, index) => line === target.data.lines[index]) && JSON.stringify(current.data.ai ?? null) === JSON.stringify(target.data.ai ?? null) && (current.data.readonly ?? void 0) === target.data.readonly && (current.data.mainline ?? void 0) === target.data.mainline && (current.data.width ?? void 0) === target.data.width && (current.data.bgColor ?? void 0) === target.data.bgColor && (current.data.fontSize ?? void 0) === target.data.fontSize && (current.data.showThinking ?? void 0) === target.data.showThinking && (current.data.question ?? void 0) === target.data.question && JSON.stringify(current.data.flow ?? null) === JSON.stringify(target.data.flow ?? null) && JSON.stringify(current.data.thinking ?? null) === JSON.stringify(target.data.thinking ?? null) && JSON.stringify(current.data.source ?? null) === JSON.stringify(target.data.source ?? null);
}
/** True when a folded edge equals a wire target edge. */
function sameEdge(current, target) {
	return current.source === target.source && current.target === target.target && (current.label ?? void 0) === (target.label ?? void 0) && (current.animated ?? void 0) === (target.animated ?? void 0) && (current.sourceHandle ?? void 0) === (target.sourceHandle ?? void 0);
}
/**
* Register the `/mindgraph/*` routes on the web server.
* @param ctx - host context; `ctx.mindgraph` must already be provided.
*/
function applyMindGraphApi(ctx) {
	const service = ctx.mindgraph;
	const answer405 = (res) => {
		res.writeHead(405, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ error: "method not allowed" }));
	};
	const answer413 = (res) => {
		res.writeHead(413, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ error: "request body too large" }));
	};
	const answer400 = (res, error) => {
		res.writeHead(400, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ error }));
	};
	const answer500 = (res, message) => {
		if (res.headersSent || res.writableEnded) return void 0;
		res.writeHead(500, { "Content-Type": "application/json" });
		res.end(JSON.stringify({ error: message }));
	};
	const graphRoute = async (req, res) => {
		const sessionId = sessionIdOf(new URL(req.url ?? "/", "http://localhost").searchParams.get("sessionId") ?? "");
		if (sessionId.length === 0) {
			answer400(res, "sessionId query parameter is required");
			return;
		}
		if (req.method === "GET") {
			const graph = await service.session(sessionId).graph();
			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify(graph));
			return;
		}
		if (req.method === "POST") {
			let raw;
			try {
				raw = await readBody(req, MAX_GRAPH_BODY_BYTES);
			} catch (error) {
				if (error instanceof BodyTooLargeError) {
					answer413(res);
					return;
				}
				throw error;
			}
			let request;
			try {
				request = JSON.parse(raw);
			} catch {
				answer400(res, "invalid JSON body");
				return;
			}
			const target = parseGraphTarget(request);
			if (target === void 0) {
				answer400(res, "invalid graph body: nodes and edges must be well-formed");
				return;
			}
			const projection = service.session(sessionId);
			const current = await projection.graph();
			const targetNodes = new Map(target.nodes.map((node) => [node.id, node]));
			const targetEdges = new Map(target.edges.map((edge) => [edge.id, edge]));
			const currentNodes = new Map(current.nodes.map((node) => [node.id, node]));
			const currentEdges = new Map(current.edges.map((edge) => [edge.id, edge]));
			const targetNodeIds = new Set(targetNodes.keys());
			for (const node of currentNodes.values()) if (!targetNodes.has(node.id)) await projection.removeNode(node.id);
			const afterNodes = await projection.graph();
			for (const edge of afterNodes.edges) {
				const endpointsLive = targetNodeIds.has(edge.source) && targetNodeIds.has(edge.target);
				if (!targetEdges.has(edge.id) && !(edge.id.startsWith("edge-ai-") && endpointsLive) && !(edge.id.startsWith("conv-edge-") && endpointsLive)) await projection.removeNode(edge.id);
			}
			for (const node of target.nodes) {
				const current = currentNodes.get(node.id);
				if (current === void 0 || !sameNode(current, node)) await projection.addNode({
					id: node.id,
					type: node.type,
					position: node.position,
					data: node.data
				});
			}
			for (const edge of target.edges) {
				if (!targetNodeIds.has(edge.source) || !targetNodeIds.has(edge.target)) continue;
				const current = currentEdges.get(edge.id);
				if (current === void 0 || !sameEdge(current, edge)) await projection.addEdge({
					id: edge.id,
					source: edge.source,
					target: edge.target,
					...edge.label !== void 0 ? { label: edge.label } : {},
					...edge.animated !== void 0 ? { animated: edge.animated } : {},
					...edge.sourceHandle !== void 0 ? { sourceHandle: edge.sourceHandle } : {}
				});
			}
			const graph = await projection.graph();
			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify(graph));
			return;
		}
		answer405(res);
	};
	/** Materialize route: append new transcript messages to the canvas as
	read-only chain nodes. Incremental: nodes already on the board (keyed
	by `conv-{sessionId}-{seq}`) are left untouched — no reconciliation,
	no deletion — so repeated visits only ever add what is new. The user
	edits by cloning a node, never by mutating the materialized chain. */
	const materializeRoute = async (req, res) => {
		const sessionId = sessionIdOf(new URL(req.url ?? "/", "http://localhost").searchParams.get("sessionId") ?? "");
		if (sessionId.length === 0) {
			answer400(res, "sessionId query parameter is required");
			return;
		}
		if (req.method !== "POST") {
			answer405(res);
			return;
		}
		const chain = await materializeConversation(ctx, sessionId);
		if (chain === null) {
			const graph = await service.session(sessionId).graph();
			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify({
				...graph,
				added: 0
			}));
			return;
		}
		const projection = service.session(sessionId);
		let current = await projection.graph();
		const chainIds = new Set(chain.nodes.map((node) => node.id));
		let added = 0;
		const removedAssistantPresentation = (() => {
			for (const node of current.nodes) if (node.id.startsWith("conv-") && !chainIds.has(node.id) && node.data.source?.role === "assistant") {
				const d = node.data;
				return {
					...d.width !== void 0 ? { width: d.width } : {},
					...d.bgColor !== void 0 ? { bgColor: d.bgColor } : {},
					...d.fontSize !== void 0 ? { fontSize: d.fontSize } : {},
					...d.showThinking === false ? { showThinking: false } : {}
				};
			}
		})();
		for (const node of current.nodes) if (node.id.startsWith("conv-") && !chainIds.has(node.id)) await projection.removeNode(node.id);
		current = await projection.graph();
		const currentNodes = new Map(current.nodes.map((node) => [node.id, node]));
		const currentEdges = new Map(current.edges.map((edge) => [edge.id, edge]));
		for (const node of chain.nodes) {
			const existing = currentNodes.get(node.id);
			if (existing === void 0) {
				const inherit = node.data.source?.role === "assistant" && node.data.lines.length > 0 ? removedAssistantPresentation : void 0;
				const data = inherit === void 0 ? node.data : {
					...node.data,
					...inherit
				};
				await projection.addNode({
					id: node.id,
					type: node.type,
					position: node.position,
					data
				});
				added += 1;
				continue;
			}
			const data = existing.data;
			if (!(data.lines.length !== node.data.lines.length || data.lines.some((line, index) => line !== node.data.lines[index]) || (data.type ?? "text") !== node.data.type || (data.question ?? void 0) !== (node.data.question ?? void 0) || JSON.stringify(data.flow ?? null) !== JSON.stringify(node.data.flow ?? null) || JSON.stringify(data.thinking ?? null) !== JSON.stringify(node.data.thinking ?? null))) continue;
			await projection.updateNode(node.id, {
				...node.data,
				...data.width !== void 0 ? { width: data.width } : {},
				...data.bgColor !== void 0 ? { bgColor: data.bgColor } : {},
				...data.fontSize !== void 0 ? { fontSize: data.fontSize } : {},
				...data.showThinking === false ? { showThinking: false } : {},
				...data.width === void 0 && removedAssistantPresentation?.width !== void 0 ? { width: removedAssistantPresentation.width } : {},
				...data.bgColor === void 0 && removedAssistantPresentation?.bgColor !== void 0 ? { bgColor: removedAssistantPresentation.bgColor } : {},
				...data.fontSize === void 0 && removedAssistantPresentation?.fontSize !== void 0 ? { fontSize: removedAssistantPresentation.fontSize } : {},
				...data.showThinking !== false && removedAssistantPresentation?.showThinking === false ? { showThinking: false } : {}
			});
		}
		for (const edge of chain.edges) {
			if (!chainIds.has(edge.source) || !chainIds.has(edge.target)) continue;
			if (currentEdges.has(edge.id)) continue;
			await projection.addEdge({
				id: edge.id,
				source: edge.source,
				target: edge.target,
				...edge.sourceHandle !== void 0 ? { sourceHandle: edge.sourceHandle } : {}
			});
		}
		const graph = await projection.graph();
		res.writeHead(200, { "Content-Type": "application/json" });
		res.end(JSON.stringify({
			...graph,
			added
		}));
	};
	/**
	* Ask route: POST one question (+ optional canvas references) to the
	* MindGraph canvas AI, streaming progress events as SSE and materializing
	* the answer as an `ai-response` node when finished.
	*/
	const askRoute = async (req, res) => {
		const sessionId = sessionIdOf(new URL(req.url ?? "/", "http://localhost").searchParams.get("sessionId") ?? "");
		if (sessionId.length === 0) {
			answer400(res, "sessionId query parameter is required");
			return;
		}
		if (req.method !== "POST") {
			answer405(res);
			return;
		}
		let raw;
		try {
			raw = await readBody(req, MAX_ASK_BODY_BYTES);
		} catch (error) {
			if (error instanceof BodyTooLargeError) {
				answer413(res);
				return;
			}
			throw error;
		}
		let request;
		try {
			request = JSON.parse(raw);
		} catch {
			answer400(res, "invalid JSON body");
			return;
		}
		if (typeof request.question !== "string" || request.question.trim().length === 0) {
			answer400(res, "question must be a non-empty string");
			return;
		}
		if (request.prompt !== void 0 && typeof request.prompt !== "string") {
			answer400(res, "prompt must be a string");
			return;
		}
		const references = [];
		if (request.references !== void 0) {
			if (!Array.isArray(request.references)) {
				answer400(res, "references must be an array");
				return;
			}
			for (const item of request.references) {
				if (typeof item !== "object" || item === null) continue;
				const ref = item;
				if (typeof ref.nodeId !== "string" || ref.nodeId.length === 0) continue;
				const parsed = { nodeId: ref.nodeId };
				if (typeof ref.startLine === "number") parsed.startLine = ref.startLine;
				if (typeof ref.endLine === "number") parsed.endLine = ref.endLine;
				if (typeof ref.text === "string") parsed.text = ref.text;
				references.push(parsed);
			}
		}
		res.writeHead(200, {
			"Content-Type": "text/event-stream; charset=utf-8",
			"Cache-Control": "no-cache",
			Connection: "keep-alive",
			"X-Accel-Buffering": "no"
		});
		res.flushHeaders();
		const controller = new AbortController();
		const onClose = () => {
			controller.abort();
		};
		req.on("close", onClose);
		const send = (event) => {
			if (res.writableEnded || res.destroyed) return;
			res.write(`data: ${JSON.stringify(event)}\n\n`);
		};
		try {
			for await (const event of askMindGraph(ctx, sessionId, request.question, references, request.prompt ?? "", controller.signal)) {
				send(event);
				if (event.kind === "done") break;
			}
		} catch (error) {
			if (!controller.signal.aborted) send({
				kind: "error",
				message: error instanceof Error ? error.message : String(error)
			});
		} finally {
			req.removeListener("close", onClose);
			if (!res.writableEnded) res.end();
		}
	};
	const disposers = [];
	const revisionRoute = async (req, res) => {
		const sessionId = sessionIdOf(new URL(req.url ?? "/", "http://localhost").searchParams.get("sessionId") ?? "");
		if (sessionId.length === 0) {
			answer400(res, "sessionId query parameter is required");
			return;
		}
		const projection = ctx.mindgraphVersions?.session(sessionId);
		if (req.method === "GET") {
			const nodeId = new URL(req.url ?? "/", "http://localhost").searchParams.get("nodeId");
			if (nodeId === null || nodeId.length === 0) {
				answer400(res, "nodeId query parameter is required");
				return;
			}
			const history = await projection?.history(nodeId);
			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify(history ?? {
				current: 0,
				versions: []
			}));
			return;
		}
		if (req.method !== "POST") {
			answer405(res);
			return;
		}
		let raw;
		try {
			raw = await readBody(req, MAX_GRAPH_BODY_BYTES);
		} catch (error) {
			if (error instanceof BodyTooLargeError) {
				answer413(res);
				return;
			}
			throw error;
		}
		let request;
		try {
			request = JSON.parse(raw);
		} catch {
			answer400(res, "invalid JSON body");
			return;
		}
		if (typeof request.nodeId !== "string" || request.nodeId.length === 0) {
			answer400(res, "nodeId must be a non-empty string");
			return;
		}
		if (projection === void 0) {
			answer500(res, "mindgraph-versions service is not provided");
			return;
		}
		let revision;
		if (request.lines !== void 0) {
			if (!Array.isArray(request.lines) || !request.lines.every((line) => typeof line === "string")) {
				answer400(res, "lines must be an array of strings");
				return;
			}
			revision = await projection.saveRevision(request.nodeId, request.lines);
		} else revision = await projection.ensureRevision(request.nodeId, []);
		res.writeHead(200, { "Content-Type": "application/json" });
		res.end(JSON.stringify({
			nodeId: request.nodeId,
			revision
		}));
	};
	const revisionLinesRoute = async (req, res) => {
		const sessionId = sessionIdOf(new URL(req.url ?? "/", "http://localhost").searchParams.get("sessionId") ?? "");
		if (sessionId.length === 0) {
			answer400(res, "sessionId query parameter is required");
			return;
		}
		const nodeId = new URL(req.url ?? "/", "http://localhost").searchParams.get("nodeId");
		const revision = Number(new URL(req.url ?? "/", "http://localhost").searchParams.get("revision"));
		if (nodeId === null || nodeId.length === 0 || !Number.isInteger(revision) || revision < 1) {
			answer400(res, "nodeId and revision query parameters are required");
			return;
		}
		const lines = await ctx.mindgraphVersions?.session(sessionId).linesOf(nodeId, revision);
		res.writeHead(200, { "Content-Type": "application/json" });
		res.end(JSON.stringify(lines ?? null));
	};
	ctx.inject(["webServer"], (webCtx) => {
		disposers.push(webCtx.webServer.register({
			kind: "exact",
			path: "/mindgraph/graph",
			handler: (req, res) => {
				graphRoute(req, res).catch((error) => {
					answer500(res, error instanceof Error ? error.message : String(error));
				});
			}
		}), webCtx.webServer.register({
			kind: "exact",
			path: "/mindgraph/materialize",
			handler: (req, res) => {
				materializeRoute(req, res).catch((error) => {
					answer500(res, error instanceof Error ? error.message : String(error));
				});
			}
		}), webCtx.webServer.register({
			kind: "exact",
			path: "/mindgraph/ask",
			handler: (req, res) => {
				askRoute(req, res).catch((error) => {
					answer500(res, error instanceof Error ? error.message : String(error));
				});
			}
		}), webCtx.webServer.register({
			kind: "exact",
			path: "/mindgraph/revision",
			handler: (req, res) => {
				revisionRoute(req, res).catch((error) => {
					answer500(res, error instanceof Error ? error.message : String(error));
				});
			}
		}), webCtx.webServer.register({
			kind: "exact",
			path: "/mindgraph/revision/lines",
			handler: (req, res) => {
				revisionLinesRoute(req, res).catch((error) => {
					answer500(res, error instanceof Error ? error.message : String(error));
				});
			}
		}));
	});
	ctx.effect(() => () => {
		for (const disposer of disposers.splice(0)) disposer();
	}, "mindgraph: host API routes");
}
//#endregion
//#region lib/types/versions.js
/** Defer an empty-history call so it never reads a pristine document as "loaded". */
const EMPTY = {
	current: 0,
	versions: []
};
/** One open KV unit per context, shared by every session projection. */
const versionsUnitByContext = /* @__PURE__ */ new WeakMap();
function applyMindGraphVersionsService(ctx) {
	ctx.provide("mindgraphVersions", { session(sessionId) {
		return createVersionsProjection(ctx, sessionId);
	} });
}
/** The per-session storage key for one node's history. */
const recordKey = (sessionId, nodeId) => `${sessionId}:${nodeId}`;
/** The storage layout stores ONE record per session whose value is a nodeId →
history map (single putRecord per session; load seeds from it). */
function createVersionsProjection(ctx, sessionId) {
	let cache;
	const openUnit = async () => {
		const cached = versionsUnitByContext.get(ctx);
		if (cached !== void 0) return cached;
		const opening = (async () => {
			const storage = ctx.get("storage");
			if (storage === void 0) throw new Error("mindgraph-versions: storage service is not provided");
			const backend = storage.backend.get("json");
			if (backend.kv === void 0) throw new Error("mindgraph-versions: json storage backend has no kv facet");
			return backend.kv.open({
				name: "mindgraph_versions",
				version: 1,
				tables: ["revisions"],
				hasGlobal: false
			});
		})();
		versionsUnitByContext.set(ctx, opening);
		return opening;
	};
	/** In-memory history map, seeded from storage on first read. */
	const load = async () => {
		if (cache !== void 0) return cache;
		const { tables } = await (await openUnit()).loadAll();
		const rows = tables.revisions;
		const map = /* @__PURE__ */ new Map();
		if (rows !== null && typeof rows === "object") for (const [key, raw] of Object.entries(rows)) {
			if (typeof raw !== "object" || raw === null) continue;
			const value = raw;
			if (typeof value.current !== "number" || !Array.isArray(value.versions)) continue;
			const versions = value.versions.filter((v) => typeof v === "object" && v !== null && typeof v.revision === "number" && Array.isArray(v.lines) && v.lines.every((line) => typeof line === "string") && typeof v.at === "number");
			if (versions.length > 0) map.set(key, {
				current: value.current,
				versions
			});
		}
		cache = map;
		return map;
	};
	const persist = async (map) => {
		const unit = await openUnit();
		for (const [key, history] of map) await unit.putRecord("revisions", key, history);
	};
	const historyOf = async (nodeId) => {
		return (await load()).get(recordKey(sessionId, nodeId)) ?? EMPTY;
	};
	/** Append a snapshot when the node's lines differ from the latest one. */
	const snapshot = async (nodeId, lines) => {
		const map = await load();
		const key = recordKey(sessionId, nodeId);
		const existing = map.get(key) ?? EMPTY;
		const last = existing.versions.at(-1);
		if (last !== void 0 && last.lines.length === lines.length && last.lines.every((line, index) => line === lines[index])) return last.revision;
		const revision = (last?.revision ?? 0) + 1;
		const versions = [...existing.versions, {
			revision,
			lines: [...lines],
			at: Date.now()
		}];
		const next = new Map(map);
		next.set(key, {
			current: revision,
			versions
		});
		cache = next;
		await persist(next);
		return revision;
	};
	return {
		ensureRevision: (nodeId, lines) => snapshot(nodeId, lines),
		saveRevision: (nodeId, lines) => snapshot(nodeId, lines),
		history: async (nodeId) => {
			const history = await historyOf(nodeId);
			return {
				current: history.current,
				versions: history.versions.map((v) => ({
					revision: v.revision,
					lines: [...v.lines],
					at: v.at
				}))
			};
		},
		linesOf: async (nodeId, revision) => {
			const found = (await historyOf(nodeId)).versions.find((v) => v.revision === revision);
			return found === void 0 ? void 0 : [...found.lines];
		},
		clearNode: async (nodeId) => {
			const map = await load();
			const key = recordKey(sessionId, nodeId);
			if (!map.has(key)) return;
			const next = new Map(map);
			next.delete(key);
			cache = next;
			await persist(next);
		}
	};
}
//#endregion
//#region lib/types/index.js
const name = "mindgraph";
const inject = [
	"tools",
	"sessionQuery",
	"agents",
	"sessions"
];
function apply(ctx) {
	applyMindGraphService(ctx);
	applyMindGraphVersionsService(ctx);
	applyMindGraphApi(ctx);
	ctx.logger.info("mindgraph: host plugin ready");
}
//#endregion
export { apply, inject, name };
