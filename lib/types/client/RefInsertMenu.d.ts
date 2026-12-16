import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
import type { NodeSelection } from './node-context.tsx';
interface Props {
    t: TranslateNS<'mindgraph'>;
    selection: NodeSelection;
    onClose: () => void;
    onInsert: () => void;
}
export declare function RefInsertMenu({ t, selection, onClose, onInsert }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=RefInsertMenu.d.ts.map