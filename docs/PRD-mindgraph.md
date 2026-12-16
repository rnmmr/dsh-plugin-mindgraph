# PRD: MindGraph 总览(全插件族)

> 状态: draft rev.3 · 2026-11-06(架构转向:画布独立模式,自持数据,不依赖会话日志投影) · 子文档: [PRD-session-tree.md](./PRD-session-tree.md) · [PRD-session-links.md](./PRD-session-links.md)

## 1. 定位

MindGraph 是 DSH web 客户端上的**知识图谱白板**:用户在 ReactFlow 画布上拉节点连边,把碎片知识组织成图;AI 可以作为画布助手参与——读取画布、回答问题并把回答钉回画布。它不是一个孤立的白板,而是 DSH 会话体系的一部分:把**"画布"与"会话"打通**——画布上的节点/文本选区可以长出**子会话**,子会话能引用父会话/其它画布的上下文。

## 2. 当前实现(基线)

包:`dsh-plugin-mindgraph`(`packages/client/dsh-mindgraph`,split host/client)。

### 2.1 宿主端(`src/index.ts` + `graph.ts` + `tools.ts` + `api.ts`)

- **图模型**:`MindGraph { nodes, edges }`;`MindNode { id, type: 'text'|'ai-response', position, data: { label, lines[], ai?, readonly?, mainline?, source?, question?, flow? } }`;`MindEdge { id, source, target, label?, animated? }`。`flow` 按顺序保存文本/思考/工具块,文本块指向 `lines` 的 1 起算区间。
- **持久化**:按会话分区的 storage KvUnit,整文档 JSON 读写;`ctx.mindgraph.session(sessionId)` 绑定一个会话的投影,文档不跨会话共享。
- **节点修订**:`ctx.mindgraphVersions.session(sessionId)` 保存节点级快照,修订号单调递增;只有被引用或手动保存时才写快照。
- **四工具**(只装进画布提问的临时 agent,不进全局注册表):
  - `list_node_labels`(批量标题+连接)
  - `node_info`(节点结构+入出边)
  - `read_line`(按行读内容)
  - `search_keyword`(关键词/正则全文搜索)
- **REST/SSE**:
  - `GET/POST /mindgraph/graph` — 整图读/整图替换
  - `POST /mindgraph/materialize` — 把会话日志增量物化成对话主线
  - `POST /mindgraph/ask` — SSE 流式回答,由 `ctx.agents.create` 创建的一次性原生 agent 产出,答案落成 `ai-response` 节点
  - `POST /mindgraph/revision` — 修订读写

### 2.2 浏览器端(`src/client/*`)

- `conversation.view` 槽(id `mindgraph`, order 200)注册画布 tab,替换会话正文。
- ReactFlow 画布:`MindGraphRoot`(组合 Header/Panel/TextNode)、`MindGraphTextNode`(节点卡片与端口)、`NodeFlow`(问题头、过程组、Markdown 正文)、`MindGraphHeader`(工具栏)。
- `graph-api.ts`:`fetchGraph`、`saveGraph`、`askAI`(SSE 流式);`ask-store.ts` 保存进行中的提问状态;`AskComposerOverlay` 认领宿主输入框的发送动作。

### 2.3 已知限制

- **对话主线只读**:物化出的 `conv-*` 卡片只能克隆,不能原地编辑;编辑发生在克隆分支上。
- **修订是惰性的**:普通编辑不产生历史,需要引用节点或手动保存。
- **无撤销/重做,无多分支版本**:编辑节点直接覆盖。

## 3. 目标(v2 总纲)

让 MindGraph 成为"**图 + 会话统一体**",按 2026-09-05 评审确定四个方向:

1. **画布 per-session,内容由会话文件生成** —— 不再有独立的 KV 图文档;画布是会话事件日志的**投影**(replay),每个会话一张图,天然隔离。
2. **画布 ↔ 会话自由转换** —— 会话消息可"物化"成画布节点;画布节点可锚定/发起子会话、发回对话。
3. **子会话读取策略 = 开关,默认不限制** —— 子会话默认能读父会话全部内容(含锚点之后);可选打开"仅锚点前(atSeq)"限制,防顺序污染。
4. **层级/版本树格式照 message-edit** —— 已装 `dsh-plugin-message-edit`;会话树用同款持久标记事件(`message-tree/version` 式:`type + schemaVersion + effect + inverse`,`ignorable: true`),树重建、ghost 恢复、版本 tab 全部复用其模式。

