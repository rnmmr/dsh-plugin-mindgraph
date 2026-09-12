import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
import { type Node } from 'reactflow';
import { type AskSession } from './graph-api.ts';
interface Props {
    t: TranslateNS<'mindgraph'>;
    session: AskSession | null;
    onAsk: (q: string) => void;
    onResultNode: (node: Node) => void;
}
export declare function MindGraphPanel({ t, session, onAsk, onResultNode }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=MindGraphPanel.d.ts.map