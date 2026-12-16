/**
 * MindGraph host plugin: provides the mindgraph service (per-session canvas
 * projection over the session event log), the four graph tools, and the
 * `/mindgraph/*` host routes the browser canvas talks to. The browser half
 * lives in `./client`.
 */
import type { Context } from '@deepseek-ai/cordis';
export type { MindGraphService } from './graph.ts';
export type { MindGraphVersionsService, NodeRevision, NodeVersionHistory } from './versions.ts';
export type { MindGraph, MindNode, MindEdge, MindNodeData, MindNodeType, AIReportStep, MindNodeFlowPart, } from './types.ts';
export declare const name = "mindgraph";
export declare const inject: string[];
export declare function apply(ctx: Context): void;
//# sourceMappingURL=index.d.ts.map