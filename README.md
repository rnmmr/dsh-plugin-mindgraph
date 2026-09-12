---
description: "MindGraph knowledge-graph whiteboard for the dsh web client: a ReactFlow canvas and graph tools, with host routes for graph load/save and streamed AI ask."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-mindgraph

English | [中文](README.zh.md)

## Summary

`dsh-client-mindgraph` brings the MindGraph whiteboard into a dsh Web session. Registering the package adds a **画布 / Canvas** tab to the conversation view list; the tab replaces the chat body with the ReactFlow canvas where the user lays out nodes and edges. Node content is stored as lines (one per paragraph); the AI ask flow streams an answer into an `ai-response` node on the same canvas.

The host half owns the graph document (persistence, tools, describe/search), registers the four graph-reading tools, and mounts the `/mindgraph/*` routes (graph load/save, SSE ask with abort) on the web server; the browser half renders and edits the same authoritative document through those routes.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

This package is bundled into the web profile (`dsh-web-app`), so it loads automatically in a web session. Use it:

1. Open any session and switch the view tab to **画布**.
2. **＋ 新建节点** adds a text node; type paragraphs inside it.
3. **✦ AI 提问** opens the AI ask bar and streams the answer into an `ai-response` node. Ask uses the agent default model; without one configured the ask endpoint answers `503`.

### Notes

- The host keeps the authoritative graph document in storage KvUnit; the four tools read it during a conversation.
- Graph load, save, and ask go through the host's `/mindgraph/*` routes; canvas edits persist through the same save route.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Document model

The graph is one serializable document: `MindGraph { nodes, edges }`. Each `MindNode` carries `type` (`text` | `ai-response`), a position, and `data.lines` (paragraph lines). The host keeps the authoritative copy inside a storage KvUnit; the browser half reads and writes the same document through the `/mindgraph/graph` route.

### Host half

`src/index.ts` is the node-half plugin: it reveals the `mindgraph` service (`graph()`, `save()`, `load()`, `reset()`, `node()`, `addNode()`, `updateNode()`, `removeNode()`, `addEdge()`, `describe()`, `search()`) and registers four tools through `ctx.tools.register(defineTool(...))`. `src/api.ts` mounts the `/mindgraph/*` routes on the web server: graph load/save as JSON round-trips, ask as a streamed SSE answer, and abort for in-flight asks.

### Browser half

`src/client/index.ts` is the `dsh.client` browser plugin. It registers a `conversation.view` slot entry (`id: 'mindgraph'`, `order: 20`) and mounts `MindGraphRoot`, which composes the header, panel, and text-node components. The canvas is ReactFlow; `graph-api.ts` is the browser-side client for the host's `/mindgraph/*` routes (graph fetch/save, SSE ask), so the UI edits the authoritative graph and streams AI asks through it.

### Locale

All product copy lives in the `mindgraph` namespace of `dsh-client-locale` (`zh`/`en` dictionaries in `src/client/locale.ts`); components read it through the bound `t` thunk.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [dsh-tools](../../../packages/core/tools/README.md) — the tool registry and `defineTool` contract the four graph tools use.
- [dsh-storage](../../../packages/storage/storage/README.md) — the KvUnit backend the graph document persists in.
- [dsh-client-ui-conversation](../ui-conversation/README.md) — the conversation surface owning the `conversation.view` slot this package registers into.

-----

<a id="model-experience"></a>
## Model Experience

### Graph canvas tools

#### What the model sees

The model sees the four graph tools — `list_node_labels`, `node_info`, `read_line`, `search_keyword` — each with its exact name, description, and JSON schema. `list_node_labels` returns the node roster plus connectivity; `node_info` returns one node's structure, headings, and connections; `read_line` reads line ranges; `search_keyword` finds lines by keyword or regex. Tool results are rendered as compact single-line JSON so the model gets the same document the user sees.

#### Token effect

Per-call cost proportional to the returned excerpt: the roster for `list_node_labels`, one node's structure for `node_info`, and only the requested or matched lines for the two search tools.

#### KV Cache effect

Prefix-stable while the tool schemas and their order are unchanged; nothing in the graph state is folded into the prompt, so canvas edits do not invalidate cache reuse.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits are current package constraints.

- **Graph document is global, not per-session** — the KvUnit holds one document shared across sessions. Per-session documents are deferred work.
- **No undo/redo, no multi-branch versioning** — editing a node replaces its content. Branch-aware persistence (e.g. message-edit style version events) is deferred.

-----

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The package builds as a split package: `tsconfig.host.json` (node half) and `tsconfig.client.json` (browser half) under a solution `tsconfig.json`. The junction `packages/client/dsh-mindgraph` resolves to this directory; keep `tsdown.config.ts` on relative imports (never machine-specific absolute paths).

</details>