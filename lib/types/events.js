/**
 * MindGraph session-log event vocabulary.
 *
 * Every canvas change is appended to the owning session's durable log as one
 * of the five `mindgraph/*` events below (PRD-mindgraph §5.1). The canvas is
 * never stored separately: host and browser both replay the log and fold the
 * events back into a `MindGraph` document.
 *
 * The payloads carry a literal `schemaVersion: 1`, mirroring the
 * message-edit `message-tree/version` envelope convention so future readers
 * can reject older payload shapes without guessing.
 *
 * This module is host-only (imported from `graph.ts` / `api.ts`); the browser
 * client reads the folded document through `/mindgraph/graph`, never the raw
 * event stream.
 *
 * @module @deepseek-ai/dsh-client-mindgraph/events
 */
export {};
//# sourceMappingURL=events.js.map