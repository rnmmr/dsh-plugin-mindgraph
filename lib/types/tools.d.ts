/**
 * MindGraph tools: the four graph-reading tools from mindgraph-ai, re-built
 * with DSH defineTool and bound to the calling agent's session
 * (PRD-mindgraph §5.2: the canvas is a projection of one session log).
 */
import type { Context } from '@deepseek-ai/cordis';
/**
 * Register the four graph tools.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 */
export declare function applyMindGraphTools(ctx: Context): void;
//# sourceMappingURL=tools.d.ts.map