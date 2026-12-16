---
description: "dsh Web 客户端的 MindGraph 知识图谱白板：一个 ReactFlow 画布与图谱工具，附带图谱加载/保存与流式 AI 提问的宿主路由。"
kind: "package-bundle"
---

# dsh-plugin-mindgraph

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![dsh](https://img.shields.io/badge/dsh-0.2.x-4b8dff)](https://github.com/deepseek-ai/deepseek-harness)

[English](README.md) | 中文

## 概述

`dsh-plugin-mindgraph` 把 MindGraph 白板带进 dsh Web 会话。注册本包会在会话视图列表中加入 **画布 / Canvas** 标签页；该标签页用 ReactFlow 画布替换聊天正文，用户在上面排布节点与连线。节点内容以行为单位存储（每段一行）；AI 提问流程会把答案流式写入同一画布上的 `ai-response` 节点。

宿主一半持有图谱文档（持久化、工具、describe/search），注册四个读图工具，并在 Web 服务器上挂载 `/mindgraph/*` 路由（图谱加载/保存、SSE 提问与中止）；浏览器一半通过这些路由渲染并编辑同一份权威文档。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)
- [许可](#license)

-----

<a id="use-this-package"></a>
## 使用本包

本包是一个 DSH 插件 bundle（`cordis.patch.yml`），安装到 profile 中使用，而不是随默认 Web profile 出厂。用 DSH CLI 安装：

```sh
dsh plugin --profile web add dsh-plugin-mindgraph
```

或链接本地 checkout / tarball（`pnpm pack` 产出 `dsh-plugin-mindgraph-<version>.tgz`，并把 workspace 依赖改写为版本范围）：

```sh
dsh plugin --profile web add ./path/to/dsh-plugin-mindgraph
dsh plugin --profile web add ./dsh-plugin-mindgraph-0.1.2-alpha.3.tgz
```

安装后请重启 DSH —— 宿主半边随服务器进程加载，画布会作为对话视图标签页出现。用法：

1. 打开任意会话，把视图标签切换到 **画布**。
2. **＋ 新建节点** 添加一个文本节点；在节点内分段输入文字。
3. 在底部宿主输入框（composer）直接打字按 `Enter` —— 画布激活时 `AskComposerOverlay` 会把草稿路由给**画布提问**（原生 dsh agent），答案流式写入 `ai-response` 节点。提问使用 agent 默认模型；未配置模型时提问端点返回 `503`。

### 备注

- 宿主在按会话分区的 storage KvUnit 中持有权威图谱文档；图谱工具在画布提问期间读取它。
- 图谱加载、保存、物化与提问都走宿主的 `/mindgraph/*` 路由（`graph` / `materialize` / `ask` / `revision`）；画布编辑通过同一条保存路由持久化。
- **图谱工具是内部件**：它们不会注册进全局工具注册表。画布提问走原生 dsh agent，工具通过 `installMindGraphTools` 只装进该临时 agent 的作用域上下文（见 `src/graph-ask.ts`），不会泄漏给其他会话的 agent，除非日后显式安装（`src/tools.ts` 里的 `installMindGraphTools` / `installMindGraphMaterialize`）。

### 交互与快捷键

画布围绕「**编辑节点、排布节点、平移视图**」三件事设计，修饰键负责把这三个动作拆开，避免互相干扰：

- **双击节点文本** 进入编辑态（文本区替换为 textarea）；编辑态下：
  - `Ctrl` / `Cmd` + `Enter` 提交并退出
  - `Escape` 取消（不保存）
  - 点编辑器外部自动提交；文字框高度受屏幕约束（`vh * 0.92`，随缩放等比换算），进入编辑时自动居中
- **`Delete` / `Backspace`** 删除选中的节点及其连线（在输入框内不生效）
- **`Ctrl` + 拖动** 纯拖动节点：屏蔽文本选区接管，划选文字不再误拖节点
- **`Space` + 拖动** 纯平移画布：按住期间节点不可拖，滚动即平移
- **`Alt` + 滚动** 临时滚动模式：滚轮平移画布（同时屏蔽系统菜单栏焦点）
- **`Shift` + 滚动** 横滚：临时滚动模式下配合使用
- **工具栏「缩放/滚动」按钮** 是滚动模式的常驻开关；修饰键只是按住期间的临时切换，不改变该开关
- **工具栏「自动整理」按钮** 一键重排整个画布：对话主干（`mainline` 节点）按 `source.seq` 竖排成一条中轴，分支卡片按与主干的连接分列左右贴靠，无法到达主干的孤立节点收进右侧一列；同输入永远产生同布局（确定性），且作为一步撤销记录，`Ctrl+Z` 可还原整理前的排布
- 以上修饰键在输入框 / textarea / contentEditable 内一律放行，不会抢走宿主快捷键

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部结构 —— 点击展开</summary>

### 文档模型

图谱是一份可序列化的文档：`MindGraph { nodes, edges }`。每个 `MindNode` 携带 `type`（`text` | `ai-response`）、位置、`data.lines`（段落行），以及若干展示/内容标记（`readonly`、`mainline`、`source`、`question`、`flow`、`width`、`bgColor`、`fontSize`、`thinking`）。`question` 与 `flow` 描述一张对话卡：提问头，以及回答按顺序排列的文本/思考/工具段。文本段指向 `lines` 里的 1-based 行区间，因此段落句柄与行引用仍锚在原行；去掉二者就得到纯输出块。宿主在**按会话分区**的 storage KvUnit 中持有权威副本；浏览器一半通过 `/mindgraph/graph` 路由读写同一份文档，因此不同会话各有一张独立的画布，不再全局共享。

### 宿主一半

`src/index.ts` 是 node 端插件：它提供 `mindgraph` 服务（`graph()`、`save()`、`load()`、`reset()`、`node()`、`addNode()`、`updateNode()`、`removeNode()`、`addEdge()`、`describe()`、`search()`）与 `mindgraphVersions` 版本服务（见下），并挂载 `/mindgraph/*` 路由（`src/api.ts`）：图谱加载/保存为 JSON 往返、`/mindgraph/materialize` 增量物化会话主干、`/mindgraph/ask` 流式 SSE 提问、`/mindgraph/revision` 版本快照读写。四个图谱工具与 `put_node` 位于 `src/tools.ts`，故意不注册进全局工具注册表——画布提问循环直接执行它们（`runGraphTool`），其他 agent 看不到。

### 浏览器一半

`src/client/index.ts` 是 `dsh.client` 浏览器插件。它注册一个 `conversation.view` 槽位条目（`id: 'mindgraph'`、`order: 20`），并挂载 `MindGraphRoot`——由头部、面板与文本节点组件组成。画布基于 ReactFlow；`graph-api.ts` 是宿主 `/mindgraph/*` 路由（图谱 fetch/save、SSE 提问、revision）的浏览器端客户端，因此 UI 编辑的是权威图谱，并通过这些路由流式发起 AI 提问。

### 会话主干（materialize + 合并）

打开画布时，`conversation.ts` 把当前会话的**对话日志折叠成一条只读主干链**（`materializeConversation`）：**每个 agent turn（一次提问 + 回答它的所有 assistant step 消息）组成一个 `conv-{sessionId}-{seq}` 节点**，按上一张卡片的估算高度竖直排列，边 `conv-edge-*` 首尾相接；节点标记 `readonly: true`（只能克隆，不能原位编辑）、`mainline: true`（蓝色会话主色）。增量物化按 `seq` 幂等去重，重复访问只追加新的 turn。`groupIntoTurns` 把同一 session `turn` 的所有 step 消息折叠进这一张卡片——一个 turn 在画布上就是一次思考，思考、工具调用、过程叙述和最终回答不会拆成每步一张卡片。提问存入 `question`，回答的有序块存入 `flow`（思考/工具行与文本交替），没有 flow 的节点仍由 `buildThinkingTrace` 提供扁平的思考/工具时间线；画布把每一段连续的思考/工具行渲染成一个 step-process 组（单个 24px disclosure，内容区像对话记录一样限高、上下渐隐、可滚动），文本区间穿插在组之间。工具行带工具族标题（`读取`、`运行命令`、`搜索` 等）和最有信息量的参数摘要（文件路径、命令、查询），收起状态读起来与官方工具卡一致；展开后通过对话同一套 ui-primitives 材料呈现**完整工具结果**（文件类用 `ReadBlock`，命令类用 `TerminalBlock`）。思考行就是对话里的 think 块：同样的 24px disclosure、同样的紧凑 Markdown 正文（在标题下缩进），流式时预览会按段落推进。旧 assistant 节点被吸收，展示设置——宽度/颜色/字号/思考可见性——继承到合并卡。卡片的铅笔按钮和右键菜单读同一份按块类型的操作矩阵，所以两个入口的行完全一致。块分三类：**笔记块**可就地编辑（也可克隆）；**画布对话块**——带提问和过程行的画布回答——不能就地编辑，因为过程行按行号锚定、思考也不在文本框里，所以提供就地「转为笔记」以及克隆、「克隆为笔记」；**只读主干卡**由宿主持有，只能克隆（「克隆」「克隆为笔记」），所以“在主线上去掉思考”永远是克隆后再转。右键菜单在这份矩阵之外再加引用与剪贴板行。引用**最新一张回答卡整块**时，提问会变成官方会话的下一轮：composer 去掉 chip，把用户输入的问题交给宿主 composer 提交（对话 tab 能看到），画布在该轮结束后把它物化上来。带行范围、多个引用、引用用户卡或更早的块，都仍然走画布提问。

### 节点版本（`src/versions.ts`）

版本**惰性**记录：节点被引用或用户点「保存版本」时才写快照，编辑本身不产生版本。文档存于专属 KvUnit（`mindgraph_versions`，按会话分区），键 `sessionId:nodeId`，`revision` 单调递增。标签引用靠它解析（行号重定位），设置弹窗里的「保存版本」按钮手动存档。

### 提问（原生 dsh agent）

`src/graph-ask.ts` 不再用手写 LLM 循环，而是**用 DSH 原生 agent**：`ctx.agents.create` 创建临时会话，在作用域上下文里安装四个只读图谱工具，`assistant-stream` 帧经异步通道转成 SSE，`whenIdle()` 后从会话快照读最终文本，finalize 进宿主预创建的 `ai-response` 节点。会话 id 通过闭包绑定（`installMindGraphTools(agentCtx, readOnly, sessionId)`），工具体不依赖插件 service 注入。

### 自动整理

工具栏「自动整理」（`src/client/layout.ts`，纯函数、确定性）把主干链排成竖直中轴（按 `source.seq`），分支节点按与主干连接的边分左右两侧贴靠（深度 capped），孤岛节点收进右侧单列；作为一步撤销（`Ctrl+Z` 还原），完成后 `fitView`。

### 语言环境

所有产品文案都位于 `dsh-client-locale` 的 `mindgraph` 命名空间（`src/client/locale.ts` 中的 `zh`/`en` 字典）；组件通过绑定的 `t` 函数读取。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [dsh-tools](../../core/tools/README.zh.md) —— 四个图谱工具所用的工具注册表与 `defineTool` 契约。
- [dsh-storage](../../storage/storage/README.zh.md) —— 图谱文档持久化所在的 KvUnit 后端。
- [dsh-client-ui-conversation](../ui-conversation/README.zh.md) —— 拥有本包注册进 `conversation.view` 槽位的会话界面。
- [架构说明](docs/ARCHITECTURE.md) —— 宿主/客户端拆分、Cordis 服务、路由与持久事件。
- [开发与测试指南](docs/DEVELOPMENT.md) —— 构建、测试、打包与本地安装。

-----

<a id="model-experience"></a>
## 模型体验

### 图谱画布工具

#### 模型看到什么

模型在**画布提问**时看到四个图谱工具——`list_node_labels`、`node_info`、`read_line`、`search_keyword`。它们**没有**注册进全局工具注册表：画布提问走 `ctx.agents.create` 驱动的**原生 dsh agent**（`src/graph-ask.ts`），工具通过 `installMindGraphTools` 只装进这个临时 agent 的作用域上下文，`runGraphTool` 直接执行它们。`list_node_labels` 返回节点名册与连通性；`node_info` 返回单个节点的结构、标题与连接；`read_line` 读取行范围；`search_keyword` 按关键词或正则查找行。工具结果渲染为紧凑的单行 JSON，因此模型看到的是与用户相同的文档。模型回答里还可以用下面的标签语法引用画布节点（`<shortId>` 是节点 id 尾部段唯一前缀匹配；`@v<n>` 引用该节点当时的版本；`第<a-b>行` 定位行区间）。

##### 引用标签语法

```markdown
[[画布节点 <shortId> @v<n> 第<a-b>行] 注释]
```

#### Token 影响

每次调用的成本与返回摘录成正比：`list_node_labels` 返回名册，`node_info` 返回单个节点的结构，两个搜索工具只返回被请求或匹配的行。

#### KV Cache 影响

只要工具 schema 及其顺序不变，前缀即保持稳定；图谱状态不折叠进提示词，因此画布编辑不会使缓存复用失效。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


以下限制是当前包约束。

- **主干链不可原位编辑** —— 只读的 `conv-*` 会话节点只能克隆（`克隆` 按钮 / 上下文菜单），不能在原链上直接改内容；这保证了会话日志是画布主干的唯一事实源，编辑请走克隆分支。
- **版本是手动/引用触发的惰性快照** —— 编辑节点本身不会自动生成版本历史；要保住某个节点的可回溯状态，用它引用（生成标签）或点「保存版本」。
- **图文档与版本单元按会话分区，但暂无工作区级隔离** —— 每个会话一张画布；跨工作区/项目的图不共享，但也没有工作区目录既定的分槽约定。
- **自动整理只重排位置，不重排边** —— 主干保持竖直、分支分侧贴靠；用户自定义的布线（边缘路径）不在整理范围内，整理后边按新锚点重新渲染。

-----

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文 —— 点击展开</summary>

本包以拆分包形式构建：solution `tsconfig.json` 下的 `tsconfig.host.json`（node 端）与 `tsconfig.client.json`（浏览器端）。junction `packages/client/dsh-mindgraph` 解析到本目录；`tsdown.config.ts` 必须使用相对导入（绝不要用机器特定的绝对路径）。`npm pack` 会运行 `scripts/check-dist.mjs`（`prepack` 钩子），在 `lib/` 缺失或 `lib/client.js` 的包名不一致时报错。见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

</details>

-----

<a id="license"></a>
## 许可

MIT —— 见 [LICENSE](LICENSE)。
