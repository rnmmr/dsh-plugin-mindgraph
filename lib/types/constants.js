/**
 * MindGraph runtime constants, split from `types.ts` so that file stays a
 * pure type vocabulary (repo rule: no runtime values in `src/types.ts`).
 */
/** Max AI loop iterations before bailing out. */
export const MAX_AI_ITERATIONS = 50;
/** Request-body ceiling for the graph batch-append route (DoS guard). */
export const MAX_GRAPH_BODY_BYTES = 512 * 1024;
/** Request-body ceiling for the ask route (question + references + draft). */
export const MAX_ASK_BODY_BYTES = 256 * 1024;
//# sourceMappingURL=constants.js.map