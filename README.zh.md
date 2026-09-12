---
description: "dsh Web 客户端的 MindGraph 知识图谱白板：一个 ReactFlow 画布与图谱工具，附带图谱加载/保存与流式 AI 提问的宿主路由。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-mindgraph

[English](README.md) | 中文

## 概述

`dsh-client-mindgraph` 把 MindGraph 白板带进 dsh Web 会话。注册本包会在会话视图列表中加入 **画布 / Canvas** 标签页；该标签页用 ReactFlow 画布替换聊天正文，用户在上面排布节点与连线。节点内容以行为单位存储（每段一行）；AI 提问流程会把答案流式写入同一画布上的 `ai-response` 节点。

宿主一半持有图谱文档（持久化、工具、describe/search），注册四个读图工具，并在 Web 服务器上挂载 `/mindgraph/*` 路由（图谱加载/保存、SSE 提问与中止）；浏览器一半通过这些路由渲染并编辑同一份权威文档。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

本包已打包进 Web profile（`dsh-web-app`），因此在 Web 会话中会自动加载。用法：

1. 打开任意会话，把视图标签切换到 **画布**。
2. **＋ 新建节点** 添加一个文本节点；在节点内分段输入文字。
3. **✦ AI 提问** 打开 AI 提问栏，并把答案流式写入 `ai-response` 节点。提问使用 agent 默认模型；未配置模型时提问端点返回 `503`。

### 备注

- 宿主在 storage KvUnit 中持有权威图谱文档；四个工具在会话期间读取它。
- 图谱加载、保存与提问都走宿主的 `/mindgraph/*` 路由；画布编辑通过同一条保存路由持久化。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部结构 —— 点击展开</summary>

### 文档模型

图谱是一份可序列化的文档：`MindGraph { nodes, edges }`。每个 `MindNode` 携带 `type`（`text` | `ai-response`）、位置，以及 `data.lines`（段落行）。宿主在 storage KvUnit 中持有权威副本；浏览器一半通过 `/mindgraph/graph` 路由读写同一份文档。

### 宿主一半

`src/index.ts` 是 node 端插件：它提供 `mindgraph` 服务（`graph()`、`save()`、`load()`、`reset()`、`node()`、`addNode()`、`updateNode()`、`removeNode()`、`addEdge()`、`describe()`、`search()`），并通过 `ctx.tools.register(defineTool(...))` 注册四个工具。`src/api.ts` 在 Web 服务器上挂载 `/mindgraph/*` 路由：图谱加载/保存为 JSON 往返，提问为流式 SSE 答案，另有中止在途提问的路由。

### 浏览器一半

`src/client/index.ts` 是 `dsh.client` 浏览器插件。它注册一个 `conversation.view` 槽位条目（`id: 'mindgraph'`、`order: 20`），并挂载 `MindGraphRoot`——由头部、面板与文本节点组件组成。画布基于 ReactFlow；`graph-api.ts` 是宿主 `/mindgraph/*` 路由（图谱 fetch/save、SSE 提问）的浏览器端客户端，因此 UI 编辑的是权威图谱，并通过这些路由流式发起 AI 提问。

### 语言环境

所有产品文案都位于 `dsh-client-locale` 的 `mindgraph` 命名空间（`src/client/locale.ts` 中的 `zh`/`en` 字典）；组件通过绑定的 `t` 函数读取。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [dsh-tools](../../../packages/core/tools/README.zh.md) —— 四个图谱工具所用的工具注册表与 `defineTool` 契约。
- [dsh-storage](../../../packages/storage/storage/README.zh.md) —— 图谱文档持久化所在的 KvUnit 后端。
- [dsh-client-ui-conversation](../ui-conversation/README.zh.md) —— 拥有本包注册进 `conversation.view` 槽位的会话界面。

-----

<a id="model-experience"></a>
## 模型体验

### 图谱画布工具

#### 模型看到什么

模型看到四个图谱工具——`list_node_labels`、`node_info`、`read_line`、`search_keyword`——每个都带准确的名称、描述与 JSON schema。`list_node_labels` 返回节点名册与连通性；`node_info` 返回单个节点的结构、标题与连接；`read_line` 读取行范围；`search_keyword` 按关键词或正则查找行。工具结果渲染为紧凑的单行 JSON，因此模型看到的是与用户相同的文档。

#### Token 影响

每次调用的成本与返回摘录成正比：`list_node_labels` 返回名册，`node_info` 返回单个节点的结构，两个搜索工具只返回被请求或匹配的行。

#### KV Cache 影响

只要工具 schema 及其顺序不变，前缀即保持稳定；图谱状态不折叠进提示词，因此画布编辑不会使缓存复用失效。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


以下限制是当前包约束。

- **图谱文档是全局的，而非按会话隔离** —— KvUnit 持有一份跨会话共享的文档。按会话隔离的文档属于延期工作。
- **无撤销/重做，无多分支版本** —— 编辑节点会替换其内容。感知分支的持久化（例如 message-edit 风格的版本事件）属于延期工作。

-----

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文 —— 点击展开</summary>

本包以拆分包形式构建：solution `tsconfig.json` 下的 `tsconfig.host.json`（node 端）与 `tsconfig.client.json`（浏览器端）。junction `packages/client/dsh-mindgraph` 解析到本目录；`tsdown.config.ts` 必须使用相对导入（绝不要用机器特定的绝对路径）。

</details>
