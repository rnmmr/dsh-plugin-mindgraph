# PRD: MindGraph 总览(全插件族)

> 状态: draft rev.2 · 2026-09-05(评审更新:投影画布 / 读取开关 / message-edit 格式) · 子文档: [PRD-session-tree.md](./PRD-session-tree.md) · [PRD-session-links.md](./PRD-session-links.md)

## 1. 定位

MindGraph 是 DSH web 客户端上的**知识图谱白板**:用户在 ReactFlow 画布上拉节点连边,把碎片知识组织成图;AI 可以作为画布助手参与——读取画布、回答问题并把回答钉回画布。它不是一个孤立的白板,而是 DSH 会话体系的一部分:把**"画布"与"会话"打通**——画布上的节点/文本选区可以长出**子会话**,子会话能引用父会话/其它画布的上下文。

## 2. 当前实现(基线)

包:`@deepseek-ai/dsh-client-mindgraph`(`packages/client/dsh-mindgraph`,split host/client)。

### 2.1 宿主端(`src/index.ts` + `graph.ts` + `tools.ts` + `api.ts`)

- **图模型**:`MindGraph { nodes, edges }`;`MindNode { id, type: 'text'|'ai-response', position, data: { label, lines[], ai? } }`;`MindEdge { id, source, target, label?, animated? }`。
- **持久化**:`storage.backend.json` 的 KvUnit(`GRAPH_UNIT` 全局槽),整文档 JSON 读写;启动读、每次变更后 persist。
- **四工具**(供对话模式的 agent 读画布):
  - `list_node_labels`(批量标题+连接)
  - `node_info`(节点结构+入出边)
  - `read_line`(按行读内容)
  - `search_keyword`(关键词/正则全文搜索)
- **REST/SSE**:
  - `GET/POST /mindgraph/graph` — 整图读/整图替换
  - `POST /mindgraph/ask` — SSE 流式回答,基于 `ctx.llm.stream`,系统提示注入全画布摘要(`canvasContext`,带截断),回答钉为 `ai-response` 节点并自动连边到锚点节点
  - `POST /mindgraph/abort` — 中止 in-flight ask

### 2.2 浏览器端(`src/client/*`)

- `conversation.view` 槽(id `mindgraph`, order 20)注册画布 tab,替换会话正文。
- ReactFlow 画布:`MindGraphRoot`(组合 Header/Panel/TextNode),`MindGraphTextNode`(富文本行),`MindGraphPanel`(节点区),`MindGraphHeader`(工具栏)。
- `graph-api.ts`:`fetchGraph`、`saveGraph`、`askAI`(SSE 流式)、abort。

### 2.3 已知限制(原版遗留)

- **画布文档是全局的,不是 per-session**:KvUnit 单槽,所有会话共享一张图。v2 重构为会话日志投影后天然消除(见 §5)。
- **无撤销/重做,无多分支版本**:编辑节点直接覆盖。

## 3. 目标(v2 总纲)

让 MindGraph 成为"**图 + 会话统一体**",按 2026-09-05 评审确定四个方向:

1. **画布 per-session,内容由会话文件生成** —— 不再有独立的 KV 图文档;画布是会话事件日志的**投影**(replay),每个会话一张图,天然隔离。
2. **画布 ↔ 会话自由转换** —— 会话消息可"物化"成画布节点;画布节点可锚定/发起子会话、发回对话。
3. **子会话读取策略 = 开关,默认不限制** —— 子会话默认能读父会话全部内容(含锚点之后);可选打开"仅锚点前(atSeq)"限制,防顺序污染。
4. **层级/版本树格式照 message-edit** —— 已装 `dsh-plugin-message-edit`;会话树用同款持久标记事件(`message-tree/version` 式:`type + schemaVersion + effect + inverse`,`ignorable: true`),树重建、ghost 恢复、版本 tab 全部复用其模式。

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
| **v2** | 画布改为会话日志投影(per-session)+ 废弃旧 KV 图 + 物化转换 | dsh-web-app |
| **v2.1** | 会话树:锚点 → 子会话(marker 格式照 message-edit)+ 读取开关 | + dsh-plugin-message-edit |
| **v2.2** | 会话引用:read_session + snapshot/sync + 引用 UI | + tree |

## 8. 验收总览

- 每个会话打开画布都是自己的图,互不串
- 画布重启后从会话日志完整重建(节点/边/位置/内容不丢)
- 选中会话消息能转成画布节点;画布节点能发起子会话/发回对话
- 子会话默认能读父会话全部内容;打开"仅锚点前"开关后,读不到 atSeq 之后的事件
- 子会话树重建格式与 message-edit 一致(可共存、可互相跳转)