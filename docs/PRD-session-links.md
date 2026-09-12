# PRD: dsh-session-links(会话引用插件)

> 状态: draft rev.2 · 2026-09-05(评审更新:默认不限制后续,开关控制) · 关联: [PRD-session-tree.md](./PRD-session-tree.md)

## 1. 问题与背景

会话之间需要互相读取、互相引用的能力。mindgraph 的子话题只是其中一个消费场景:子会话挂在画布锚点上,要按"锚点时刻"读父会话内容。但"会话 A 引用会话 B"是**通用能力**,不限于画布——任何会话都可以引用另一个会话的内容来生成回答。

参考实现(已评测,放弃):BSM 的"子会话"是创建时一次性复制(快照),父子断联;没有增量感知,没有引用关系。DSH 原版 fork 也是"复制后断联"。

## 2. 目标

- 会话之间建立**显式引用关系**,可持久化、可追踪。
- 每个引用有一个**模式设置(同步 / 快照)**:
  - **快照模式**(默认):引用内容锁定在建立引用那一刻,父会话之后怎么变,引用方回答不漂移(一致性)。
  - **同步模式**:每次问答时,系统额外附加"自锚点以来,被引用会话新增了什么"(变更增量),但不回填基座——旧回答不会被改写,只是**下一次**提问带着新信息。
- 每个引用还有一个**读取范围开关(`readLater`)**:**默认 true = 不限制**,引用方能读被引用会话的全部内容(含锚点之后);关掉(`false`)才钳制到锚点 atSeq。顺序防线**可选**,不是默认行为。
- 通过 **只读引用工具**按需拉取(不做核心钩子、不做自动 prompt 注入)。
- 消息里可主动提起另一个会话 → 唤起它的引用(DSH 输入框已有 `@ 文件或对话` 基础,本插件补会话级引用)。

## 3. 核心概念

```
被引用会话 A: ── t0 ── t1 ── [A 引用 B] ── t2 ── t3 ──
引用会话 B:   ───────────┘
  · 基座    = A[0..atSeq]          (快照或引用,永不漂移)
  · 增量    = A(atSeq..now] 摘要   (同步模式:每次问答前可选附加)
  · 世界边界 = atSeq               (默认不生效;B 默认可读 A 全部;`readLater: false` 时才钳制到 atSeq)
```

| 属性 | 快照模式 | 同步模式 |
|---|---|---|
| 基座 | 复制一次 | 引用(或复制) |
| 增量感知 | 无 | 有(变更摘要) |
| 一致性 | 完全稳定 | 基座稳定 + 增量提示 |
| 存储 | 重复存储 | 零复制(只存锚点) |

## 4. 数据模型

复用一个会话级 KV(`storage.backend.json` 的 KvUnit,与 mindgraph 同后端):

```ts
interface SessionLink {
  /** 引用方会话 id */
  fromSession: SessionId
  /** 被引用方会话 id */
  toSession: SessionId
  /** 锚点:建立引用时 toSession 的事件序号(世界边界) */
  atSeq: number
  /** 模式:sync = 每次问答附增量;snapshot = 锁定 */
  mode: 'snapshot' | 'sync'
  /** 读取范围:true(默认)= 可读全部(含锚点后);false = 钳到 atSeq */
  readLater?: boolean
  /** 可选语义标签(如 "父会话"、"画布节点 X") */
  label?: string
  /** 创建时间 */
  createdAt: number
}
```

- 引用是**有向**的:`fromSession` 能读 `toSession`,反向不成立(除非显式建反向引用)。
- mindgraph 的子话题场景:创建子会话时自动建一条 `from=子, to=父, mode=?, label='父会话'` 的链接,`atSeq` = 锚点时刻。
- 会话级 KV key:`session-links/<fromSession>` → `SessionLink[]`(或按 from 索引)。

## 5. 只读引用工具(按需拉取)

工具名:`read_session`(读其它会话内容,带范围)。

```
read_session({
  sessionId: SessionId,          // 被读会话
  sinceSeq?: number,             // 默认 = 引用锚点 atSeq
  untilSeq?: number,             // 上限(默认不设 = 可读全部;readLater:false 时钳到 atSeq)
  scope?: 'all' | 'summary' | 'delta',  // 默认 summary
})
```

- `summary`:该会话的标题、锚点、事件统计、最近 N 轮摘要(轻量)。
- `all`:事件原文(按 seq 范围,受 `untilSeq` 限制)。
- `delta`(同步模式用):`(atSeq, now]` 的新事件压缩摘要。
- **世界边界可选**:`readLater` 默认 true,`untilSeq` 不设上限、可读全部;仅当 `readLater: false` 时 `untilSeq` 钳到引用锚点 atSeq(delta 且模式为 sync 时仍可取 atSeq 之后的增量)。顺序防线是**开关**,不是默认行为。

## 6. 变更增量(同步模式)

同步模式下,每次问答前(工具被调用时)自动附加:

```
【父会话更新】(自锚点以来)
- t2 新增了对话:关于 node-X 的追问
- t3 修改了 node-Y:内容由 A 改为 B
```

实现:一个 `session-links/changes` 工具或 `read_session(scope: 'delta')`,按 `toSession` 事件流里 `seq > atSeq` 的部分生成摘要。**不写回基座,不回填事件流**——纯提示。

## 7. 引用设置 UI

"找个地方给会话塞设置" → 复用 DSH 原生设置入口:

- **会话级**:`conversation.session.header.utilities` 槽(BSM 用过同款)加"会话引用"按钮 → 打开引用管理面板(列出现有引用、建新引用、切快照/同步)。
- **会话设置面板**:`settings.section` 槽(id: 'session-links')加"会话引用"分区(如适用)。
- mindgraph 画布锚点:节点/选区菜单直接建引用(走 tree PRD 的 createSub)。

## 8. 与 dsh-session-tree 的分工

| | dsh-session-tree | dsh-session-links |
|---|---|---|
| 职责 | 层级结构、锚点、侧边栏树 | 会话间引用、同步/快照、只读工具 |
| 数据 | header.meta(parent/anchor) | 会话级 KV(SessionLink[]) |
| 消费场景 | 画布子话题的组织与展示 | 任何会话互相读取 |

tree 创建子会话时**调用 links 建引用**;links 不关心画布。

## 9. 不做的事(v1)

- ~~自动把引用内容注入每次 prompt~~(工具按需,决策已定)
- ~~反向引用/双向同步~~(v1 单向,有向引用)
- ~~回写(merge)~~(子话题结论写回父会话,以后再说)
- ~~跨会话实时事件推送~~(变更增量只在下次问答时拉取,不主动推送)

## 10. 里程碑

- M1:数据模型 + `read_session` 工具 + 世界边界
- M2:同步模式 `delta` + 变更增量
- M3:引用管理 UI(header 工具面板,快照/同步切换)
- M4:与 tree 联调(mindgraph 子话题自动建链接)

## 11. 验收

- 快照模式:父会话修改后,子会话旧回答不变(可复现)
- 同步模式:父会话新增后,子会话下次问答的 delta 里出现"新增了什么"
- 默认(无 readLater)能读到被引用会话全部内容;`readLater: false` 时读不到 atSeq 之后的事件
- 引用关系重启后不丢(持久化)
- 工具调用成本与 token 按 scope 控制(all/summary/delta)