> ### ⚠️ rev.3 架构转向(2026-11-06)
>
> 经 2026-09/10 实测与源码核查,上述 v2 目标中 **1、2、4 依赖"会话日志投影 + 会话内多版本"**,而这部分撞上 DSH 核心约束:
>
> - **agent-loop 不可替换**(architecture.md:"plugins, not loop changes"):会话上下文如何从日志组装是核心逻辑,插件只能走扩展点,不能改"哪段历史进模型"。
> - **会话日志仅追加**:不提供"回写/替换历史",只在尾部追加;语义上的删除靠"追加新事实压过旧事实"表达,而模型上下文重建不会自动遵循这类插件声明的作废。
> - **同会话多版本需动上下文组装**:已探明 message-edit 走 **fork 新会话**(`parentSession` + seed),而非同会话版本——正是因为它无法触碰上下文组装。
> - 上游 2026-10-11 之后主线的 `liveshare` 等新能力走**共享/查看器**方向,不是会话分层;截至 0.2.2-rc.1(2026-11-04)未出现"会话内版本切换 / 画布联动上下文"的原生支撑。
>
> **因此 rev.3 决定:撤回"画布 = 会话日志投影"作为唯一路径**,改为**画布 = 独立模式,自持数据**。会话联动从"必须"降级为"可选的外挂桥",核心不再依赖核心 loop 改动。详见 §5A。

## 4. 三大支柱

| 支柱 | 载体 | 一句话 |
|---|---|---|
| **画布(核心)** | 本 PRD §5-§6 | 白板 + AI 提问 + 画布感知工具,内容是会话日志投影 |
| **会话树(层级)** | [PRD-session-tree.md](./PRD-session-tree.md) | 画布锚点 → 子会话,持久标记事件格式照 message-edit |
| **会话引用(互读)** | [PRD-session-links.md](./PRD-session-links.md) | 任意会话互读,snapshot/sync + "允许后续"开关 |

## 5. 核心架构:画布 = 会话日志投影(v2)

### 5.1 事件模型

画布的一切变更都落成会话日志里的**持久事件**(自定义 type,信封 `ignorable: true`,与 message-edit 的 `message-tree/version` 同机制):

| 事件 type | 作用 | 载荷要点 |
|---|---|---|
| `mindgraph/node/put` | 创建/更新节点 | nodeId, type, position, data{label,lines,ai?} |
| `mindgraph/node/move` | 移动节点 | nodeId, position |
| `mindgraph/edge/put` | 创建/更新边 | edgeId, source, target, label?, animated? |
| `mindgraph/delete` | 删除节点/边 | id |
| `mindgraph/ask` | 画布提问(锚点) | question, from, sessionId, answer? |

- 事件格式与 message-edit 对齐:`{ type, data: { schemaVersion, effect, ... }, inverse? }`,信封带 `ignorable: true`,核心不认识也安全跳过。
- **画布视图 = replay(session.log)** —— 浏览器端 / 宿主端各自按需从事件流重建 `MindGraph`(节点、边、位置、内容)。

### 5.2 per-session 天然成立

- 每个会话有自己的日志 → 自己的画布,无需 KV 分区,不存在跨会话串图。
- 旧 v1 的全局 KV 图(`GRAPH_UNIT`)直接**废弃删除**(评审确认无存量数据,不迁移)。

### 5.3 宿主端服务收敛

- `graph.ts` 的 KV 读写改为 **事件追加 + replay 投影**;`/mindgraph/graph` 的 GET 变成"读当前会话日志 → 投影",POST 变成"批量追加投影事件"(一次性导入用)。
- 四个画布工具(`list_node_labels` / `node_info` / `read_line` / `search_keyword`)绑定**当前会话**的画布投影——对话模式读的是正在对话的这个会话的图,行为不变。

## 5A. rev.3 架构:画布 = 独立模式(自持数据)

### 5A.1 定位变化

**画布不再是"会话日志的投影",而是一个独立的、自持数据的工作模式。** 它自带一张图,自己持久化,不依赖 agent-loop / 会话上下文组装 / 会话时间线。会话联动从 v2 的"必须"降级为可选的桥(但桥之前可以不实现)。

### 5A.2 数据自持

- **存储**:画布继续用 `storage.backend.json` 的 KvUnit(可升级为按会话目录分槽),但**保持独立于会话日志**——不往会话追加投影事件,不依赖 replay 重建。
- **版本/分支**:画布自己管理多版本(节点级修订、快照、分支),不再依赖"会话内多版本"——因为那是核心 loop 的地盘,插件碰不到。
- **撤销/重做、分支、合并**都可以在画布层自由实现,因为没有"一条时间线只能追加"的约束。

### 5A.3 为什么这么改

rev.2 的"画布=投影"把画布的存亡绑在"能否往会话日志写自定义事件、且上下文组装能识别作废"上——这两点都撞核心。rev.3 把画布挪到全插件可及的地带:UI 层 + 数据层 + 工具层都可自管,唯一付出的代价是"画布内容不自动进模型上下文"——但画布本来就有 `canvasContext` 摘要注入,按住不丢。

## 6. 画布 ↔ 会话自由转换

