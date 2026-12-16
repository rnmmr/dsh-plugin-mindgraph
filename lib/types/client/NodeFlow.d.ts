import { type MarkdownLabels, type MarkdownRenderContext } from '@deepseek-ai/dsh-client-ui-primitives';
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
import type { RootContent } from 'mdast';
/** A parsed markdown block: the mdast node plus its source line number. */
export interface Block {
    node: RootContent;
    startLine: number;
}
/** A markdown block row: renders its mdast node via the ui-primitives
 *  pipeline, and on hover reveals a dot handle on each side (original app
 *  parity). */
export declare function MarkdownBlock({ block, context, highlighted }: {
    block: Block;
    context: MarkdownRenderContext;
    highlighted: boolean;
}): import("react").JSX.Element;
/**
 * Inline reasoning disclosure, rendered the way the chat transcript renders a
 * think block: the official 24px row (think icon, title, dot separator,
 * one-line preview, hover chevron) opening into the complete Markdown in
 * compact typography, indented under the title with no panel chrome.
 * Reasoning is process, not referenceable content, so the row opts out of the
 * canvas's text-lift flow.
 */
export declare function ReasoningRow({ text, labels, t, running }: {
    text: string;
    labels: MarkdownLabels;
    t: TranslateNS<'mindgraph'>;
    /** This block is the streaming tail: preview advances per paragraph. */
    running?: boolean;
}): import("react").JSX.Element;
/**
 * One tool invocation/failure row. Renders through the shared 24px
 * DisclosureRow chrome (leading glyph, title, dot separator, summary, hover
 * chevron) — the same component the official chat and this card's reasoning
 * rows use — so a canvas card's process rows read exactly like the
 * transcript's. The title names the tool family (`读取`, `运行命令`) and the
 * summary carries the call's most telling argument (`package.json`, the
 * command, the query). Expanding reveals the call's complete result through
 * the same ui-primitives card the chat draws — a read window for file tools, a
 * terminal block for shell tools. A failed call shows its error text in the
 * summary instead.
 */
export declare function ToolRow({ name, label, status, body, t }: {
    name: string;
    label: string;
    status: 'running' | 'done' | 'error';
    /** Complete tool result text; absent while the call has not settled. */
    body?: string;
    t: TranslateNS<'mindgraph'>;
}): import("react").JSX.Element;
/** One non-text conversation row: a reasoning block or a tool call. */
export type ProcessRow = {
    kind: 'reasoning';
    text: string;
} | {
    kind: 'tool';
    name: string;
    label: string;
    status: 'running' | 'done' | 'error';
    /** Complete tool result text; rendered as the row's detail. */
    body?: string;
};
/**
 * One agent turn's process stretch, rendered the way the chat transcript
 * renders it: a single disclosure header (activity glyph, category title, step
 * count) over a capped, edge-faded scroll body holding the reasoning and tool
 * rows in order. The header starts open while the turn streams so live steps
 * stay visible; a settled card opens on demand.
 */
export declare function ProcessGroup({ rows, labels, t, running }: {
    rows: readonly ProcessRow[];
    labels: MarkdownLabels;
    t: TranslateNS<'mindgraph'>;
    running?: boolean;
}): import("react").JSX.Element;
/**
 * Question header above an answer body: the transcript's user bubble, aligned
 * to the card's right edge and clamped to two lines. The bubble only becomes
 * a control when the text actually overflows it, so a short prompt carries no
 * dead affordance.
 */
export declare function QuestionHead({ text, t, highlighted }: {
    text: string;
    t: TranslateNS<'mindgraph'>;
    highlighted?: boolean;
}): import("react").JSX.Element;
//# sourceMappingURL=NodeFlow.d.ts.map