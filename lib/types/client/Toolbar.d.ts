import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
export interface MindGraphToolbarProps {
    t: TranslateNS<'mindgraph'>;
    /** Add a node at the viewport center. */
    onAdd: () => void;
    /** Clear all nodes and edges (double-click confirm on the same button). */
    onClear: () => void;
    /** Toggle scroll/zoom canvas interaction. */
    scrollMode: boolean;
    onToggleScrollMode: () => void;
    /** Auto-arrange the board: spine mainline + branches, via composeLayout. */
    onArrange: () => void;
}
export declare function MindGraphToolbar({ t, onAdd, onClear, scrollMode, onToggleScrollMode, onArrange }: MindGraphToolbarProps): import("react").JSX.Element;
//# sourceMappingURL=Toolbar.d.ts.map