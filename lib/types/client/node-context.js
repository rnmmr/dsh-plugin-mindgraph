/**
 * React context carrying canvas-level UI state into ReactFlow node
 * components (which render in a separate React tree).
 */
import { createContext, useContext } from 'react';
export const MindGraphNodeContext = createContext(null);
/** Read the canvas interaction face provided by MindGraphRoot. */
export function useMindGraphNode() {
    const canvas = useContext(MindGraphNodeContext);
    if (canvas === null) {
        throw new Error('MindGraphNodeContext missing; node rendered outside MindGraphRoot');
    }
    return canvas;
}
//# sourceMappingURL=node-context.js.map