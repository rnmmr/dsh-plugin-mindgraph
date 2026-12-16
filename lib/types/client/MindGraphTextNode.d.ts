import { type NodeProps } from 'reactflow';
import type { MindNodeData } from '../types.ts';
import type { AskStep } from './graph-api.ts';
interface TextNodeData extends MindNodeData {
    width?: number;
    /** UI content string (server `lines` joined by newline). */
    content?: string;
    /** AI reasoning steps (UI-side mirror, saved into data.ai on demand). */
    steps?: AskStep[];
    /** True on the provisional streaming node while `/ask` is producing.
        The node never persists — the host materializes a real ai-response
        node on settle and reloadGraph swaps the document. */
    streaming?: boolean;
    /** Set once a run settles with an error; the provisional node keeps the
        failure visible (streaming:false then). */
    terminal?: boolean;
}
export declare const MindGraphTextNode: import("react").MemoExoticComponent<({ data, selected, id }: NodeProps<TextNodeData>) => import("react").JSX.Element>;
export {};
//# sourceMappingURL=MindGraphTextNode.d.ts.map