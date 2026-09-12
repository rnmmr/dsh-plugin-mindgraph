import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * MindGraph root surface: hosts the ReactFlow canvas and the AI ask panel.
 * Loads the graph from the host on mount and persists on every change.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, { addEdge, applyEdgeChanges, applyNodeChanges, Background, BackgroundVariant, Controls, } from 'reactflow';
import './reactflow.css';
import './styles.css';
import { fetchGraph, saveGraph, toUiNode, toServerNode } from "./graph-api.js";
import { MindGraphTextNode } from "./MindGraphTextNode.js";
import { MindGraphPanel } from "./MindGraphPanel.js";
import { MindGraphHeader } from "./MindGraphHeader.js";
import { MindGraphLocaleContext } from "./locale-context.js";
const nodeTypes = { text: MindGraphTextNode };
export function MindGraphRoot({ t, sessionId, }) {
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [error, setError] = useState(null);
    const [askSession, setAskSession] = useState(null);
    const rf = useRef(null);
    const saveTimer = useRef(null);
    const nodesRef = useRef(nodes);
    const edgesRef = useRef(edges);
    nodesRef.current = nodes;
    edgesRef.current = edges;
    // Load from host once (per bound session).
    useEffect(() => {
        let alive = true;
        fetchGraph(sessionId)
            .then((graph) => {
            if (!alive)
                return;
            const loadedNodes = graph.nodes.map((n) => {
                const ui = toUiNode(n);
                return {
                    id: ui.id,
                    type: ui.type === 'ai-response' ? 'text' : ui.type,
                    position: ui.position,
                    data: ui.data,
                };
            });
            const loadedEdges = graph.edges.map(e => ({
                id: e.id,
                source: e.source,
                target: e.target,
                ...(e.label !== undefined ? { label: e.label } : {}),
                ...(e.animated !== undefined ? { animated: e.animated } : {}),
            }));
            setNodes(loadedNodes);
            setEdges(loadedEdges);
        })
            .catch((err) => {
            if (!alive)
                return;
            setError(String(err));
        });
        return () => {
            alive = false;
        };
    }, [sessionId]);
    // Persist debounced on every change.
    const scheduleSave = useCallback(() => {
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            const serverNodes = nodesRef.current.map(n => toServerNode({
                id: n.id,
                type: n.type === 'ai-response' ? 'ai-response' : 'text',
                position: { x: n.position.x, y: n.position.y },
                data: n.data,
            }));
            saveGraph(sessionId, serverNodes, edgesRef.current.map((e) => ({
                id: e.id,
                source: e.source,
                target: e.target,
                ...(e.label !== undefined && typeof e.label === 'string' ? { label: e.label } : {}),
                ...(e.animated !== undefined ? { animated: e.animated } : {}),
            }))).catch((err) => {
                console.error('[mindgraph] save failed', err);
            });
        }, 400);
    }, [sessionId]);
    const onNodesChange = useCallback((changes) => {
        setNodes(nds => applyNodeChanges(changes, nds));
        scheduleSave();
    }, [scheduleSave]);
    const onEdgesChange = useCallback((changes) => {
        setEdges(eds => applyEdgeChanges(changes, eds));
        scheduleSave();
    }, [scheduleSave]);
    const onConnect = useCallback((connection) => {
        setEdges(eds => addEdge({ ...connection, animated: true }, eds));
        scheduleSave();
    }, [scheduleSave]);
    const addNode = useCallback(() => {
        const pos = rf.current?.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 }) ?? { x: 80, y: 80 };
        const node = {
            id: `node-${Date.now()}`,
            type: 'text',
            position: pos,
            data: { label: '', content: t('root.nodePlaceholder'), type: 'text' },
        };
        setNodes(nds => [...nds, node]);
        scheduleSave();
    }, [scheduleSave, t]);
    const handleAsk = useCallback((question) => {
        setAskSession({ sessionId, question });
    }, [sessionId]);
    return (_jsx(MindGraphLocaleContext.Provider, { value: t, children: _jsxs("div", { className: "mg-root", "data-conversation-composer-overlay": "", children: [_jsx(MindGraphHeader, { t: t, onAdd: addNode, onAsk: handleAsk }), error && _jsx("div", { className: "mg-error", children: t('root.loadError', { error }) }), _jsxs("div", { className: "mg-canvas", children: [_jsxs(ReactFlow, { nodes: nodes, edges: edges, nodeTypes: nodeTypes, onNodesChange: onNodesChange, onEdgesChange: onEdgesChange, onConnect: onConnect, onInit: (instance) => { rf.current = instance; }, fitView: true, children: [_jsx(Background, { variant: BackgroundVariant.Dots, gap: 24, size: 1.5 }), _jsx(Controls, {})] }), _jsx(MindGraphPanel, { t: t, session: askSession, onAsk: handleAsk, onResultNode: (node) => {
                                setNodes(nds => [...nds, node]);
                                scheduleSave();
                            } })] })] }) }));
}
//# sourceMappingURL=MindGraphRoot.js.map