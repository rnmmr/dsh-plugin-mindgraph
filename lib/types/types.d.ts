/**
 * MindGraph shared type vocabulary, used by both the host service (tools,
 * persistence, AI loop) and the browser client (canvas, panel).
 */
/** Node visual type. */
export type MindNodeType = 'text' | 'ai-response';
/**
 * Origin of one node materialized from the conversation transcript.
 * Present only on read-only conversation nodes; a clone drops it.
 */
export interface MindNodeSource {
    /** Session the transcript came from. */
    sessionId: string;
    /** Source event seq (or message ordinal when the log had no seq). */
    seq: number;
    /** Which side of the conversation produced the node. */
    role: 'user' | 'assistant';
}
/** Serializable content carried by every mindgraph node. */
export interface MindNodeData {
    label: string;
    /** Paragraph content: one array entry per line/paragraph. */
    lines: string[];
    /** AI answer origin, present only on ai-response nodes. */
    ai?: {
        question: string;
        steps: AIReportStep[];
    };
    type: MindNodeType;
    /**
     * Read-only node: rendered without the editor, and rejected by the host's
     * write path. Conversation materialization produces these; the canvas lets
     * the user clone one into an editable copy instead of editing in place.
     */
    readonly?: true;
    /** Transcript origin for read-only conversation nodes. */
    source?: MindNodeSource;
    /**
     * Marks a node on the conversation main line, which the canvas paints in
     * the conversation accent (blue) so the transcript thread reads apart from
     * the user's own notes.
     */
    mainline?: true;
    /** User-adjusted node width in canvas px (persisted so resizing survives
        a reload). Absent = fall back to the canvas default width. */
    width?: number;
    /** User-picked card background color (CSS color). Absent = default dark. */
    bgColor?: string;
    /** User-picked base font size in px for the card body. Absent = 13px. */
    fontSize?: number;
    /** Hides the thinking timeline even when the node carries steps.
        Absent = shown. */
    showThinking?: boolean;
    /** Thinking-process steps lifted from a transcript assistant message
        (the `reasoning` blocks), independent of `ai` (which is ask-loop
        origin). Kept for older nodes and for the node settings reset; the
        canvas renders `flow` when present. */
    thinking?: AIReportStep[];
    /** User question shown above the answer (merged transcript nodes and
        ask-loop answer nodes). Absent on plain notes and orphan replies. */
    question?: string;
    /** Ordered body parts of an AI answer, in transcript order. Text parts
        point at 1-based line ranges in `lines` so paragraph handles and line
        references keep their anchors; reasoning/tool parts render inline
        between them. Absent = fall back to `thinking` + the whole body. */
    flow?: MindNodeFlowPart[];
}
/** One ordered item of an AI answer body (see `MindNodeData.flow`). */
export type MindNodeFlowPart = {
    kind: 'reasoning';
    text: string;
} | {
    kind: 'tool';
    name: string;
    label: string;
    status: 'running' | 'done' | 'error';
    /** Full tool result text, as the conversation log carries it. The canvas
        renders it through the same ui-primitives card the chat uses (read
        window / terminal output). Absent for calls that produced no result. */
    body?: string;
} | {
    kind: 'text';
    from: number;
    to: number;
};
/** One step of the AI reasoning report attached to an ai-response node. */
export interface AIReportStep {
    label: string;
    tool?: string;
    status: 'running' | 'done' | 'error' | 'info';
}
/** A serializable node in the graph. */
export interface MindNode {
    id: string;
    type: MindNodeType;
    position: {
        x: number;
        y: number;
    };
    data: MindNodeData;
    /** Raw edge id this node was created from (ai-response source edge). */
    sourceEdgeId?: string;
}
/** A serializable edge in the graph. */
export interface MindEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
    /** Mark an edge animated (used for ai-response flows). */
    animated?: boolean;
    /** Source anchor on the source node (e.g. `handle-bottom` for a whole-node
        citation, `handle-p-left-N` for a line-level citation). Absent = the
        edge attaches to the default node anchor. */
    sourceHandle?: string;
}
/** The full graph document persisted in storage and served to the client. */
export interface MindGraph {
    nodes: MindNode[];
    edges: MindEdge[];
}
//# sourceMappingURL=types.d.ts.map