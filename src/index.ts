/**
 * MindGraph host plugin: provides the mindgraph service (per-session canvas
 * projection over the session event log), the four graph tools, and the
 * `/mindgraph/*` host routes the browser canvas talks to. The browser half
 * lives in `./client`.
 */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type {} from '@deepseek-ai/dsh-tools'
// Type-only: resolves `ctx.systemPrompt` to the SystemPrompt service so the
// materialization rule can be injected into every agent's prompt assembly.
import type {} from '@deepseek-ai/dsh-system-prompt'
import { applyMindGraphApi } from './api.ts'
import { applyMindGraphService } from './graph.ts'
import { applyMindGraphVersionsService } from './versions.ts'

export type { MindGraphService } from './graph.ts'
export type { MindGraphVersionsService, NodeRevision, NodeVersionHistory } from './versions.ts'
export type {
  MindGraph,
  MindNode,
  MindEdge,
  MindNodeData,
  MindNodeType,
  AIReportStep,
  MindNodeFlowPart,
} from './types.ts'

export const name = 'mindgraph'
// `storage` holds the per-session canvas documents; it is resolved lazily so
// a profile without the storage service still mounts (per-call fail loud).
// `tools` is the tool registry needed by the AI loop's graph toolset;
// `agents` drives the canvas ask loop through a first-class dsh agent —
// and reads the turn boundary for the blank-session engaged marker;
// `sessions` resolves the live Session rows the marker appends onto.
export const inject = ['tools', 'sessionQuery', 'agents', 'sessions']

export function apply(ctx: Context): void {
  // 1. Graph model + per-session storage documents
  applyMindGraphService(ctx)

  // 1b. Node revisions (lazy snapshots for reference tags + manual save)
  applyMindGraphVersionsService(ctx)

  // 2. Host routes: graph read/write + conversation materialization
  applyMindGraphApi(ctx)

  ctx.logger.info('mindgraph: host plugin ready')
}
