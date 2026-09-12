/**
 * MindGraph runtime constants, split from `types.ts` so that file stays a
 * pure type vocabulary (repo rule: no runtime values in `src/types.ts`).
 */
/** Max AI loop iterations before bailing out. */
export declare const MAX_AI_ITERATIONS = 50;
/** Request-body ceiling for the ask route (DoS guard, fixed protocol constant). */
export declare const MAX_ASK_BODY_BYTES: number;
/** Request-body ceiling for the graph batch-append route (DoS guard). */
export declare const MAX_GRAPH_BODY_BYTES: number;
/** Canvas text ceiling fed to the ask model call; longer canvases are truncated. */
export declare const MAX_CANVAS_CONTEXT_CHARS = 24000;
//# sourceMappingURL=constants.d.ts.map