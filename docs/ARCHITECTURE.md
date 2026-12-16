# 架构说明

`dsh-plugin-mindgraph` 是一个 DSH 插件 bundle：宿主端与浏览器端各占一半，通过 Cordis 插件机制挂进 DSH Web profile。

## 包结构

```
dsh-plugin-mindgraph/
├── package.json           # dsh.bundle / dsh.client 声明、exports、files
├── cordis.patch.yml       # profile 层插入的 Loader 行（id: mindgraph）
├── icon.svg               # 插件清单图标
├── locale/*.json          # 插件名称与简介（8 种语言）
├── src/                   # 宿主端（Node）
│   ├── index.ts           # 插件入口：提供服务、挂载路由
│   ├── graph.ts           # ctx.mindgraph：按会话的白板文档
│   ├── versions.ts        # ctx.mindgraphVersions：节点修订快照
│   ├── api.ts             # /mindgraph/* HTTP 路由
│   ├── conversation.ts    # 会话日志 → 对话主线物化
│   ├── graph-ask.ts       # 画布提问（一次性原生 agent）
│   ├── tools.ts           # 四个内部图谱工具
│   └── ...
├── src/client/            # 浏览器端（React + ReactFlow）
│   ├── index.ts           # dsh.client 入口，注册 conversation.view
│   ├── MindGraphRoot.tsx  # 画布宿主：工具栏、面板、状态
│   ├── MindGraphTextNode.tsx # 节点卡片与端口
│   ├── NodeFlow.tsx       # 问题头、过程组、Markdown 正文
│   ├── ask-source.ts      # /ask 认领与画布提问触发
│   ├── AskComposerOverlay.tsx # 宿主输入框发送接管
│   └── ...
├── lib/                   # 构建产物（打包发布，不提交）
├── tests/                 # 单元与组合测试
└── docs/                  # 设计草稿与本目录文档
```

## 宿主端

插件入口 `src/index.ts` 通过 `inject` 等待 `tools`、`sessionQuery`、`agents`、`sessions` 四项服务；`storage` 与 `webServer` 在使用处按需解析，缺少时在对应操作上直接报错。插件提供两个服务并挂载 HTTP 路由：

- `ctx.mindgraph.session(sessionId)` → `MindGraphProjection`，绑定该会话在 storage KvUnit 中的白板文档；
- `ctx.mindgraphVersions.session(sessionId)` → `MindGraphVersionsProjection`，节点修订快照；
- `/mindgraph/graph`：GET 读取、POST 整图保存（服务端按差量写入节点与边）；
- `/mindgraph/materialize`：把会话日志增量物化成只读对话主线；
- `/mindgraph/ask`：SSE 流式画布提问；
- `/mindgraph/revision`：节点版本读写。

### 对话主线

`conversation.ts` 的 `materializeConversation` 把会话日志按 agent 回合成卡（`conv-{sessionId}-{seq}`），同一回合的思考、工具调用、叙述、回答收进一张节点：`flow` 按顺序保存文本/思考/工具块，文本块指向 1 起算的 `lines` 区间。折叠按 `seq` 幂等，重复触发只追加新回合；用户克隆（`clone-*`）与 AI 节点不受影响。

### 画布提问

`graph-ask.ts` 使用 `ctx.agents.create` 创建一次性原生 agent，通过 `installMindGraphTools` 把 `list_node_labels`、`node_info`、`read_line`、`search_keyword` 装进该 agent 的作用域上下文，由 `runGraphTool` 直接执行 —— 这些工具不进入全局工具注册表。最终文本落为一张 `ai-response` 节点并通过 SSE 推给浏览器。

## 浏览器端

浏览器入口 `src/client/index.ts` 注册：

- `conversation.view` 槽（id `mindgraph`，order `200`）→ `MindGraphRoot`，会话里出现 **画布** 标签页；
- `conversation.input.right` 槽 → `AskComposerOverlay`，画布视图激活时接管宿主输入框的发送动作；
- 引用编解码（`refs.ts`）、`/ask` 认领（`ask-source.ts`）、`/画板` 命令（`board-command.ts`）。

画布是 ReactFlow 图；节点卡片（`MindGraphTextNode`）、正文渲染（`NodeFlow`）、工具栏（`Toolbar`）、弹窗（`Modals`）等组件通过 `node-context.tsx` / `locale-context.tsx` 获取画布交互和文案。

## 依赖边界

- 宿主端运行时只导入 DSH 运行时提供的包（`@deepseek-ai/cordis`、`dsh-brand`、`dsh-llm`、`dsh-session`、`dsh-tools`），它们在 `peerDependencies` 中声明，由运行中的 DSH 提供同一份实例；
- 浏览器端运行时依赖 shell 的模块表（`@deepseek-ai/dsh-client-store`、`ui-primitives`、React）和打包进 `lib/client.js` 的第三方库（ReactFlow、clsx）；
- 插件与 DSH 之间通过 Cordis 服务与 Slots 交互，不修改 DSH 核心文件。
