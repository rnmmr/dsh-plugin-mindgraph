---
description: "MindGraph whiteboard for the DSH web client: cards, edges, and a canvas AI that puts answers back on the board."
kind: "package-bundle"
---

# dsh-plugin-mindgraph

[![npm](https://img.shields.io/npm/v/dsh-plugin-mindgraph)](https://www.npmjs.com/package/dsh-plugin-mindgraph) [![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![dsh](https://img.shields.io/badge/dsh-0.2.x-4b8dff)](https://github.com/deepseek-ai/deepseek-harness)

English | [中文](README.md)

## Summary

A whiteboard tab for DSH sessions. Drop cards, connect them, and ask the canvas a question — the answer appears as a new card on the same board. Each session has its own canvas, and the conversation is materialized as a read-only spine you can branch from by cloning a card.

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

It's a plugin bundle (`cordis.patch.yml`), not part of the stock Web profile. Install it with the DSH CLI:

```sh
dsh plugin --profile web add dsh-plugin-mindgraph
```

Or install from a local checkout / tarball (`pnpm pack` produces `dsh-plugin-mindgraph-<version>.tgz` and rewrites workspace peers to version ranges):

```sh
dsh plugin --profile web add ./path/to/dsh-plugin-mindgraph
dsh plugin --profile web add ./dsh-plugin-mindgraph-0.1.2-alpha.3.tgz
```

Restart DSH after installing — the host half loads with the server, and the canvas shows up as a conversation view tab. Then:

1. Open any session and switch the view tab to **画布 / Canvas**.
2. **＋ New node** drops a text card; double-click to type.
3. Type in the normal composer and press `Enter` — while the canvas is active, `AskComposerOverlay` routes the draft to the canvas ask (a native DSH agent) and streams the answer into an `ai-response` card. It uses the session's default model; if none is configured the ask endpoint answers `503`.

### Notes

- The host keeps the board document in a per-session storage unit; the canvas tools read it during an ask.
- Load, save, materialize, ask and revision calls all go through the host's `/mindgraph/*` routes.
- The graph tools are internal: they are not in the global tool registry. Canvas asks run on a transient DSH agent and the tools are installed only into that agent's scoped context via `installMindGraphTools` (`src/graph-ask.ts`), so other conversation agents cannot see them.

### Interaction & shortcuts

Three actions share the canvas — **edit cards, arrange cards, pan the view** — and modifier keys keep them from stepping on each other:

- **Double-click a card** to edit. `Ctrl` / `Cmd` + `Enter` saves and exits, `Escape` cancels, clicking outside saves. The editor height is capped to the viewport (`vh * 0.92`, scaled with zoom) and the view centers on it.
- **`Delete` / `Backspace`** removes the selected cards and their edges (ignored while typing).
- **`Ctrl` + drag** moves a card without starting a text selection.
- **`Space` + drag** pans the canvas; cards stop being draggable while held.
- **`Alt` + wheel** temporarily pans (also blocks the OS menu-bar focus).
- **`Shift` + wheel** scrolls horizontally (works with temporary scroll mode).
- The toolbar's **Zoom / Scroll** button is the persistent scroll-mode switch; holding a modifier is temporary and does not flip it.
- The toolbar's **Arrange** button re-lays the board in one step: conversation mainline cards (`mainline`) form a vertical spine ordered by `source.seq`, branches hang off their anchor on the side they were dragged to, and disconnected cards stack in a right-hand column. Same input gives the same layout, and it is one undo step (`Ctrl+Z` restores the old positions).
- Modifiers inside inputs, textareas and contentEditable always pass through; host shortcuts keep working.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Document model

The board is one serializable document: `MindGraph { nodes, edges }`. Each `MindNode` has `type` (`text` | `ai-response`), a position, `data.lines` (paragraph lines) and presentation/content flags (`readonly`, `mainline`, `source`, `question`, `flow`, `width`, `bgColor`, `fontSize`, `thinking`). `question` and `flow` describe a conversation card: the prompt header plus the ordered text/reasoning/tool parts. Text parts point at 1-based line ranges in `lines`, so paragraph handles and line references keep their anchors; dropping both leaves a plain output block. The host owns the authoritative copy in a per-session storage unit; the browser reads and writes the same document through `/mindgraph/graph`. No global sharing between sessions.

### Host half

`src/index.ts` is the Node-side plugin. It provides `ctx.mindgraph` (`graph()`, `save()`, `load()`, `reset()`, `node()`, `addNode()`, `updateNode()`, `removeNode()`, `addEdge()`, `describe()`, `search()`) and `ctx.mindgraphVersions`, and installs the `/mindgraph/*` routes (`src/api.ts`): graph load/save, `/mindgraph/materialize` for the conversation spine, `/mindgraph/ask` (SSE), `/mindgraph/revision` for snapshots. The four graph tools plus `put_node` live in `src/tools.ts`; they are intentionally not registered globally, and the canvas ask loop runs them directly through `runGraphTool`.

### Browser half

`src/client/index.ts` is the `dsh.client` entry. It registers a `conversation.view` slot entry (id `mindgraph`) and mounts `MindGraphRoot` (header, toolbar, panel, node components). The canvas is ReactFlow; `graph-api.ts` calls the host routes for load/save, SSE ask and revisions.

### Conversation mainline (materialize + merge)

When the canvas opens, `conversation.ts` folds the session log into a read-only chain (`materializeConversation`): each agent turn — one user question plus all assistant step messages answering it — becomes one `conv-{sessionId}-{seq}` card, stacked vertically and linked by `conv-edge-*` edges. Cards are `readonly: true` and `mainline: true`, and the fold is idempotent per `seq`, so revisiting a board only adds new turns. `groupIntoTurns` keeps a turn's reasoning, tool calls, narration and final answer in that one card: `question` holds the prompt, `flow` holds the ordered blocks, and `buildThinkingTrace` keeps the flat timeline for cards without `flow`. Each contiguous run of reasoning/tool rows renders as one step-process disclosure (same 24px row and capped, edge-faded scroll body as chat); tool rows show a family title (`读取`, `运行命令`, `搜索`, …) and the call's most useful argument, and expanding them renders the complete result with the same ui-primitives the chat uses (`ReadBlock` for files, `TerminalBlock` for shell). Reasoning rows use the chat's think block. Cloning a card inherits width, colors, font size and thinking visibility. A card's pen button and right-click menu share the same per-block action matrix: a note edits in place and clones; a canvas conversation card converts to a note in place and offers clone / clone-as-note; a host-owned transcript card only clones (clone / clone-as-note). The right-click menu adds reference and clipboard rows. Referencing the newest assistant card as a whole turns the ask into the next official conversation turn — the composer drops the chip, submits the typed question through the host composer (visible in the chat tab), and the canvas materializes the turn when it settles. A line range, a second reference, a user card or an earlier block stays canvas-scoped.

### Node versions (`src/versions.ts`)

Versions are lazy: a snapshot is written only when a node is referenced (the reference tag carries the version) or when the user clicks "Save version" — editing alone never bumps a revision. Documents live in a per-session storage unit (`mindgraph_versions`) keyed `sessionId:nodeId`, with a monotonic `revision`. Reference tags resolve against these snapshots for line relocation.

### Ask loop (native DSH agent)

`src/graph-ask.ts` drives a first-class DSH agent via `ctx.agents.create`: it creates a transient session, installs the four read-only graph tools on the scoped context, pipes `assistant-stream` frames through an async channel into SSE, reads the final text after `whenIdle()`, and writes it into the host-precreated `ai-response` card. The session id is bound by closure (`installMindGraphTools(agentCtx, readOnly, sessionId)`), so tool bodies do not need plugin service injection.

### Auto-arrange

The toolbar's **Arrange** button (`src/client/layout.ts`, pure and deterministic) lays the mainline into a vertical spine ordered by `source.seq`, stacks branches beside their anchor on their side (depth capped), and collects disconnected cards into one right-hand column. It is one undo step (`Ctrl+Z` restores the previous layout) and fits the viewport afterwards.

### Locale

All product copy lives in the `mindgraph` namespace of `dsh-client-locale` (`zh` / `en` dictionaries in `src/client/locale.ts`); components read it through the bound `t` function.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [dsh-tools](../../core/tools/README.md) — the tool registry and `defineTool` contract the graph tools use.
- [dsh-storage](../../storage/storage/README.md) — the storage backend the board persists in.
- [dsh-client-ui-conversation](../ui-conversation/README.md) — the conversation surface owning the `conversation.view` slot.
- [Architecture](docs/ARCHITECTURE.md) — host/client split, services, routes and saved state.
- [Development](docs/DEVELOPMENT.md) — build, test, pack and install.

-----

<a id="model-experience"></a>
## Model Experience

### Graph canvas tools

#### What the model sees

Only during a canvas ask, through that transient DSH agent: `list_node_labels` returns the node roster and wiring, `node_info` returns one node's structure, headings and edges, `read_line` reads line ranges, and `search_keyword` finds lines by keyword or regex. Results are compact single-line JSON, so the model sees the same document the user sees. Answers can cite nodes with the tag syntax below (`<shortId>` resolves by unique prefix over the node id's tail, `@v<n>` pins a version, `第<a-b>行` selects a line range).

##### Reference tag syntax

```markdown
[[画布节点 <shortId> @v<n> 第<a-b>行] 注释]
```

#### Token effect

Cost per call scales with what you ask for: a roster, one node, or only the requested or matched lines.

#### KV Cache effect

Prefix-stable while the tool schemas and their order stay the same; board edits are not folded into the prompt.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- **Mainline cards are read-only.** `conv-*` cards can only be cloned (the clone button or context menu), not edited in place — the session log remains the source of truth.
- **Versions are lazy.** Editing a node does not create history; reference it (which writes a versioned tag) or click "Save version".
- **One board per session.** Boards do not leak across sessions, but there is no workspace-scoped partition yet.
- **Arrange moves cards, not edges.** Custom edge routing is not preserved; edges re-render from the new anchors.

-----

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

The package builds as a split package: `tsconfig.host.json` (host half) and `tsconfig.client.json` (client half) under the solution `tsconfig.json`. The `packages/client/dsh-mindgraph` junction points at this directory; keep `tsdown.config.ts` on relative imports (never machine-specific absolute paths). `pnpm pack` runs `scripts/check-dist.mjs` via `prepack`, which fails if `lib/` is missing or `lib/client.js` was built under a different package name. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

</details>

-----

<a id="license"></a>
### License

MIT — see [LICENSE](LICENSE).