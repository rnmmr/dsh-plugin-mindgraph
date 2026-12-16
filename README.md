---
description: "dsh Web 客户端的 MindGraph 白板：卡片、连线，还有一个会把答案贴回画布的画布 AI。"
kind: "package-bundle"
---

# dsh-plugin-mindgraph

[![npm](https://img.shields.io/npm/v/dsh-plugin-mindgraph)](https://www.npmjs.com/package/dsh-plugin-mindgraph) [![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![dsh](https://img.shields.io/badge/dsh-0.2.x-4b8dff)](https://github.com/deepseek-ai/deepseek-harness)

[English](README.en.md) | 中文

依然vibe coding，依然屎山

## 概述

给 DSH 会话加一块白板。丢几张卡片、连起来，再问画布一个问题 —— 答案会作为新卡片出现在同一块画布上。每个会话各有一张画布；对话本身会被物化成一条只读主干，克隆卡片就能从上面分叉。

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

本包是插件 bundle（`cordis.patch.yml`），不随默认 Web profile 出厂。用 DSH CLI 安装：

```sh
dsh plugin --profile web add dsh-plugin-mindgraph
```

也可以从本地 checkout / tarball 安装（`pnpm pack` 会产出 `dsh-plugin-mindgraph-<version>.tgz`，并把 workspace 依赖改写成版本范围）：

```sh
dsh plugin --profile web add ./path/to/dsh-plugin-mindgraph
dsh plugin --profile web add ./dsh-plugin-mindgraph-0.1.2-alpha.3.tgz
```

装完重启 DSH —— 宿主半边随服务器加载，画布会作为对话视图标签页出现。然后：

1. 打开任意会话，把视图标签切到 **画布 / Canvas**。
2. **＋ 新建节点** 放一张文本卡片，双击就能写。
3. 在底部正常的输入框里打字，按 `Enter` —— 画布激活时 `AskComposerOverlay` 会把草稿交给画布提问（一个原生 DSH agent），答案流式写进 `ai-response` 卡片。用的是当前会话默认模型；没配模型时提问接口会返回 `503`。

### 备注

- 宿主把白板文档按会话存进 storage，画布工具在提问时读取它。
- 加载、保存、物化、提问和版本读写都走宿主的 `/mindgraph/*` 路由。
- 图谱工具是内部件，不会注册进全局工具注册表。画布提问跑在一个临时 DSH agent 上，工具通过 `installMindGraphTools` 只装进这个 agent 的作用域上下文（见 `src/graph-ask.ts`），其他对话 agent 看不到。

### 交互与快捷键

画布上就三件事 —— **编辑卡片、排布卡片、平移视图**，修饰键负责让它们互不抢戏：

- **双击卡片**进入编辑。`Ctrl` / `Cmd` + `Enter` 保存并退出，`Escape` 取消，点外面也会保存。编辑框高度受屏幕限制（`vh * 0.92`，随缩放换算），进入编辑时视图会居中过去。
- **`Delete` / `Backspace`** 删掉选中的卡片和连线（输入框里不生效）。
- **`Ctrl` + 拖动** 只移动卡片，不触发文字选择。
- **`Space` + 拖动** 平移画布，按住期间卡片不可拖。
- **`Alt` + 滚轮** 临时平移（顺手屏蔽系统菜单栏焦点）。
- **`Shift` + 滚轮** 横向滚动，和临时滚动模式配合用。
- 工具栏的 **缩放/滚动** 按钮是常驻开关；按住修饰键只是临时行为，不会改这个开关。
- 工具栏的 **自动整理** 按钮一键重排：对话主干（`mainline` 卡片）按 `source.seq` 竖排成中轴，分支卡片按原来的左右贴靠各自锚点，孤立卡片收进右边一列。同样输入永远同样布局，而且算一步撤销（`Ctrl+Z` 能还原）。
- 在输入框、textarea、contentEditable 里修饰键一律放行，宿主快捷键照常用。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部结构 —— 点击展开</summary>

### 文档模型

白板是一份可序列化文档：`MindGraph { nodes, edges }`。每个 `MindNode` 有 `type`（`text` | `ai-response`）、位置、`data.lines`（段落行）以及展示/内容标记（`readonly`、`mainline`、`source`、`question`、`flow`、`width`、`bgColor`、`fontSize`、`thinking`）。`question` 和 `flow` 描述一张对话卡：提问头加上按顺序排列的文本/思考/工具段。文本段指向 `lines` 的 1 起算行区间，段落句柄和行引用因此还锚在原行；两个字段都去掉就剩纯输出块。宿主在按会话分区的 storage 里持有权威副本，浏览器通过 `/mindgraph/graph` 读写同一份文档，会话之间不共享。

### 宿主一半

`src/index.ts` 是 Node 端插件。它提供 `ctx.mindgraph`（`graph()`、`save()`、`load()`、`reset()`、`node()`、`addNode()`、`updateNode()`、`removeNode()`、`addEdge()`、`describe()`、`search()`）和 `ctx.mindgraphVersions`，并挂载 `/mindgraph/*` 路由（`src/api.ts`）：读写图谱、`/mindgraph/materialize` 物化对话主干、`/mindgraph/ask`（SSE）、`/mindgraph/revision` 读写版本。四个图谱工具加 `put_node` 在 `src/tools.ts`，故意不注册进全局注册表，画布提问循环用 `runGraphTool` 直接执行。

### 浏览器一半

`src/client/index.ts` 是 `dsh.client` 入口。它注册一个 `conversation.view` 槽位（id 为 `mindgraph`），挂载 `MindGraphRoot`（头部、工具栏、面板、节点组件）。画布是 ReactFlow；`graph-api.ts` 调用宿主路由完成加载/保存、SSE 提问和版本读写。

### 会话主干（materialize + 合并）

打开画布时，`conversation.ts` 把会话日志折成只读链（`materializeConversation`）：每个 agent turn —— 一次提问加上回答它的所有 assistant step 消息 —— 变成一张 `conv-{sessionId}-{seq}` 卡片，按顺序竖排并用 `conv-edge-*` 连起来。卡片带 `readonly: true` 和 `mainline: true`，折叠按 `seq` 幂等，所以重开画布只追加新回合。`groupIntoTurns` 让一个回合的思考、工具调用、过程叙述和最终答案都留在同一张卡片里：`question` 存提问，`flow` 存有序块，没有 `flow` 的卡片仍由 `buildThinkingTrace` 提供扁平时间线。每一段连续的思考/工具行渲染成一个过程组（和对话一样的 24px 行、限高且上下渐隐的可滚动内容区）；工具行显示工具族标题（`读取`、`运行命令`、`搜索` 等）和最有用的参数，展开后用对话同一套 ui-primitives 渲染完整结果（文件用 `ReadBlock`，命令用 `TerminalBlock`）。思考行就是对话里的 think 块。克隆卡片会继承宽度、颜色、字号和思考可见性。卡片上的编辑按钮和右键菜单共用同一份按块类型的操作矩阵：笔记可就地编辑和克隆；画布对话卡可就地转笔记、克隆、克隆为笔记；宿主只读卡只能克隆（克隆、克隆为笔记）。右键菜单另外加引用和剪贴板行。引用最新一张 assistant 卡片整块时，提问会作为下一轮官方对话提交 —— 输入框去掉 chip，问题通过宿主 composer 发出（对话标签页能看到），画布在该回合结束后把它物化上来。带行区间、第二个引用、用户卡片或更早的块，仍然是画布提问。

### 节点版本（`src/versions.ts`）

版本是惰性的：只有引用节点（标签里带着版本）或用户点「保存版本」时才写快照，单纯编辑不会涨版本号。版本存在按会话分区的 storage（`mindgraph_versions`），键是 `sessionId:nodeId`，`revision` 单调递增。引用标签靠这些快照做行号重定位。

### 提问（原生 dsh agent）

`src/graph-ask.ts` 通过 `ctx.agents.create` 驱动原生 DSH agent：建一个临时会话，把四个只读图谱工具装进作用域上下文，把 `assistant-stream` 帧经异步通道转成 SSE，`whenIdle()` 后读最终文本，写进宿主预创建的 `ai-response` 卡片。会话 id 通过闭包绑定（`installMindGraphTools(agentCtx, readOnly, sessionId)`），工具体不需要插件服务注入。

### 自动整理

工具栏的 **自动整理** 按钮（`src/client/layout.ts`，纯函数且确定性）把主干按 `source.seq` 排成竖直中轴，分支卡片贴靠各自锚点的那一侧（深度有上限），孤立的卡片收进右侧一列。算一步撤销（`Ctrl+Z` 还原），完成后会 `fitView`。

### 语言环境

所有产品文案都在 `dsh-client-locale` 的 `mindgraph` 命名空间里（`src/client/locale.ts` 的 `zh` / `en` 字典），组件通过绑定的 `t` 函数读取。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [dsh-tools](../../core/tools/README.zh.md) —— 图谱工具用到的工具注册表和 `defineTool` 契约。
- [dsh-storage](../../storage/storage/README.zh.md) —— 白板文档持久化用的 storage 后端。
- [dsh-client-ui-conversation](../ui-conversation/README.zh.md) —— 拥有 `conversation.view` 槽位的对话界面。
- [架构说明](docs/ARCHITECTURE.md) —— 宿主/客户端拆分、服务、路由和保存的内容。
- [开发指南](docs/DEVELOPMENT.md) —— 构建、测试、打包和安装。

-----

<a id="model-experience"></a>
## 模型体验

### 图谱画布工具

#### 模型看到什么

只有在画布提问时、通过那个临时 DSH agent 才能看到：`list_node_labels` 返回节点名册和连接关系，`node_info` 返回单个节点的结构、标题和边，`read_line` 读行区间，`search_keyword` 按关键词或正则找行。结果是紧凑的单行 JSON，模型看到的就是用户看到的文档。回答里可以用下面的标签语法引用节点（`<shortId>` 是节点 id 尾段的唯一前缀，`@v<n>` 锁定版本，`第<a-b>行` 指定行区间）。

##### 引用标签语法

```markdown
[[画布节点 <shortId> @v<n> 第<a-b>行] 注释]
```

#### Token 影响

每次调用的成本跟你要的东西成正比：一份名册、一个节点，或者只返回被请求/匹配的行。

#### KV Cache 影响

只要工具 schema 和顺序不变，前缀就保持稳定；画布编辑不会进提示词。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

- **主干卡片是只读的。** `conv-*` 卡片只能克隆（克隆按钮或右键菜单），不能原地编辑 —— 会话日志还是唯一事实源。
- **版本是惰性的。** 编辑节点不会自动积累历史；引用它（会写带版本的标签）或点「保存版本」。
- **每个会话一张画布。** 画布不跨会话共享，但目前还没有按工作区划分。
- **自动整理只挪位置，不重排边。** 自定义连线不会保留，整理后按新锚点重新画。

-----

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文 —— 点击展开</summary>

本包按拆分包构建：solution `tsconfig.json` 下分 `tsconfig.host.json`（宿主）和 `tsconfig.client.json`（浏览器）。`packages/client/dsh-mindgraph` junction 指向本目录；`tsdown.config.ts` 保持相对导入（别写机器特定绝对路径）。`pnpm pack` 会触发 `prepack` 里的 `scripts/check-dist.mjs`，在 `lib/` 缺失或 `lib/client.js` 用了别的包名时报错。见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

</details>

-----

<a id="license"></a>
### 许可

MIT —— 见 [LICENSE](LICENSE)。