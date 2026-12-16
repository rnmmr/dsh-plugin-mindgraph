import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * MindGraph root surface: hosts the ReactFlow canvas, floating toolbar,
 * reference-insert menu, and help/settings modals. Loads the graph from the
 * host on mount and persists on every change; AI answers live in the
 * conversation and materialize back onto the canvas via put_node.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactFlow, { addEdge, applyEdgeChanges, applyNodeChanges, Background, BackgroundVariant, ConnectionMode, Controls, MarkerType, MiniMap, Panel, } from 'reactflow';
import './reactflow.css';
import './styles.css';
import { fetchGraph, materializeConversation, saveGraph, toUiNode, toServerNode, listNodeRevisions, saveNodeRevision } from "./graph-api.js";
import { buildReferenceInsert, headingOf } from "./refs.js";
import { relocateLineRange } from "./node-tag.js";
import { hasLiveSelection } from "./selection.js";
import { outputOnlyNodeData, blockKind } from "./node-output.js";
import { nodeActionLabel, nodeActions } from "./node-actions.js";
import { readAskPrompt, writeAskPrompt } from "./ask-prompt.js";
import { composeLayout } from "./layout.js";
import { askRunStore, liftReferences, setLiftedReferences } from "./ask-store.js";
import { registerOfficialGate } from "./ask-source.js";
import { referencesLastOfficialAssistant } from "./official-ask.js";
import { MindGraphTextNode } from "./MindGraphTextNode.js";
import { MindGraphLocaleContext } from "./locale-context.js";
import { MindGraphNodeContext } from "./node-context.js";
import { MindGraphToolbar } from "./Toolbar.js";
import { setCanvasViewActive } from "./canvas-active.js";
import { RefInsertMenu } from "./RefInsertMenu.js";
import { MindGraphModals } from "./Modals.js";
import { MindGraphCustomEdge } from "./Edge.js";
import { Menu } from '@deepseek-ai/dsh-client-ui-primitives';
const nodeTypes = { text: MindGraphTextNode };
const edgeTypes = { default: MindGraphCustomEdge };
/** Material Symbols "push_pin" (24px grid, 960 units tall): filled while the
 *  minimap is pinned, outlined while it is collapsed, so the toggle shows its
 *  own state instead of relying on a tooltip. */
