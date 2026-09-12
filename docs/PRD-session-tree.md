# PRD: dsh-session-tree(会话分级插件)

> 状态: draft rev.2 · 2026-09-05(评审更新:读取开关 + message-edit 格式) · 关联: [PRD-session-links.md](./PRD-session-links.md) · 已装: [dsh-plugin-message-edit](https://github.com/SpookySandwich/dsh-plugin-message-edit)

## 1. 问题与背景

MindGraph 白板上,子话题问答需要一个"挂在画布节点/文本选区上的独立会话"。DSH 原生的会话模型是**扁平的工作区 > 会话列表**,没有任何层级;第三方 BSM 用"创建时复制"模拟层级,但父子关系在创建后就断联——父会话后续演进子会话无感知,反之亦然。

我们要的是:**子会话是真实会话(完整落盘、可工具调用),但与父会话保持明确的层级关系,并能按"锚点时刻"读取父会话上下文**。

## 2. 目标

- 在 **DSH 原版会话架构**上增加会话层级(不 fork core、不改事件格式)。
- 子会话 = 真实会话,通过原生 `sessions.fork` 创建(`atSeq` = 锚点序号),`meta` 扩展记录层级关系。
- 画布锚点:子会话挂在 **节点** 或 **文本选区** 上;重建时按锚点分组挂树。
- 侧边栏:在原版 WorkspaceBrowser(**工作区 > 会话**)基础上加**展开下一层**能力,不整屏替换。

## 3. 核心设计:Meta 扩展 + 持久标记事件

### 3.1 header.meta 扩展(层级主干,只加字段)

DSH 会话 header 已有 `parentSession` / `seedLength`(fork 血缘,telemetry 已读取)。
本插件**复用它做层级主干**,另加两个可选字段(持久化层 format.ts 已证明能 round-trip 任意 meta):

```ts
// header.meta 扩展(全部可选,旧会话不受影响)
interface SessionTreeMeta {
  /** 父子会话血缘(原版已有 fork 语义) */
  parentSession?: SessionId
  seedLength?: number

  /** 本会话在画布上的锚点 */
  anchor?: {
    /** 锚点类型 */
    kind: 'node' | 'selection' | 'topic'
    /** 挂载的节点 id(节点锚点) */
    nodeId?: string
    /** 文本选区(selection 锚点) */
    selector?: { lineStart: number; lineEnd: number }
    /** 子话题在此节点下的标识 */
    topicId: string
    /** 锚点时父会话事件序号(记录用,不是硬边界) */
    atSeq: number
  }

  /** 读取策略:是否允许读父会话 atSeq 之后的新内容(默认 true = 不限制) */
  readLater?: boolean
}
```

- 旧 core / 其它插件不认识的字段直接忽略(`ignorable`)。
- **锚点分组规则**:主线节点 → `anchor.nodeId`;划线 → `anchor.selector`;再划线 → 子话题再挂子话题(靠 `parentTopicId` 链,见 PRD-session-links)。
- **atSeq 不再是硬边界**:默认(`readLater: true`)子会话能读父会话全部内容;打开"仅锚点前"开关(`readLater: false`)后才钳制到 atSeq——顺序污染是**可选防线**,不是默认行为。

### 3.2 持久标记事件(树重建,格式照 message-edit)

创建子会话时,除 header.meta 外,在父会话日志追加一条持久标记事件,**格式完全对齐 `message-tree/version`**(`{type, data:{schemaVersion, effect, inverse}}`,信封 `ignorable: true`):

```json
{
  "type": "mindgraph/topic",
  "data": {
    "schemaVersion": 1,
    "effect": {
      "operation": "create-topic",
      "targetEventSeq": 12,
      "anchor": { "kind": "node", "nodeId": "n-3", "topicId": "t-1" }
    },
    "inverse": { "kind": "delete-topic", "sessionId": "sub-session-id" }
  }
}
```

- 树重建:像 message-tree 一样遍历家族 DAG 的标记事件,恢复整棵会话树(含已删会话的 ghost 桥接)。
- 与 `dsh-plugin-message-edit`(已装)并存:它管**主线版本树**(重生成/编辑),本插件管**画布子话题树**(锚点);事件 type 不同(`message-tree/version` vs `mindgraph/topic`),互不冲突。

## 4. 会话层级树(原版结构的改造)

原版:`工作区 > 会话(平铺)`
改造后:`工作区 > 会话 > 子会话(可再嵌套)`

| 层 | 数据来源 | 展示 |
|---|---|---|
| 工作区 | 原版 workspaces | 不变 |
| 会话 | 原版 sessions | 不变(叶子) |
| **子会话** | `meta.parentSession == 该会话` 的会话 | 缩进/折叠展开,图标区分,锚点信息(节点名/选中文字) |

**关键**:不替换 `sidebar.workspaces` 整槽(不与 ui-workspace 抢 single slot 冲突)——而是在 **WorkspaceBrowser 行内加"展开下一层"**,通过 ui-workspace 已有的 `workspaces` 服务扩展查子会话:

```ts
// 新只读查询:列出指定会话的子会话(按 meta.parentSession 索引)
ctx.sessions.list({ parentSession: sessionId })  // 或 tools 侧
```

## 5. 会话引用能力(见 PRD-session-links.md)

子会话的"读取父会话"不是复制,而是通过插件注册的**只读父会话工具**按需拉取(上限按 `readLater` 开关:默认不限制,false 时钳到锚点 atSeq),详情看另一个 PRD。本文档只负责 **层级结构 + 展示 + 锚点 + 读取开关**。

## 6. 不做的事(v1)

- ~~父会话自动把上下文塞进子会话 prompt~~(只用工具按需,见 links PRD 的会话引用决策)
- ~~折叠子会话到父会话运行~~(子话题是 fork 出来的独立会话)
- ~~多重建树版本管理~~(已装 dsh-plugin-message-edit,主线版本树由它负责;画布子话题树用自己的 `mindgraph/topic` marker,两者并行)

## 7. 里程碑

- M1:宿主端 meta 扩展 + `mindgraph/topic` 标记事件 + 子会话创建原语(`createSub(parent, anchor, mode)`) + 子会话列表查询 + `readLater` 开关
- M2:侧边栏改造(行内展开下一层,不替换整槽)
- M3:画布锚点 UI(节点/选区上"创建子会话"入口 + 锚点标记 + 读取开关设置)
- M4:与 dsh-session-links 联调(子会话按开关读父会话)

## 8. 验收

- 子会话显示在父会话下一层,可折叠/展开
- 子会话独立持久化(单独文件/单独事件流)
- `meta.anchor` 与 `mindgraph/topic` 标记事件重启后 round-trip,层级树完整重建
- 默认子会话能读父会话全部内容;`readLater: false` 时读不到 atSeq 之后的事件
- 与 dsh-plugin-message-edit 并存无冲突(版本树 + 子话题树各画各的)