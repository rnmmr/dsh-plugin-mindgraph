/**
 * MindGraph browser half: registers a "MindGraph" conversation view tab that
 * opens the canvas for the active session. Each session owns an independent
 * canvas document on the host (per-session storage record); opening the tab
 * loads it and every change persists back. The chat remains the default view;
 * the canvas is an alternative whole-surface view.
 *
 * The canvas is a ReactFlow surface: it loads the persisted graph from the
 * host on mount and persists on every change.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { ReferenceInsert, TokenSpan } from '@deepseek-ai/dsh-client-ui-conversation/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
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
    /**
     * Insert a reference chip into the bound session's composer. Routes
     * through the session-scope `slash/input-insert-reference` bail event so
     * the insertion obeys the conductor's phase/span guards. The canvas reads
     * the current insertion span via `inputActions.captureInsertion()`.
     * @param reference - structured reference payload (mindgraph codec chip).
     * @param span - captured composer selection span and draft revision.
     * @returns whether the composer applied the insertion.
     */
    insertReference: (reference: ReferenceInsert, span: TokenSpan) => boolean;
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