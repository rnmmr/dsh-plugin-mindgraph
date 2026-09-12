/**
 * MindGraph browser half: registers a "MindGraph" tab into the conversation
 * view list (alongside Chat and Trajectory). Selecting the tab swaps the
 * session body for the full-surface canvas.
 *
 * The canvas is a ReactFlow surface: it loads the persisted graph from the
 * host on mount, persists on every change, and the ask panel streams answers
 * through the host's `/mindgraph/ask` SSE route.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
export { MindGraphRoot } from './MindGraphRoot.tsx';
export type { MindGraphNode, MindGraphEdge } from './graph-api.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** MindGraph canvas surface copy. */
        mindgraph: import('./locale.ts').MindGraphKey;
    }
}
/** Business face the slot injects into the canvas: the bound session id. */
export interface MindGraphViewInjected {
    sessionId: SessionId;
}
/** Services required by the MindGraph browser plugin. */
export declare const inject: string[];
/** Options accepted by the plugin: register the MindGraph conversation view. */
export interface Config {
    /** Register the conversation view tab (default true). */
    enabled?: boolean;
}
/**
 * Client plugin body: register the MindGraph conversation view tab. The
 * registration rides the slot service's effect wrapper, so plugin unload
 * removes the tab.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext, config?: Config): void;
//# sourceMappingURL=index.d.ts.map