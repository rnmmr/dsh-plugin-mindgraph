/**
 * MindGraph top bar: add node and board status.
 */
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
interface Props {
    t: TranslateNS<'mindgraph'>;
    onAdd: () => void;
    onHelp: () => void;
    onSettings: () => void;
}
export declare function MindGraphHeader({ t, onAdd, onHelp, onSettings }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=MindGraphHeader.d.ts.map