| 方向 | 机制 | 入口 |
|---|---|---|
| 会话 → 画布 | 选中消息 → 物化为节点(`materialize_messages` 工具/UI 动作):label=消息摘要,lines=正文,消息间引用→边 | 消息上下文菜单、对话 tab |
| 画布 → 会话 | 节点 → 发起子会话(锚点,走 tree 的 `createSub`);节点内容 → 插入对话("发到对话") | 节点菜单、画布工具栏 |
| 画布 → 画布 | ask 生成的 ai-response 节点自动连边到锚点(已有,保持) | 画布提问框 |

## 7. 发布矩阵

| 版本 | 内容 | 依赖 |
|---|---|---|
| v1(已发布) | 全局 KV 画布 + 四工具 + ask SSE | dsh-web-app |
| **v2(rev.3 重定义)** | 画布升级为**独立工作模式**:自持数据、多版本/分支/撤销重做、per-workspace 分槽 | dsh-web-app |
| v2.1(可选) | 会话桥:把画布节点物化进会话 / 把会话消息拉进画布(**不**依赖核心 loop) | 无 |
| v2.2(可选) | 会话引用:read_session + snapshot/sync + 引用 UI | — |

## 8. 验收总览

- 画布是独立模式,打开即用,不依赖任何会话日志写入或重建
- 画布重启后从自己的持久化完整重建(节点/边/位置/内容不丢)
- 画布支持版本/分支/撤销重做(节点级修订,快照可回退)
- 画布 per works 分槽,多项目/多工作区互不串
- (可选)选中会话消息能转成画布节点;画布节点能发回对话/发起子会话

## 9. 实现状态(rev.4 · 2026-11-14)

> 基线:迁移到 upstream `dsh-v0.2.2-rc.1` 之后,rev.3 的"独立画布 + 自持数据"已落地;以下逐条对照目标列实际交付与仍延期项。

### 9.1 已实现

**画布 per-session(替代 rev.2 的全局 KvUnit)**

- 图文档按会话存储(KvUnit 按 session 分区),`/mindgraph/graph` 单会话读写——不同会话各有一张独立画布,不再全局共享。
- 增量会话物化(`/mindgraph/materialize`,`src/conversation.ts`):打开画布时把当前会话日志折叠成只读主干链(`conv-{sessionId}-{seq}`,`mainline: true`),按 `seq` 幂等;QA 合并成卡片、thinking 时间线折叠。

**版本 / 撤销重做(rev.3 §5A.2 的"多版本、撤销重做")**

- 撤销/重做:双端快照栈(整文档 pre-op 快照,`Ctrl+Z`/`Ctrl+Shift+Z`),用户意图操作(拖动、增删、编辑、宽度、设置、自动整理、克隆)入栈;物化链不入栈。
- 节点修订(`src/versions.ts`):专属 KvUnit `mindgraph_versions`,`sessionId:nodeId` 键,惰性快照(引用/手动保存时写),单调 `revision`;引用标签靠它解析。
- 引用标签:模型文本里 `[[画布节点 shortId @vN 第A-B行] 注释]` → 画布渲染前扫描成可点击 chip;点击按版本快照 + LCS 行锚重定位真实行并高亮(整节点闪烁 + 行高亮条)。

**画布提问 = 原生 dsh agent(rev.3 的"画布作为工作模式")**

- 手写 LLM 循环替换为 `ctx.agents.create` 临时会话:四个只读图谱工具装进作用域上下文,`assistant-stream` → SSE,`whenIdle()` 后 finalize 进预创建 `ai-response` 节点。

**自动整理**

- 工具栏「自动整理」(纯函数 `src/client/layout.ts`):主干竖排 spine、分支分侧贴靠、孤儿单列,确定性、一步撤销、`fitView`。

### 9.2 对照 §7 发布矩阵

| 版本 | 状态 | 说明 |
|---|---|---|
| v1 | ✅ 已发布 | 迁移到 upstream 后保留画布主体 + 四工具 |
| v2(rev.3) | ✅ 大部分落地 | per-session 分槽 ✅、撤销/重做 ✅、节点级修订/版本 ✅;**per-workspace 分槽 ✳**(目前 per-session 已隔离,workspace 目录规约未做) |
| v2.1 会话桥 | ✳ 部分 | 会话→画布(物化主干)✅;画布→会话(节点发回对话/子会话)未做 |
| v2.2 会话引用 | ⏳ 延期 | read_session + snapshot/sync + 引用 UI 未开始 |

### 9.3 仍延期

- **画布→会话**:节点内容"发到对话"、节点发起带锚点子会话(需 tree 文档的 createSub)未做。
- **per-workspace 目录规约**:跨会话已隔离,但没有"工作区目录分槽"的正式约定。
- **跨会话读画布**:`installMindGraphTools` / `installMindGraphMaterialize` 已可从 `src/tools.ts` 导出(装到任意 agent 作用域),但默认不给普通会话 agent 开。
- **分支/合并**:节点级版本已有,多分支树与合并语义未做。