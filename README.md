---
description: "MindGraph knowledge-graph whiteboard for the dsh web client: a ReactFlow canvas and graph tools, with host routes for graph load/save and streamed AI ask."
kind: "package-bundle"
---

# dsh-plugin-mindgraph

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![dsh](https://img.shields.io/badge/dsh-0.2.x-4b8dff)](https://github.com/deepseek-ai/deepseek-harness)

English | [中文](README.zh.md)

## Summary

`dsh-plugin-mindgraph` brings the MindGraph whiteboard into a dsh Web session. Registering the package adds a **画布 / Canvas** tab to the conversation view list; the tab replaces the chat body with a ReactFlow canvas where the user lays out nodes and edges. Node content is stored as lines (one per paragraph). The host half owns the graph document (persistence, tools, describe/search) and mounts the `/mindgraph/*` routes (graph load/save, SSE ask) on the web server; the browser half renders and edits the same authoritative document through those routes.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)
- [License](#license)

-----

<a id="use-this-package"></a>
## Use this package

This package is a DSH plugin bundle (`cordis.patch.yml`), installed into a profile rather than shipped in the default Web profile. Install it with the DSH CLI:

```sh
dsh plugin --profile web add dsh-plugin-mindgraph
```

Or link a local checkout / tarball (`pnpm pack` produces `dsh-plugin-mindgraph-<version>.tgz` and rewrites workspace peers to version ranges):

```sh
dsh plugin --profile web add ./path/to/dsh-plugin-mindgraph
dsh plugin --profile web add ./dsh-plugin-mindgraph-0.1.2-alpha.3.tgz
```

Restart DSH afterwards — the host half loads with the server process and the canvas arrives as a conversation view tab. Then:

1. Open any session and switch the view tab to **Canvas**.
2. **＋ New node** adds a text node; type paragraphs inside it.
3. Type in the bottom host composer and press `Enter` — while the canvas is active, `AskComposerOverlay` routes the draft to the **canvas ask** (a native dsh agent) and streams the answer into an `ai-response` node. Ask uses the agent default model; without one configured the ask endpoint answers `503`.

### Notes

- The host keeps the authoritative graph document in a per-session storage KvUnit; the graph tools read it during a canvas ask.
- Graph load, save, materialize, and ask go through the host's `/mindgraph/*` routes (`graph` / `materialize` / `ask` / `revision`); canvas edits persist through the same save route.
- **The graph tools are internal**: they are NOT registered in the global tool registry. Canvas asks run on a native dsh agent and the tools are installed only into that transient agent's scoped context via `installMindGraphTools` (see `src/graph-ask.ts`). They will not leak to other conversation agents until explicitly installed (`installMindGraphTools` / `installMindGraphMaterialize` in `src/tools.ts`).

### Interaction & shortcuts

The canvas is built around three actions — **edit nodes, arrange nodes, pan the view** — and the modifier keys split them apart so they never interfere:

- **Double-click node text** enters edit mode (the text becomes a textarea). While editing:
  - `Ctrl` / `Cmd` + `Enter` commits and exits
  - `Escape` cancels (no save)
  - Clicking outside commits; the box height is screen-constrained (`vh * 0.92`, scaled with the canvas zoom) and the view centers on it on entry
- **`Delete` / `Backspace`** deletes the selected nodes and their edges (inert inside inputs)
- **`Ctrl` + drag** moves a node without touching text selection (selection takeover is skipped)
- **`Space` + drag** pans the canvas: nodes become non-draggable while held, wheel pans
- **`Alt` + wheel** temporary scroll mode: wheel pans (OS menu-bar focus is also suppressed)
- **`Shift` + wheel** horizontal scroll: pairs with temporary scroll mode
- The toolbar's **Zoom / Scroll toggle** is the persistent scroll-mode switch; the modifiers are only temporary while held and do not flip that switch
- The toolbar's **Arrange button** re-lays the whole board in one step: the conversation mainline (`mainline` nodes) becomes a vertical spine in `source.seq` order, branch cards hang off it on the side they were dragged to, and disconnected nodes stack in a column to the right. Same input always yields the same layout, and the operation is one undo step (`Ctrl+Z` restores the old arrangement).
- Modifiers inside inputs / textareas / contentEditable always pass through — the host shortcuts are never stolen

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Document model

The graph is one serializable document: `MindGraph { nodes, edges }`. Each `MindNode` carries `type` (`text` | `ai-response`), a position, `data.lines` (paragraph lines), and presentation/content flags (`readonly`, `mainline`, `source`, `question`, `flow`, `width`, `bgColor`, `fontSize`, `thinking`). `question` and `flow` describe a conversation card: the prompt header and the answer's ordered text/reasoning/tool parts. Text parts point at 1-based line ranges in `lines`, so paragraph handles and line references keep their anchors; stripping both yields a plain output block. The host keeps the authoritative copy in a **per-session** storage KvUnit; the browser half reads and writes the same document through the `/mindgraph/graph` route, so each session has its own independent canvas — no global sharing.

### Host half

`src/index.ts` is the node-half plugin: it reveals the `mindgraph` service (`graph()`, `save()`, `load()`, `reset()`, `node()`, `addNode()`, `updateNode()`, `removeNode()`, `addEdge()`, `describe()`, `search()`) and the `mindgraphVersions` revision service, and installs the `/mindgraph/*` host routes (`src/api.ts`): graph load/save as JSON round-trips, `/mindgraph/materialize` incremental conversation mainline, `/mindgraph/ask` as a streamed SSE answer, `/mindgraph/revision` version snapshot read/write. The four graph tools plus `put_node` live in `src/tools.ts` and are deliberately not registered into the global tool registry — the canvas ask loop executes them directly (`runGraphTool`), so no other agent sees them.

### Browser half

`src/client/index.ts` is the `dsh.client` browser plugin. It registers a `conversation.view` slot entry (`id: 'mindgraph'`, `order: 20`) and mounts `MindGraphRoot`, which composes the header, panel, and text-node components. The canvas is ReactFlow; `graph-api.ts` is the browser-side client for the host's `/mindgraph/*` routes (graph fetch/save, SSE ask, revision), so the UI edits the authoritative graph and streams AI asks through it.

### Conversation mainline (materialize + merge)

On canvas open, `conversation.ts` folds the session's conversation log into a read-only mainline chain (`materializeConversation`): **each agent turn** — one user question plus every assistant step message answering it — becomes one `conv-{sessionId}-{seq}` node, stacked vertically by the previous card's estimated height and connected end-to-end by `conv-edge-*` edges; nodes carry `readonly: true` (clone-only, never edit in place) and `mainline: true` (blue conversation accent). The fold is idempotent per `seq`, so repeated visits only append new turns. `groupIntoTurns` folds all step messages of the same session `turn` into that one card — a turn is one thought on the board, so its reasoning, tool calls, narration and final answer never split into a card per step. The question is carried as `question`, the answer's ordered blocks as `flow` (reasoning/tool rows interleave with the text), while `buildThinkingTrace` keeps the flat reasoning/tool timeline for nodes without a flow. The canvas renders each contiguous run of reasoning/tool rows as one step-process group (a single 24px disclosure over a capped, edge-faded scroll body, like the chat transcript) and the text ranges between groups. A tool row carries its family title (`读取`, `运行命令`, `搜索`, …) and the call's most telling argument as the summary (file path, command, query), so a collapsed group reads like the official tool cards; expanding it draws the call's **complete result** through the same ui-primitives material the chat uses (`ReadBlock` for file tools, `TerminalBlock` for shell tools). Reasoning rows are the chat's think block: the same 24px disclosure, the same compact Markdown body indented under the title, and a preview that advances paragraph-by-paragraph while the block streams. The old assistant node is absorbed and its presentation — width/color/font/thinking visibility — is inherited. A card's pen and the right-click menu read the same per-block action matrix, so both entry points offer the same rows. Blocks fall into three kinds: a **note** edits in place (and can clone); a **conversation card** — a canvas answer with question and process — cannot edit in place, because its process rows are anchored to line ranges and its thinking is not in the textarea, so it offers *Convert to note* in place plus clone and *Clone as note*; a **read-only transcript card** is host-owned and only clones (`Clone`, `Clone as note`), so removing process from the mainline is always clone-then-convert. The right-click menu adds reference and clipboard rows around that matrix. Referencing the newest assistant card as a whole turns the ask into the next **official** conversation turn: the composer drops the chip, submits the typed question through the host composer (so the 对话 tab shows it), and the canvas materializes that turn once it settles. A line range, a second reference, a user card, or an earlier block keeps the question canvas-scoped.

### Node versions (`src/versions.ts`)

Versions are **lazy**: a snapshot is written only when a node is referenced (the reference tag carries the version) or the user saves one from the settings popover — editing alone never bumps a revision. Documents live in a dedicated KvUnit (`mindgraph_versions`, per session), keyed `sessionId:nodeId`, with a monotonic `revision`. Reference tags resolve against these snapshots (line relocation); the settings popover's "Save version" button writes one manually.

### Ask loop (native dsh agent)

`src/graph-ask.ts` no longer hand-rolls an LLM loop — it drives **first-class dsh agents**: `ctx.agents.create` creates a transient session, installs the four read-only graph tools on the scoped context, pipes `assistant-stream` frames through an async channel into SSE, reads the final text from the session snapshot after `whenIdle()`, and finalizes into the host-precreated `ai-response` node. The session id is bound by closure (`installMindGraphTools(agentCtx, readOnly, sessionId)`); tool bodies do not rely on plugin service injection.

### Auto-arrange

The toolbar's **Arrange** button (`src/client/layout.ts`, pure and deterministic) lays the mainline into a vertical spine in `source.seq` order, stacks branches beside their anchor on the side they hang (depth capped), and collects disconnected nodes into a single right column. It is one undo step (`Ctrl+Z` restores the old layout) and fits the viewport afterwards.

### Locale

All product copy lives in the `mindgraph` namespace of `dsh-client-locale` (`zh`/`en` dictionaries in `src/client/locale.ts`); components read it through the bound `t` thunk.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [dsh-tools](../../core/tools/README.md) — the tool registry and `defineTool` contract the four graph tools use.
- [dsh-storage](../../storage/storage/README.md) — the KvUnit backend the graph document persists in.
- [dsh-client-ui-conversation](../ui-conversation/README.md) — the conversation surface owning the `conversation.view` slot this package registers into.
- [Architecture](docs/ARCHITECTURE.md) — host/client split, Cordis services, routes, and persistent events.
- [Development](docs/DEVELOPMENT.md) — build, test, packaging, and local installation.

-----

<a id="model-experience"></a>
## Model Experience

### Graph canvas tools

#### What the model sees

The model sees the four graph tools — `list_node_labels`, `node_info`, `read_line`, `search_keyword` — only inside a canvas ask. Canvas asks run on a **native dsh agent** driven by `ctx.agents.create` (`src/graph-ask.ts`); the tools are installed into that transient agent's scoped context via `installMindGraphTools` and executed directly with `runGraphTool`, never registered in the global tool registry. `list_node_labels` returns the node roster plus connectivity; `node_info` returns one node's structure, headings, and connections; `read_line` reads line ranges; `search_keyword` finds lines by keyword or regex. Tool results are compact single-line JSON so the model gets the same document the user sees. The model can also cite a canvas node in an answer with the tag syntax below (`<shortId>` resolves by unique prefix over the node id's tail segment; `@v<n>` pins the node's version at citation time; `第<a-b>行` locates a line range).

##### Reference tag syntax

```markdown
[[画布节点 <shortId> @v<n> 第<a-b>行] 注释]
```

#### Token effect

Per-call cost proportional to the returned excerpt: the roster for `list_node_labels`, one node's structure for `node_info`, and only the requested or matched lines for the two search tools.

#### KV Cache effect

Prefix-stable while the tool schemas and their order are unchanged; nothing in the graph state is folded into the prompt, so canvas edits do not invalidate cache reuse.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits are current package constraints.

- **The mainline is not editable in place** — read-only `conv-*` conversation nodes can only be cloned (the `克隆`/Clone button or context menu); you cannot edit their content on the chain. The conversation log is the sole source of truth for the mainline — edits go to a clone branch.
- **Versions are lazy, manual/reference-triggered snapshots** — editing a node does not auto-produce a version history; to keep a node's state recoverable, reference it (which writes a tag-carrying revision) or hit "Save version".
- **Per-session, but not workspace-scoped documents** — each session owns its canvas; graphs do not leak across sessions, but there is no workspace-directory partitioning convention yet.
- **Auto-arrange repositions nodes, not edge routing** — the mainline stays vertical and branches hug their side; user-customized edge paths are out of scope and edges re-render against the new anchors after an arrange.

-----

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The package builds as a split package: `tsconfig.host.json` (node half) and `tsconfig.client.json` (browser half) under a solution `tsconfig.json`. The junction `packages/client/dsh-mindgraph` resolves to this directory; keep `tsdown.config.ts` on relative imports (never machine-specific absolute paths). `npm pack` runs `scripts/check-dist.mjs` (the `prepack` hook), which fails when `lib/` or `lib/client.js` is missing or was built under a different package name. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

</details>
-----

<a id="license"></a>
## License

MIT — see [LICENSE](LICENSE).
