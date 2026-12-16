import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
/** Props composed by the `conversation.input.right` slot entry (session scope). */
export type AskComposerOverlayProps = PropsRuntime<'conversation.input.right'> & PropsLocale<'mindgraph'>;
/**
 * The trailing entry: a send circle sized and positioned like the host
 * primary (negative right margin + z-index), gated exactly like it (empty or
 * busy disables).
 */
export declare function AskComposerOverlay({ sessionId, inputActions, useInput, t }: AskComposerOverlayProps): import("react").JSX.Element | null;
//# sourceMappingURL=AskComposerOverlay.d.ts.map