function MinimapPinIcon({ filled = false, size = 16 }) {
    return (_jsx("svg", { viewBox: "0 -960 960 960", width: size, height: size, fill: "currentColor", "aria-hidden": "true", children: _jsx("path", { d: filled
                ? 'm640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Z'
                : 'm640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Zm-286 80h252l-46-46v-314H400v314l-46 46Zm126 0Z' }) }));
}
export function MindGraphRoot({ t, sessionId, insertReference, inputActions, useSession, }) {
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [error, setError] = useState(null);
    /** Bump to remount the whole flow once when nodes never got measured
        (ReactFlow measures nodes via ResizeObserver; on first mount in a
        background/occluded tab the callbacks never fire, the nodes stay
        invisible and every edge is dropped by EdgeRenderer). */
    const [flowKey, setFlowKey] = useState(0);
    /** Whether this board first mounted while the document was hidden. */
    const mountedHidden = useRef(false);
    const [selection, setSelection] = useState(null);
    /** Node currently lifting a text selection; freezes other nodes' text
        so a drag can't spill into a neighboring node (see node-context). */
    const [textSelectId, setTextSelectId] = useState(null);
    const [scrollMode, setScrollMode] = useState(false);
    const [showHelp, setShowHelp] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    /**
     * Whether the minimap is pinned open. Unpinning collapses the card to its
     * toggle button so it stops covering the board; the choice survives reloads
     * like the other board preferences.
     */
    const [minimapPinned, setMinimapPinned] = useState(() => {
        try {
            return localStorage.getItem('mg-minimap-pinned') !== 'false';
        }
        catch {
            return true;
        }
    });
    const toggleMinimapPinned = useCallback(() => {
        setMinimapPinned((pinned) => {
            const next = !pinned;
            try {
                localStorage.setItem('mg-minimap-pinned', String(next));
            }
            catch { /* storage unavailable */ }
            return next;
        });
    }, []);
    /** User-set default width for new nodes (persisted locally). */
    const [defaultWidth, setDefaultWidth] = useState(() => {
        const raw = localStorage.getItem('mg-default-width');
        const n = raw === null ? NaN : Number(raw);
        return Number.isFinite(n) && n >= 240 && n <= 1200 ? n : 450;
    });
    const setDefaultWidthPersisted = useCallback((w) => {
        setDefaultWidth(w);
        try {
            localStorage.setItem('mg-default-width', String(w));
        }
        catch { /* storage unavailable */ }
    }, []);
    /** User-set custom ask prompt (persisted locally, appended to the
        default system prompt on the host side). */
    const [askPrompt, setAskPrompt] = useState(() => readAskPrompt(window.localStorage));
    const setAskPromptPersisted = useCallback((p) => {
        setAskPrompt(p);
        writeAskPrompt(window.localStorage, p);
    }, []);
    const [contextNodeId, setContextNodeId] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);
    /** In-place editors by node id, so the right-click menu (owned by the root,
        not the node) can open one. */
    const editorsRef = useRef(new Map());
    /** Modifier held while dragging — Ctrl moves nodes (no text select),
        Space pans the canvas (no node drag). */
    const [dragKey, setDragKey] = useState('none');
    /** Alt or Shift held → wheel pans the canvas temporarily (like scroll
        mode; Shift+wheel adds the horizontal scroll reactflow ships). */
    const [panModifier, setPanModifier] = useState(false);
    /** Which pan modifier is actually held, driving the wheel-pan cursor:
        Alt shows up/down arrows (vertical pan), Shift left/right (horizontal). */
    const [panKey, setPanKey] = useState(null);
    const modifierKeys = useRef({ alt: false, shift: false });
    const syncPanModifier = useCallback(() => {
        setPanModifier(modifierKeys.current.alt || modifierKeys.current.shift);
        setPanKey(modifierKeys.current.alt ? 'alt' : modifierKeys.current.shift ? 'shift' : null);
    }, []);
    const rf = useRef(null);
    const saveTimer = useRef(null);
    const nodesRef = useRef(nodes);
    const edgesRef = useRef(edges);
    /** Undo history: whole-document snapshots of USER-intent operations only.
        Materialization (conv-* chain) never enters the stack — undoing would
        fight the transcript. Stack holds up to 50 steps; `undoIndex` is the
        cursor: 0 = no snapshot, >= 1 = top of stack when nothing un-done. */
    const undoStack = useRef([]);
    const redoStack = useRef([]);
    /** Latest undo/redo handlers, held in a ref so the window-level key
        listener (registered once) can call them without stale closures. */
    const undoActionsRef = useRef({
        undo: () => { },
        redo: () => { },
    });
    /** Latest copy/paste handlers, held in a ref so the window-level key
        listener (registered once) can call them without stale closures. */
    const clipboardActionsRef = useRef({
        copy: () => { },
        paste: () => { },
    });
    nodesRef.current = nodes;
    edgesRef.current = edges;
    /** Adopt a host graph document into ReactFlow state. */
    const adoptGraph = useCallback((graph) => {
        setNodes(graph.nodes.map((n) => {
            const ui = toUiNode(n);
            return {
                id: ui.id,
                type: ui.type === 'ai-response' ? 'text' : ui.type,
                position: ui.position,
                data: ui.data,
            };
        }));
        setEdges(graph.edges.map(e => ({
            id: e.id,
            source: e.source,
            target: e.target,
            ...(e.label !== undefined ? { label: e.label } : {}),
            ...(e.animated !== undefined ? { animated: e.animated } : {}),
            // Legacy edges saved before paragraph handles had no sourceHandle;
            // ReactFlow anchored them to the first source handle anyway, which is
            // exactly handle-p-left-1 — so backfill that so dragging flips them
            // like any other paragraph edge. Mainline transcript edges
            // (conv-edge-*) always anchor to the bottom of the source node.
            sourceHandle: e.id.startsWith('conv-edge-')
                ? 'handle-bottom-source'
                : (typeof e.sourceHandle === 'string' && e.sourceHandle
                    ? e.sourceHandle
                    : 'handle-p-left-1'),
        })));
    }, []);
    // Load from host once (per bound session). The conversation transcript is
    // materialized first (idempotent — already-on-board nodes are left alone),
    // then the full graph is fetched, so switching to the canvas always shows
    // the blue mainline of the session's messages beside the user's notes.
    useEffect(() => {
        let alive = true;
        if (document.visibilityState === 'hidden')
            mountedHidden.current = true;
        // This view entry is the selected view while mounted: raise the canvas
        // activation flag so the composer takeover intercepts Enter/send only
        // here, standing down in the chat/轨迹/版本 tabs.
        setCanvasViewActive(true);
        materializeConversation(sessionId)
            .catch(() => { })
            .then(() => fetchGraph(sessionId))
            .then((graph) => {
            if (!alive)
                return;
            adoptGraph(graph);
        })
            .catch((err) => {
            if (!alive)
                return;
            setError(String(err));
        });
        return () => {
            alive = false;
            setCanvasViewActive(false);
        };
    }, [sessionId, adoptGraph]);
    /** The mounted canvas answers the composer's "does this ask continue the
        official conversation?" question for its own session. */
    useEffect(() => registerOfficialGate(sessionId, references => referencesLastOfficialAssistant(references, nodesRef.current)), [sessionId]);
    // A finished conversation turn becomes the next read-only chain card. This
    // covers turns the canvas handed to the official conversation (the composer
    // submits those there) as well as turns sent from the chat tab.
    const running = useSession(snapshot => snapshot.running);
    const wasRunning = useRef(false);
    useEffect(() => {
        const settled = wasRunning.current && !running;
        wasRunning.current = running;
        if (!settled)
            return;
        let alive = true;
        materializeConversation(sessionId)
            .catch(() => { })
            .then(() => fetchGraph(sessionId))
            .then((graph) => { if (alive)
            adoptGraph(graph); })
            .catch(() => { });
        return () => { alive = false; };
    }, [running, sessionId, adoptGraph]);
    // Background-tab rescue: if the board first mounted while the document
    // was hidden (e.g. the board tab was never foregrounded), ReactFlow's
    // ResizeObserver callbacks never run, so no node is measured and the
    // EdgeRenderer drops every edge. When the document becomes visible for
    // the first time, remount the flow once so measurement happens.
    useEffect(() => {
        if (!mountedHidden.current)
            return;
        const onVisible = () => {
            if (document.visibilityState === 'hidden')
                return;
            document.removeEventListener('visibilitychange', onVisible);
            setFlowKey(k => k + 1);
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => document.removeEventListener('visibilitychange', onVisible);
    }, []);
    // Persist debounced on every change.
    const scheduleSave = useCallback(() => {
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            // The streaming node is the HOST's pre-created ai-response node — it
            // lives on the server already (same id), so it MUST stay in saves or
            // the diff would delete it mid-run. Only locally invented pieces are
            // excluded: the legacy ask-node-* provisional shell and terminal
            // markers. Cards marked terminal indicate archived/abandoned nodes.
            const serverNodes = nodesRef.current
                .filter(n => !n.id.startsWith('ask-node-')
                && !n.data?.terminal)
                .map(n => toServerNode({
                id: n.id,
                // ReactFlow node `type` is always the registered node type ('text');
                // the *server* type lives on data.type (set by toUiNode). Host
                // validation requires data.type === raw.type, so use data.type.
                type: n.data?.type === 'ai-response' ? 'ai-response' : 'text',
                position: { x: n.position.x, y: n.position.y },
                data: n.data,
            }));
            const serverNodeIds = new Set(serverNodes.map(n => n.id));
            saveGraph(sessionId, serverNodes, edgesRef.current
                // Persist only edges whose endpoints are present in the saved node
                // set. This drops provisional/excluded endpoints (ask-node-* shells,
                // terminal cards) and any zombie edge left over from a deleted node
                // (e.g. a manual connect to a streaming shell that never hits the
                // server), so the host document never learns a dangling edge in the
                // first place.
                .filter((e) => {
                if (e.id.startsWith('ask-edge-'))
                    return false;
                return serverNodeIds.has(e.source) && serverNodeIds.has(e.target);
            })
                .map((e) => ({
                id: e.id,
                source: e.source,
                target: e.target,
                ...(e.label !== undefined && typeof e.label === 'string' ? { label: e.label } : {}),
                ...(e.animated !== undefined ? { animated: e.animated } : {}),
                ...(e.sourceHandle !== undefined && typeof e.sourceHandle === 'string' ? { sourceHandle: e.sourceHandle } : {}),
            }))).catch((err) => {
                console.error('[mindgraph] save failed', err);
            });
        }, 400);
    }, [sessionId]);
    /** Record the current canvas document as a new undo step (user intent
        only — callers decide their own granularity). Called BEFORE the
        mutation: the current (pre-op) state is a history step, and any saved
        redo branch is abandoned by the fresh change. */
    const pushUndo = useCallback(() => {
        undoStack.current = [...undoStack.current, {
                nodes: nodesRef.current.map(n => ({ ...n })),
                edges: edgesRef.current.map(e => ({ ...e })),
            }];
        if (undoStack.current.length > 50)
            undoStack.current.shift();
        redoStack.current = [];
    }, []);
    const currentDocument = () => ({
        nodes: nodesRef.current.map(n => ({ ...n })),
        edges: edgesRef.current.map(e => ({ ...e })),
    });
    const applyDocument = useCallback((snap) => {
        setNodes(snap.nodes.map(n => ({ ...n })));
        setEdges(snap.edges.map(e => ({ ...e })));
        setSelection(null);
        scheduleSave();
    }, [scheduleSave]);
    /** Undo: the undo stack holds PRE-op snapshots. Pop the one before the
        last operation, archive the current (post-op) state for redo, and
        restore the popped snapshot — exactly one step back. */
    const undo = useCallback(() => {
        const pre = undoStack.current.pop();
        if (pre === undefined)
            return;
        redoStack.current = [...redoStack.current, currentDocument()];
        if (redoStack.current.length > 50)
            redoStack.current.shift();
        applyDocument(pre);
    }, [applyDocument]);
    /** Redo: pop the archived post-op state and re-apply it. The state we are
        LEAVING becomes a pre-op step again (push current onto the undo stack),
        so the restored document sits above the stack top and the next undo
        lands exactly one step back. */
    const redo = useCallback(() => {
        const post = redoStack.current.pop();
        if (post === undefined)
            return;
        undoStack.current = [...undoStack.current, currentDocument()];
        if (undoStack.current.length > 50)
            undoStack.current.shift();
        applyDocument(post);
    }, [applyDocument]);
    undoActionsRef.current = { undo, redo };
    const onNodesChange = useCallback((changes) => {
        // Guard the read-only transcript chain: never apply a `remove` change
        // to a node marked readonly (keyboard deletion goes through onKeyDown,
        // which already skips them; this closes the remaining paths).
        const filtered = changes.filter((change) => {
            if (change.type !== 'remove')
                return true;
            const node = nodesRef.current.find(n => n.id === change.id);
            return node === undefined || node.data.readonly !== true;
        });
        setNodes(nds => applyNodeChanges(filtered, nds));
        scheduleSave();
    }, [scheduleSave]);
    const onEdgesChange = useCallback((changes) => {
        // Guard the conversation mainline: conv-edge-* edges are owned by the
        // materialized transcript chain and must never be deletable (they would
        // only be recreated on the next canvas visit anyway).
        const filtered = changes.filter((change) => {
            if (change.type !== 'remove')
                return true;
            return !change.id.startsWith('conv-edge-');
        });
        setEdges(eds => applyEdgeChanges(filtered, eds));
        scheduleSave();
    }, [scheduleSave]);
    const onConnect = useCallback((connection) => {
        pushUndo();
        setEdges(eds => addEdge({
            ...connection,
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: '#6366f1' },
        }, eds));
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    // Paragraph-level edges (handle-p-left-N / handle-p-right-N) anchor to
    // the side of the source node facing the target. When a node is dragged
    // the target can cross to the other side, so during and after every drag
    // update every paragraph edge to the handle on the side that now faces
    // the target (mirrors the original app's FlowCanvas.updateEdgeHandles).
    //
    // IMPORTANT: during a drag ReactFlow moves nodes in its INTERNAL store —
    // the external React `nodes` state (nodesRef) only catches up via
    // onNodesChange, so it lags behind. We therefore read positions from the
    // live node snapshot ReactFlow hands to onNodeDrag/onNodeDragStop.
    const updateEdgeHandles = useCallback((liveNodes) => {
        // NOTE: onNodeDrag/onNodeDragStop hand us ONLY the dragged node(s) as
        // the `nodes` snapshot, NOT the full node list. So merge the live
        // snapshot (fresh drag positions) on top of the full store snapshot
        // (rf.getNodes(), which is also live during a drag), falling back to
        // the React state last. Positions for the dragged node thus always come
        // from the live snapshot, and any other node (source/target) is found
        // in the store — this is what makes the handle flip work during drags.
        const storeNodes = rf.current?.getNodes() ?? nodesRef.current;
        const liveById = new Map((liveNodes ?? []).map(n => [n.id, n]));
        const ns = liveNodes?.length
            ? storeNodes.map(n => liveById.get(n.id) ?? n)
            : storeNodes;
        let changed = false;
        const next = edgesRef.current.map((edge) => {
            const sourceNode = ns.find(n => n.id === edge.source);
            const targetNode = ns.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode)
                return edge;
            const isTargetOnLeft = targetNode.position.x < sourceNode.position.x;
            let newSourceHandle = edge.sourceHandle;
            if (edge.sourceHandle?.startsWith('handle-p-')) {
                const paragraphIndex = edge.sourceHandle.split('-').pop();
                newSourceHandle = isTargetOnLeft
                    ? `handle-p-left-${paragraphIndex}`
                    : `handle-p-right-${paragraphIndex}`;
            }
            let newTargetHandle = edge.targetHandle;
            if (edge.targetHandle?.startsWith('handle-p-')) {
                const paragraphIndex = edge.targetHandle.split('-').pop();
                newTargetHandle = isTargetOnLeft
                    ? `handle-p-right-${paragraphIndex}`
                    : `handle-p-left-${paragraphIndex}`;
            }
            if (edge.sourceHandle !== newSourceHandle || edge.targetHandle !== newTargetHandle) {
                changed = true;
                return {
                    ...edge,
                    ...(newSourceHandle === undefined || newSourceHandle === null ? {} : { sourceHandle: newSourceHandle }),
                    ...(newTargetHandle === undefined || newTargetHandle === null ? {} : { targetHandle: newTargetHandle }),
                };
            }
            return edge;
        });
        if (changed) {
            setEdges(next);
            scheduleSave();
        }
    }, [scheduleSave]);
    // Live-follow during the drag (the node snapshot updates every frame), so
    // the edge flips the moment the target crosses to the other side.
    const onNodeDrag = useCallback((_e, _node, liveNodes) => {
        updateEdgeHandles(liveNodes);
    }, [updateEdgeHandles]);
    // A drag is a user-intent move: snapshot the pre-drag document once at
    // drag start so Ctrl+Z returns the node to where it was. (onNodeDragStart
    // fires once per drag — not per frame — so this never floods the stack.)
    const onNodeDragStart = useCallback((_e, _node) => {
        pushUndo();
    }, [pushUndo]);
    // Final pass after the drag settles (also covers a drag that ended
    // without firing onNodeDrag, e.g. a zero-distance click-drag).
    const onNodeDragStop = useCallback((_e, _node, liveNodes) => {
        updateEdgeHandles(liveNodes);
    }, [updateEdgeHandles]);
    // Track Ctrl / Space so the canvas can change what a drag does (move the
    // node vs pan the board) before the pointer goes down. Space also needs
    // preventDefault to stop the page from scrolling.
    useEffect(() => {
        const isEditableTarget = () => {
            const active = document.activeElement;
            return !!active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
        };
        const onKeyDownWin = (e) => {
            // Global copy/paste of node content: Ctrl/Cmd+C copies the selected
            // node's text, Ctrl/Cmd+V spawns a node from clipboard text. Skipped
            // while an input/textarea is focused so the browser's native
            // copy/paste still wins inside editors.
            if ((e.ctrlKey || e.metaKey) && !isEditableTarget()) {
                if (e.key.toLowerCase() === 'c') {
                    // A live text selection wins: let the browser copy just the
                    // highlighted run (native copy event) instead of the whole
                    // node's content.
                    if (hasLiveSelection(window.getSelection()))
                        return;
                    const selected = nodesRef.current.find(n => n.selected);
                    if (selected) {
                        e.preventDefault();
                        clipboardActionsRef.current.copy(selected.id);
                    }
                    return;
                }
                if (e.key.toLowerCase() === 'v') {
                    e.preventDefault();
                    clipboardActionsRef.current.paste();
                    return;
                }
                if (e.key.toLowerCase() === 'z') {
                    e.preventDefault();
                    if (e.shiftKey)
                        undoActionsRef.current.redo();
                    else
                        undoActionsRef.current.undo();
                    return;
                }
                if (e.key.toLowerCase() === 'y') {
                    // Ctrl/Cmd+Y as redo too (Windows keeps the classic binding).
                    e.preventDefault();
                    undoActionsRef.current.redo();
                    return;
                }
            }
            if (e.code === 'Space') {
                if (isEditableTarget())
                    return;
                e.preventDefault();
                setDragKey('space');
            }
            else if (e.key === 'Control') {
                setDragKey('ctrl');
            }
            else if (e.key === 'Alt') {
                // Block the OS menu-rail focus that plain Alt triggers.
                e.preventDefault();
                modifierKeys.current.alt = true;
                syncPanModifier();
            }
            else if (e.key === 'Shift') {
                // Never preventDefault Shift (Shift+Tab etc. must keep working);
                // holding it in an input while typing should not grab the canvas.
                if (isEditableTarget())
                    return;
                modifierKeys.current.shift = true;
                syncPanModifier();
            }
        };
        const onKeyUpWin = (e) => {
            if (e.code === 'Space' || e.key === 'Control')
                setDragKey('none');
            if (e.key === 'Alt') {
                modifierKeys.current.alt = false;
                syncPanModifier();
            }
            else if (e.key === 'Shift') {
                modifierKeys.current.shift = false;
                syncPanModifier();
            }
        };
        const onBlurWin = () => {
            setDragKey('none');
            modifierKeys.current.alt = false;
            modifierKeys.current.shift = false;
            syncPanModifier();
        };
        window.addEventListener('keydown', onKeyDownWin, true);
        window.addEventListener('keyup', onKeyUpWin, true);
        window.addEventListener('blur', onBlurWin);
        return () => {
            window.removeEventListener('keydown', onKeyDownWin, true);
            window.removeEventListener('keyup', onKeyUpWin, true);
            window.removeEventListener('blur', onBlurWin);
        };
    }, []);
    // Delete / Backspace removes selected nodes and their edges. Deleting a
    // node cascades its touching edges too — otherwise the next save would
    // persist edges whose endpoints no longer exist (zombie edges).
    // Read-only conversation nodes and their mainline edges are exempt: the
    // transcript chain can only be removed by clearing the whole session's
    // board, never per-node or per-edge.
    const addNode = useCallback(() => {
        pushUndo();
        const pos = rf.current?.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 }) ?? { x: 80, y: 80 };
        const node = {
            id: `node-${Date.now()}`,
            type: 'text',
            position: pos,
            data: { label: '', content: t('root.nodePlaceholder'), type: 'text' },
        };
        setNodes(nds => [...nds, node]);
        scheduleSave();
    }, [scheduleSave, t, pushUndo]);
    // ---- Board actions ----
    const clearBoard = useCallback(() => {
        pushUndo();
        // The conversation transcript is not cleared away: read-only nodes and
        // their chain edges survive "clear board" (only the user's own notes go).
        const survivorIds = new Set(nodesRef.current.filter(n => n.data.readonly === true).map(n => n.id));
        setNodes(nds => nds.filter(n => survivorIds.has(n.id)));
        setEdges((eds) => {
            if (survivorIds.size === 0)
                return [];
            const keep = new Set();
            for (const e of eds) {
                if (survivorIds.has(e.source) && survivorIds.has(e.target))
                    keep.add(e.id);
            }
            return eds.filter(e => keep.has(e.id));
        });
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /**
     * Auto-arrange the whole board: recompute every node position via
     * composeLayout (spine = conversation mainline in seq order, branches
     * stacked beside their anchor, unreachable nodes in a right column) and
     * fit the viewport to the result. One undo step restores the old layout.
     */
    const arrangeBoard = useCallback(() => {
        pushUndo();
        const laid = composeLayout(nodesRef.current, edgesRef.current);
        setNodes(laid);
        scheduleSave();
        // Fit after the new positions land (requestAnimationFrame gives
        // ReactFlow one paint to measure before the fit).
        requestAnimationFrame(() => {
            rf.current?.fitView({ padding: 0.3, duration: 400 });
        });
    }, [pushUndo, scheduleSave]);
    /** Insert a reference chip into the composer from a canvas selection. The
        node's current content is snapshotted (lazy revision) first so the
        model text carries a stable version that survives later edits. */
    const insertRefFromSelection = useCallback(async () => {
        if (!selection || !insertReference || !inputActions)
            return;
        const node = nodesRef.current.find(n => n.id === selection.nodeId);
        if (!node) {
            setSelection(null);
            return;
        }
        const data = node.data;
        const lines = (data.content ?? '').split('\n');
        let revision;
        try {
            revision = await saveNodeRevision(sessionId, selection.nodeId, lines);
        }
        catch {
            // Snapshot failed: still insert the reference (revision stays absent).
        }
        const ref = {
            nodeId: selection.nodeId,
            label: headingOf(lines),
            ...(revision !== undefined && revision > 0 ? { revision } : {}),
            startLine: selection.startLine,
            endLine: selection.endLine,
            text: selection.text,
        };
        if (insertReference(buildReferenceInsert(ref), inputActions.captureInsertion()))
            setSelection(null);
    }, [selection, insertReference, inputActions, sessionId]);
    /** Whole-node reference into the composer (node context menu). The node's
        current content is snapshotted first for the same version stability. */
    const insertRefFromNode = useCallback(async (nodeId) => {
        if (!insertReference || !inputActions)
            return;
        const node = nodesRef.current.find(n => n.id === nodeId);
        if (!node)
            return;
        const data = node.data;
        const lines = (data.content ?? '').split('\n');
        let revision;
        try {
            revision = await saveNodeRevision(sessionId, nodeId, lines);
        }
        catch {
            // Snapshot failed: still insert the reference (revision stays absent).
        }
        const ref = {
            nodeId,
            label: headingOf(lines),
            ...(revision !== undefined && revision > 0 ? { revision } : {}),
        };
        insertReference(buildReferenceInsert(ref), inputActions.captureInsertion());
    }, [insertReference, inputActions, sessionId]);
    /** Open the node context menu at a screen point. */
    const onNodeContextMenu = useCallback((_e, node) => {
        setContextNodeId(node.id);
        setContextMenu({ x: _e.clientX, y: _e.clientY });
    }, []);
    /** Copy a node's text content to the system clipboard. */
    const copyNode = useCallback((nodeId) => {
        const node = nodesRef.current.find(n => n.id === nodeId);
        if (node === undefined)
            return;
        const data = node.data;
        const text = (data.content ?? '').trim();
        if (text.length === 0)
            return;
        navigator.clipboard?.writeText(text).catch(() => { });
    }, []);
    /** Create a new node from pasted text at the viewport center. */
    const pasteText = useCallback((text) => {
        const clean = text.trim();
        if (clean.length === 0)
            return;
        pushUndo();
        const pos = rf.current?.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 }) ?? { x: 80, y: 80 };
        const node = {
            id: `node-${Date.now()}`,
            type: 'text',
            position: pos,
            data: { label: '', content: clean, type: 'text' },
        };
        setNodes(nds => [...nds, node]);
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Paste clipboard text into a new node (may reject if the browser
        blocks `navigator.clipboard.readText` outside a user gesture). */
    const pasteFromClipboard = useCallback(() => {
        navigator.clipboard?.readText()
            .then(text => pasteText(text))
            .catch(() => { });
    }, [pasteText]);
    // Keep the window-key listener's handle pointed at these latest versions.
    clipboardActionsRef.current = { copy: copyNode, paste: () => void pasteFromClipboard() };
    // Delete / Backspace removes selected nodes and their edges; Ctrl/Cmd+C
    // copies the selected node's text; Ctrl/Cmd+V pastes clipboard text into
    // a new node. Copy/paste live at window level (see the Ctrl/Space key
    // listener) so they work regardless of canvas focus; this handler only
    // owns node deletion. Deleting a node cascades its touching edges too —
    // otherwise the next save would persist edges whose endpoints no longer
    // exist (zombie edges). Read-only conversation nodes and their mainline
    // edges are exempt: the transcript chain can only be removed by clearing
    // the whole session's board, never per-node or per-edge.
    const onKeyDown = useCallback((event) => {
        const active = document.activeElement;
        const editing = !!active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
        if (event.key !== 'Delete' && event.key !== 'Backspace')
            return;
        if (editing)
            return;
        event.preventDefault();
        const deleteNodeIds = new Set(nodesRef.current.filter(n => n.selected && !n.data.readonly).map(n => n.id));
        // Selected user edges are deletable; mainline (conv-edge-*) edges are
        // not. Deleting a node cascades its touching edges — a readonly node is
        // never deletable, so its chain edges can never be reached this way.
        const deleteEdgeIds = new Set(edgesRef.current.filter(e => !e.id.startsWith('conv-edge-')
            && (e.selected || deleteNodeIds.has(e.source) || deleteNodeIds.has(e.target))).map(e => e.id));
        if (deleteNodeIds.size === 0 && deleteEdgeIds.size === 0)
            return;
        pushUndo();
        setNodes(nds => nds.filter(n => !deleteNodeIds.has(n.id)));
        setEdges(eds => eds.filter(e => !deleteEdgeIds.has(e.id)));
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Clone a node into a new one: same content, new id, dropped
        readonly/source/mainline markers, offset to the right so the user
        never edits the blue mainline in place. With `outputOnly` the copy
        also drops the question header and reasoning flow — the output block
        form is the only way to remove process from a host-owned transcript. */
    const cloneNode = useCallback((nodeId, outputOnly = false) => {
        pushUndo();
        const node = nodesRef.current.find(n => n.id === nodeId);
        if (node === undefined)
            return;
        const uiData = node.data;
        if (outputOnly && uiData.streaming === true)
            return;
        const serverData = toServerNode({
            id: node.id,
            // ReactFlow node `type` is the registered renderer ('text'); the server
            // type lives on data.type (see scheduleSave's note).
            type: uiData.type === 'ai-response' ? 'ai-response' : 'text',
            position: { x: node.position.x, y: node.position.y },
            data: uiData,
        }).data;
        const { readonly: _readonly, source: _source, mainline: _mainline, ...editableData } = serverData;
        const id = `clone-${Date.now()}`;
        const data = outputOnly
            ? outputOnlyNodeData(editableData, uiData.content)
            : editableData;
        setNodes(nds => [...nds, {
                ...node,
                id,
                position: { x: node.position.x + 60, y: node.position.y + 40 },
                data,
            }]);
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Strip a node's question header and reasoning flow in place, leaving the
        answer body. Only editable cards accept it; read-only transcript cards
        are host-owned and must be cloned first. */
    const stripToOutput = useCallback((nodeId) => {
        const node = nodesRef.current.find(n => n.id === nodeId);
        if (node === undefined)
            return;
        const uiData = node.data;
        if (uiData.readonly === true || uiData.streaming === true)
            return;
        pushUndo();
        setNodes(nds => nds.map(n => (n.id === nodeId
            ? { ...n, data: outputOnlyNodeData(n.data, n.data.content) }
            : n)));
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Register a node's in-place editor for menus owned by the canvas root. */
    const registerEditor = useCallback((nodeId, edit) => {
        editorsRef.current.set(nodeId, edit);
        return () => {
            if (editorsRef.current.get(nodeId) === edit)
                editorsRef.current.delete(nodeId);
        };
    }, []);
    /** Open a note block's editor from outside the node. */
    const requestEdit = useCallback((nodeId) => {
        editorsRef.current.get(nodeId)?.();
    }, []);
    const onCommitNode = useCallback((nodeId, content) => {
        pushUndo();
        setNodes(nds => nds.map(n => {
            if (n.id !== nodeId)
                return n;
            // A hand-edited body no longer matches the host-authored part ranges;
            // drop `flow` and let the fallback render process rows above the body.
            const { flow: _flow, ...data } = n.data;
            return { ...n, data: { ...data, content } };
        }));
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Persist a node resize: fold the new width into the node data and save.
        Works for read-only nodes too — width is presentation, not content. */
    const onWidthChange = useCallback((nodeId, width) => {
        pushUndo();
        setNodes(nds => nds.map(n => (n.id === nodeId ? { ...n, data: { ...n.data, width } } : n)));
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Persist a node settings patch (background color / font size / thinking
        visibility). Presentation-only, so read-only nodes accept it too. */
    const onNodeSettingsChange = useCallback((nodeId, patch) => {
        pushUndo();
        setNodes(nds => nds.map(n => (n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n)));
        scheduleSave();
    }, [scheduleSave, pushUndo]);
    /** Select exactly one node (clicking its text selects the block). */
    const selectNode = useCallback((nodeId) => {
        setNodes(nds => nds.map(n => ({ ...n, selected: n.id === nodeId })));
    }, []);
    /** Select a node and center the viewport on it (canvas jump target). */
    const focusNode = useCallback((nodeId) => {
        selectNode(nodeId);
        const node = nodesRef.current.find(n => n.id === nodeId);
        if (node !== undefined) {
            const flow = rf.current;
            flow?.fitView({ nodes: [node], padding: 0.4, maxZoom: 1.2, duration: 300 });
        }
    }, [selectNode]);
    /** Live node ids on the board (for short-id resolution). */
    const nodeIds = useMemo(() => nodes.map(n => n.id), [nodes]);
    /** One-shot tag/jump highlight target: node + optional 1-based line range. */
    const [highlight, setHighlight] = useState(null);
    /** Clear the highlight shortly after it was set (transient pulse). */
    const clearHighlightLater = useCallback((target) => {
        window.setTimeout(() => {
            setHighlight(h => (h !== null && h.nodeId === target.nodeId ? null : h));
        }, 2600);
    }, []);
    /**
     * Open a scanned node tag: resolve the short id (done by the caller),
     * fetch the referenced revision snapshot, relocate the line range onto the
     * node's current lines (LCS diff, drift-tolerant), then focus + highlight.
     */
    const openTag = useCallback(async (tag, nodeId) => {
        // Capture the revision snapshot the tag cites (idempotent on the host).
        const node = nodesRef.current.find(n => n.id === nodeId);
        let startLine;
        let endLine;
        if (node !== undefined && tag.startLine !== undefined) {
            startLine = tag.startLine;
            endLine = tag.endLine ?? tag.startLine;
            if (tag.revision !== undefined && tag.revision > 0) {
                try {
                    const history = await listNodeRevisions(sessionId, nodeId);
                    const snapshot = history.versions.find(v => v.revision === tag.revision);
                    if (snapshot !== undefined) {
                        const current = node.data.content?.split('\n') ?? [];
                        const relocated = relocateLineRange(snapshot.lines, current, startLine, endLine);
                        if (relocated !== undefined) {
                            startLine = relocated.startLine;
                            endLine = relocated.endLine;
                        }
                        else {
                            // Content drifted beyond recovery: whole-node highlight.
                            startLine = undefined;
                            endLine = undefined;
                        }
                    }
                }
                catch {
                    /* revision lookup failed: fall through to authored lines */
                }
            }
        }
        selectNode(nodeId);
        const target = nodesRef.current.find(n => n.id === nodeId);
        if (target !== undefined) {
            rf.current?.fitView({ nodes: [target], padding: 0.4, maxZoom: 1.2, duration: 300 });
        }
        const hl = { nodeId, ...(startLine !== undefined ? { startLine, endLine: endLine ?? startLine } : {}) };
        setHighlight(hl);
        clearHighlightLater(hl);
    }, [sessionId, selectNode, clearHighlightLater]);
    /** Explicitly snapshot the node's current content as a new version. */
    const saveNodeVersion = useCallback((nodeId, lines) => {
        return saveNodeRevision(sessionId, nodeId, lines);
    }, [sessionId]);
    const closeContextMenu = useCallback(() => {
        setContextNodeId(null);
        setContextMenu(null);
    }, []);
    // ---- Ask source: lifted references + status subscription ----
    /** Keep the module ask source's lifted-reference feed in sync with the canvas selection. */
    useEffect(() => {
        const refs = [];
        if (selection) {
            const node = nodesRef.current.find(n => n.id === selection.nodeId);
            if (node) {
                refs.push({
                    nodeId: selection.nodeId,
                    ...(selection.startLine !== undefined ? { startLine: selection.startLine } : {}),
                    ...(selection.endLine !== undefined ? { endLine: selection.endLine } : {}),
                    ...(selection.text ? { text: selection.text } : {}),
                });
            }
        }
        setLiftedReferences(refs);
    }, [selection]);
    /** Reload the graph once an ask run settles (the host materialized a node). */
    const reloadGraph = useCallback(() => {
        return fetchGraph(sessionId)
            .then((graph) => {
            const loadedNodes = graph.nodes.map((n) => {
                const ui = toUiNode(n);
                return { id: ui.id, type: 'text', position: ui.position, data: ui.data };
            });
            const loadedEdges = graph.edges.map(e => ({
                id: e.id,
                source: e.source,
                target: e.target,
                ...(e.label !== undefined ? { label: e.label } : {}),
                ...(e.animated !== undefined ? { animated: e.animated } : {}),
                // Same legacy backfill as the initial load: edges saved before the
                // paragraph-handle era had no sourceHandle (ReactFlow anchored them
                // to the first source handle = handle-p-left-1). Mainline
                // transcript edges always anchor to the bottom of their source.
                sourceHandle: e.id.startsWith('conv-edge-')
                    ? 'handle-bottom-source'
                    : (typeof e.sourceHandle === 'string' && e.sourceHandle
                        ? e.sourceHandle
                        : 'handle-p-left-1'),
            }));
            setNodes(loadedNodes);
            setEdges(loadedEdges);
        })
            .catch((err) => setError(String(err)));
    }, [sessionId]);
    /** Latest ask-run snapshot for the status line. */
    const [askRun, setAskRun] = useState(askRunStore.getSnapshot());
    const reloadingRef = useRef(false);
    /** Local streaming-answer node for the current ask run (the host
        pre-creates one `ai-response` node per run and announces its id as
        the first SSE event; this state mirrors the announced id so the
        canvas streams into THE host node — no id flip at settle). */
    const [askNode, setAskNode] = useState(null);
    /** Pending re-spawn once the host announces the node id (the run starts
        before the first SSE frame arrives; the id frame may lag). */
    const [askSpawn, setAskSpawn] = useState(null);
    useEffect(() => {
        return askRunStore.subscribe(() => {
            const snap = askRunStore.getSnapshot();
            setAskRun(snap);
            // The host announces the pre-created node id as the first event;
            // surface it for the spawn effect. A run that fails before any node
            // announcement (e.g. missing LLM) also triggers a spawn — with the
            // local fallback shell below rendering the error.
            if (snap.nodeId !== null || snap.error !== null) {
                setAskSpawn({ runId: snap.runId });
            }
            // Once a run settles successfully, the host filled the node — pull
            // the fresh graph once (same node id, so no jump; error runs leave
            // the streamed node in place showing the failure).
            if (!snap.running && snap.error === null && snap.runId > 0 && !reloadingRef.current) {
                reloadingRef.current = true;
                void reloadGraph().finally(() => { reloadingRef.current = false; });
            }
        });
    }, [reloadGraph]);
    /** Spawn the streaming node when a new run starts and the host announces
        its id (the first SSE frame). The host pre-created this ai-response
        node — we stream into it directly, so settle keeps the same block:
        no id swap, no jump. The announced node id always arrives, so this
        replaces the old provisional ask-node-* spawn path entirely. */
    const spawnedRunId = useRef(0);
    useEffect(() => {
        if (!askSpawn || askSpawn.runId === 0 || spawnedRunId.current === askSpawn.runId)
            return;
        const snap = askRunStore.getSnapshot();
        if (snap.runId !== askSpawn.runId)
            return;
        // The host pre-creates the node and announces its id FIRST; streams
        // into it directly, so settle keeps the same block: no id swap, no
        // jump. A run that ends in error before any node announcement spawns
        // a local fallback shell (`ask-node-*`, filtered from saves) that
        // renders the error text.
        spawnedRunId.current = askSpawn.runId;
        const nodeId = snap.nodeId ?? `ask-node-${askSpawn.runId}`;
        // References snapshot captured at submit time (composer chips decoded
        // in runAsk); the first cited node anchors the answer node's position
        // and the reference edge, exactly like the host's pre-create step.
        const liftRefs = snap.references.length > 0 ? snap.references : liftReferences();
        const cited = liftRefs[0];
        const citedNode = cited ? nodesRef.current.find(n => n.id === cited.nodeId) : undefined;
        // The host already placed the node at its final position; the client
        // just adopts it — mirror the placement rule (docked right of the cited
        // node, same row) for the preview edge.
        const pos = citedNode
            ? { x: citedNode.position.x + 420, y: citedNode.position.y }
            : { x: 80, y: 80 };
        setNodes(nds => [...nds.filter(n => !n.id.startsWith('ask-node-')), {
                id: nodeId,
                type: 'text',
                position: pos,
                data: {
                    label: '',
                    content: '',
                    // AI type from the start: this node renders the thinking
                    // disclosure + streaming body exactly like the settled
                    // ai-response node.
                    type: 'ai-response',
                    ai: { question: askRunStore.getSnapshot().question ?? '', steps: [] },
                    askRunId: askSpawn.runId,
                    streaming: true,
                    steps: askRunStore.getSnapshot().steps,
                },
            }]);
        // Reference edge: the host persisted `edgeId` (cited node → this node)
        // BEFORE this first event; adopt the same id and endpoints so the
        // client's saves carry the edge back (target contains it) instead of
        // diffing the host's edge away mid-run. When the ask has no reference
        // (edgeId absent) the host drew no edge either — keep the canvas in
        // sync by drawing none.
        const edgeId = snap.edgeId ?? null;
        if (edgeId !== null && citedNode) {
            // The host anchored the reference edge at the cited granularity
            // (whole-node → bottom handle, line-level → that line's handle on the
            // side facing the answer node). The edge's own snapshot carries the
            // id and endpoints only; reconstruct the source handle here the same
            // way the host did (mirror the placement rule), so the adopted edge
            // renders from the right anchor until the reload swaps in the full
            // document.
            const isTargetOnLeft = pos.x < citedNode.position.x;
            const sourceHandle = cited?.startLine !== undefined
                ? (isTargetOnLeft ? `handle-p-left-${cited.startLine}` : `handle-p-right-${cited.startLine}`)
                : 'handle-bottom-source';
            setEdges(eds => [...eds.filter(e => e.id !== edgeId), {
                    id: edgeId,
                    source: citedNode.id,
                    target: nodeId,
                    animated: true,
                    ...(sourceHandle === undefined ? {} : { sourceHandle }),
                }]);
        }
        setAskNode({ runId: askSpawn.runId, nodeId });
    }, [askSpawn]);
    /** Stream the run's accumulated text into the ask node (the host's
        pre-created node during the run; the local fallback shell after an
        early error). Not persisted from here — the host fills the node by
        updateNode at settle, and reloadGraph swaps the document in. */
    useEffect(() => {
        if (!askNode || askNode.runId !== askRun.runId)
            return;
        if (!askRun.running && askRun.error === null)
            return; // settled success: host node coming
        setNodes(nds => nds.map(n => (n.id === askNode.nodeId ? {
            ...n,
            data: {
                ...n.data,
                content: askRun.error !== null
                    ? t('ask.error', { error: askRun.error })
                    : askRun.text,
                // Live steps drive the native disclosure while the run streams;
                // after settle reloadGraph swaps in the host node carrying the
                // folded ai.steps timeline.
                steps: askRun.steps,
                // Keep the collapse state honest while streaming (starts open).
                streaming: askRun.running,
            },
        } : n)));
    }, [askRun, askNode, setNodes, t]);
    const contextData = contextNodeId === null
        ? undefined
        : nodesRef.current.find(node => node.id === contextNodeId)?.data;
    /** Right-click menu entries: reference + clipboard actions plus the block's
        own action matrix — the same list the node's hover menu shows. */
    const contextItems = [];
    if (contextData !== undefined) {
        contextItems.push({ id: 'ref', label: t('ref.insertNode') });
        if (contextData.streaming !== true) {
            contextItems.push({ type: 'separator', id: 'context:actions' });
            for (const action of nodeActions(blockKind(contextData))) {
                contextItems.push({ id: action, label: nodeActionLabel(action, t) });
            }
        }
        contextItems.push({ type: 'separator', id: 'context:clipboard' });
        contextItems.push({ id: 'copy', label: t('node.actions.copy') });
        contextItems.push({ id: 'paste', label: t('node.actions.paste') });
    }
    const runContextAction = useCallback((action) => {
        const nodeId = contextNodeId;
        if (nodeId === null)
            return;
        closeContextMenu();
        if (action === 'ref')
            insertRefFromNode(nodeId);
        else if (action === 'copy')
            copyNode(nodeId);
        else if (action === 'paste')
            pasteFromClipboard();
        else if (action === 'edit')
            requestEdit(nodeId);
        else if (action === 'to-note')
            stripToOutput(nodeId);
        else if (action === 'clone')
            cloneNode(nodeId);
        else if (action === 'clone-note')
            cloneNode(nodeId, true);
    }, [contextNodeId, closeContextMenu, insertRefFromNode, copyNode, pasteFromClipboard, requestEdit, stripToOutput, cloneNode]);
    return (_jsx(MindGraphLocaleContext.Provider, { value: t, children: _jsx(MindGraphNodeContext.Provider, { value: {
                onSelect: setSelection,
                onCommitNode,
                onWidthChange,
                onNodeSettingsChange,
                selectNode,
                focusNode,
                nodeIds,
                openTag,
                highlight,
                saveNodeVersion,
                cloneNode,
                stripToOutput,
                registerEditor,
                requestEdit,
                dragKey,
                defaultWidth,
                textSelectId,
                setTextSelectId,
            }, children: _jsxs("div", { className: `mg-root ${scrollMode || panModifier || dragKey === 'space' ? 'mg-pan-mode' : ''}` +
                    ` ${dragKey === 'ctrl' ? 'mg-ctrl-mode' : ''}` +
                    ` ${dragKey === 'space' || panModifier ? 'mg-space-mode' : ''}` +
                    ` ${panKey === 'alt' ? 'mg-alt-pan' : ''}` +
                    ` ${panKey === 'shift' ? 'mg-shift-pan' : ''}`, "data-conversation-composer-overlay": "", children: [error && _jsx("div", { className: "mg-error", children: t('root.loadError', { error }) }), _jsx("div", { className: "mg-canvas", children: _jsxs(ReactFlow, { nodes: nodes, edges: edges, nodeTypes: nodeTypes, edgeTypes: edgeTypes, onNodesChange: onNodesChange, onEdgesChange: onEdgesChange, onConnect: onConnect, onNodeDragStart: onNodeDragStart, onNodeDrag: onNodeDrag, onNodeDragStop: onNodeDragStop, onNodeContextMenu: onNodeContextMenu, onPaneClick: closeContextMenu, onKeyDown: onKeyDown, connectionMode: ConnectionMode.Loose, zoomOnScroll: !scrollMode && !panModifier, panOnScroll: scrollMode || panModifier, zoomOnDoubleClick: false, nodesDraggable: dragKey !== 'space', panActivationKeyCode: null, minZoom: 0.25, maxZoom: 3, onInit: (instance) => { rf.current = instance; }, fitView: true, children: [_jsx(Background, { variant: BackgroundVariant.Dots, gap: 24, size: 1.5 }), _jsx(Controls, {}), _jsxs("div", { className: `mg-minimap-wrap ${minimapPinned ? '' : 'mg-collapsed'}`, children: [_jsx(MiniMap, { pannable: true, zoomable: true, nodeColor: "#8b949e", maskColor: "rgba(0, 0, 0, 0.45)", nodeStrokeWidth: 3 }), _jsx("button", { type: "button", className: "mg-minimap-collapse", onClick: toggleMinimapPinned, title: t(minimapPinned ? 'toolbar.minimapUnpin' : 'toolbar.minimapPin'), "aria-label": t(minimapPinned ? 'toolbar.minimapUnpin' : 'toolbar.minimapPin'), "aria-pressed": minimapPinned, children: minimapPinned ? _jsx(MinimapPinIcon, { filled: true, size: 16 }) : _jsx(MinimapPinIcon, { size: 16 }) })] }), _jsx(Panel, { position: "top-left", className: "mg-toolbar-panel", children: _jsx(MindGraphToolbar, { t: t, onAdd: addNode, onClear: clearBoard, scrollMode: scrollMode, onToggleScrollMode: () => setScrollMode(s => !s), onArrange: arrangeBoard }) }), _jsx(Panel, { position: "top-right", className: "mg-header-help-panel", children: _jsxs("div", { className: "mg-help-buttons", children: [_jsx("button", { className: "mg-icon-btn", onClick: () => setShowHelp(true), title: t('toolbar.aiHelp'), children: "?" }), _jsx("button", { className: "mg-icon-btn", onClick: () => setShowSettings(true), title: t('toolbar.aiSettings'), children: "\u2699" })] }) })] }, flowKey) }), selection && (_jsx(RefInsertMenu, { t: t, selection: selection, onClose: () => setSelection(null), onInsert: insertRefFromSelection })), contextMenu !== null && contextData !== undefined && (_jsx(Menu, { open: true, anchor: null, anchorPoint: contextMenu, contextual: true, portal: true, autoFocus: true, items: contextItems, onSelect: runContextAction, onClose: closeContextMenu })), _jsx(MindGraphModals, { t: t, helpOpen: showHelp, onCloseHelp: () => setShowHelp(false), settingsOpen: showSettings, onCloseSettings: () => setShowSettings(false), defaultWidth: defaultWidth, onChangeDefaultWidth: setDefaultWidthPersisted, askPrompt: askPrompt, onChangeAskPrompt: setAskPromptPersisted })] }) }) }));
}
//# sourceMappingURL=MindGraphRoot.js.map