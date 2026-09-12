import { applyMindGraphApi } from "./api.js";
import { applyMindGraphService } from "./graph.js";
import { applyMindGraphTools } from "./tools.js";
export const name = 'mindgraph';
// `sessions` and `sessionQuery` are the canvas storage plane: the live log
// appends (`sessions`) and the cold replay fallback (`sessionQuery`) read
// only; both must exist for the plugin to work at all.
export const inject = ['sessions', 'sessionQuery', 'tools', 'llm'];
export function apply(ctx) {
    // 1. Graph model + per-session event-log projection
    applyMindGraphService(ctx);
    // 2. The four graph-reading tools
    applyMindGraphTools(ctx);
    // 3. Host routes: graph read/ask SSE/abort
    applyMindGraphApi(ctx);
    ctx.logger.info('mindgraph: host plugin ready');
}
//# sourceMappingURL=index.js.map