/**
 * MindGraph host plugin: provides the mindgraph service (per-session canvas
 * projection over the session event log), the four graph tools, and the
 * `/mindgraph/*` host routes the browser canvas talks to. The browser half
 * lives in `./client`.
 */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent-default-model'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type {} from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-llm'
import { applyMindgraphBoardRegistry } from './board.ts'
import { applyMindGraphApi } from './api.ts'
import { applyMindGraphService } from './graph.ts'
import { applyMindGraphTools } from './tools.ts'

export type { MindGraphService } from './graph.ts'
export type { MindGraphBoardRegistry } from './board.ts'
export type {
  MindGraph,
  MindNode,
  MindEdge,
  MindNodeData,
  MindNodeType,
  AIReportStep,
} from './types.ts'

export const name = 'mindgraph'
// `sessions` and `sessionQuery` are the canvas storage plane: the live log
// appends (`sessions`) and the cold replay fallback (`sessionQuery`) read
// only; both must exist for the plugin to work at all.
//
// The board-kind registry touches `storage` lazily (its open is deferred to
// first board API call), so a profile without the storage service still
// mounts: apply must not hard-gate on `storage` being provided.
export const inject = ['sessions', 'sessionQuery', 'tools', 'llm']

export function apply(ctx: Context): void {
  // 0. Board-kind registry: which sessions are whiteboards (KV only)
  applyMindgraphBoardRegistry(ctx)

  // 1. Graph model + per-session event-log projection
  applyMindGraphService(ctx)

  // 2. The four graph-reading tools
  applyMindGraphTools(ctx)

  // 3. Host routes: graph read/write + board CRUD
  applyMindGraphApi(ctx)

  ctx.logger.info('mindgraph: host plugin ready')
}
