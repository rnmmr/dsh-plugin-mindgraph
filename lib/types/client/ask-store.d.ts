import type { AskReferenceClient, AskStep } from './graph-api.ts';
/** One in-flight or settled canvas ask run (client-side mirror). */
export interface AskRunSnapshot {
    /** Monotonic run id; UI drops stale events from earlier runs. */
    readonly runId: number;
    /** True while the host loop is streaming. */
    readonly running: boolean;
    /** Progressive steps accepted so far. */
    readonly steps: readonly AskStep[];
    /** Accumulated answer text (text deltas only, markdown source). */
    readonly text: string;
    /** Terminal error text (null while running / after success). */
    readonly error: string | null;
    /** Raw user ask text this run answers. */
    readonly question: string | null;
    /** Pre-created host node id for this run (null until the host
        announces it as the first SSE event). */
    readonly nodeId: string | null;
    /** Host-persisted reference edge id for this run (present when the ask
        cited a canvas node; the client adopts it to keep saves in sync). */
    readonly edgeId: string | null;
    /** Canvas references carried into this run (composer chips), so the
        spawn effect can anchor the preview edge without a live selection. */
    readonly references: readonly AskReferenceClient[];
}
/** Observable ask-run bridge. */
export declare const askRunStore: import("@deepseek-ai/dsh-client-store").SnapshotStore<AskRunSnapshot>;
/** Current lifted canvas references captured for the ask claim. */
export declare function liftReferences(): readonly AskReferenceClient[];
/** Replace the lifted-reference set (MindGraphRoot calls on selection change). */
export declare function setLiftedReferences(refs: readonly AskReferenceClient[]): void;
/** Invalidate a stale references snapshot after a graph mutation. */
export declare function clearLiftedReferences(): void;
/**
 * Begin a new ask run and return its run id. Any earlier run is replaced —
 * the status line renders only the latest.
 */
export declare function beginAskRun(): number;
/** Record the references snapshot carried into this run (composer chips). */
export declare function setAskReferences(runId: number, references: readonly AskReferenceClient[]): void;
/** Record the user's question text for this run (composer claim). */
export declare function setAskQuestion(runId: number, question: string): void;
/** Record the pre-created host node id announced as the first SSE event. */
export declare function setAskNodeId(runId: number, nodeId: string, edgeId?: string): void;
/**
 * Append one step to the current run (no-op for stale run ids).
 *
 * The host forwards process events as they stream, so reasoning and tool
 * arguments arrive one delta at a time. Fold each delta into the row it
 * belongs to: consecutive thoughts share one disclosure, and argument
 * deltas of the same tool call share one tool row.
 * @param runId - run owning the step; stale ids are ignored.
 * @param step - one streamed step.
 */
export declare function appendAskStep(runId: number, step: AskStep): void;
/**
 * Record a settled tool result.
 *
 * A successful result attaches its complete text to the invocation row (the
 * canvas renders it through the same ui-primitives card the chat uses); a
 * failure appends the conversation's separate error row so the invocation
 * keeps its argument summary.
 * @param runId - run owning the step; stale ids are ignored.
 * @param callId - provider call id carried by the tool-call deltas.
 * @param body - complete result text.
 * @param isError - whether the call failed.
 */
export declare function settleAskTool(runId: number, callId: string, body: string, isError: boolean): void;
/** Append an answer text delta (no-op for stale run ids). */
export declare function appendAskText(runId: number, delta: string): void;
/** Revoke a previously appended answer text tail (the host refolds it
    into thinking when a tool call follows — no-op for stale run ids). */
export declare function revokeAskText(runId: number, delta: string): void;
/** Settle the current run with a terminal error (stale ids ignored). */
export declare function settleAskError(runId: number, error: string): void;
/** Settle the current run successfully (stale ids ignored). */
export declare function settleAskDone(runId: number): void;
//# sourceMappingURL=ask-store.d.ts.map