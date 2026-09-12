import { type NodeProps } from 'reactflow';
import type { MindNodeData } from '../types.ts';
interface TextNodeData extends MindNodeData {
    width?: number;
    /** UI content string (server `lines` joined by newline). */
    content?: string;
}
export declare const MindGraphTextNode: import("react").MemoExoticComponent<({ data, selected }: NodeProps<TextNodeData>) => import("react").JSX.Element>;
export {};
//# sourceMappingURL=MindGraphTextNode.d.ts.map