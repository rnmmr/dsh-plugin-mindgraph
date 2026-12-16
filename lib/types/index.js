import { applyMindGraphApi } from "./api.js";
import { applyMindGraphService } from "./graph.js";
import { applyMindGraphVersionsService } from "./versions.js";
export const name = 'mindgraph';
// `storage` holds the per-session canvas documents; it is resolved lazily so
// a profile without the storage service still mounts (per-call fail loud).
// `tools` is the tool registry needed by the AI loop's graph toolset;
// `agents` drives the canvas ask loop through a first-class dsh agent —
// and reads the turn boundary for the blank-session engaged marker;
// `sessions` resolves the live Session rows the marker appends onto.
export const inject = ['tools', 'sessionQuery', 'agents', 'sessions'];
export function apply(ctx) {
    // 1. Graph model + per-session storage documents
    applyMindGraphService(ctx);
    // 1b. Node revisions (lazy snapshots for reference tags + manual save)
    applyMindGraphVersionsService(ctx);
    // 2. Host routes: graph read/write + conversation materialization
    applyMindGraphApi(ctx);
    ctx.logger.info('mindgraph: host plugin ready');
}
//# sourceMappingURL=index.js.map