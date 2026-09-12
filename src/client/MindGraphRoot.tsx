/**
 * MindGraph root surface: hosts the ReactFlow canvas and its header chrome.
 * Loads the graph from the host on mount and persists on every change.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ConvViewProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { InjectFace, PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import ReactFlow, {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type ReactFlowInstance,
} from 'reactflow'
import './reactflow.css'
import './styles.css'
import { fetchGraph, saveGraph, toUiNode, toServerNode, type MindGraphEdge, type MindGraphNode } from './graph-api.ts'
import { MindGraphTextNode } from './MindGraphTextNode.tsx'
import { MindGraphHeader } from './MindGraphHeader.tsx'
import { MindGraphLocaleContext } from './locale-context.ts'
import type { MindGraphViewInjected } from './index.ts'

const nodeTypes = { text: MindGraphTextNode }

export function MindGraphRoot({
  t, sessionId, commitBoard, softUnmark,
}: ConvViewProps & PropsLocale<'mindgraph'> & InjectFace<MindGraphViewInjected>) {
  const [nodes, setNodes] = useState<Node[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [error, setError] = useState<string | null>(null)
  const rf = useRef<ReactFlowInstance | null>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const nodesRef = useRef(nodes)
  const edgesRef = useRef(edges)
  /** The board kind has been committed once (a blank session only commits on its first write). */
  const committedRef = useRef(false)

  nodesRef.current = nodes
  edgesRef.current = edges

  // Load from host once (per bound session).
  useEffect(() => {
    let alive = true
    // A re-bound session is a fresh document: its board kind commits again
    // on its own first write.
    committedRef.current = false
    fetchGraph(sessionId)
      .then((graph) => {
        if (!alive) return
        const loadedNodes: Node[] = graph.nodes.map((n: MindGraphNode) => {
          const ui = toUiNode(n)
          return {
            id: ui.id,
            type: ui.type === 'ai-response' ? 'text' : ui.type,
            position: ui.position,
            data: ui.data,
          }
        })
        const loadedEdges: Edge[] = graph.edges.map(e => ({
          id: e.id,
          source: e.source,
          target: e.target,
          ...(e.label !== undefined ? { label: e.label } : {}),
          ...(e.animated !== undefined ? { animated: e.animated } : {}),
        }))
        setNodes(loadedNodes)
        setEdges(loadedEdges)
      })
      .catch((err: unknown) => {
        if (!alive) return
        setError(String(err))
      })
    return () => {
      alive = false
      // Leaving before any write retracts the provisional board kind (a
      // soft-marked blank session is reclaimed by the next New Board,
      // exactly like an abandoned New Session blank). Committed boards are
      // unaffected — softUnmark only drops the local soft bit.
      if (!committedRef.current) softUnmark(sessionId)
    }
  }, [sessionId])

  // Persist debounced on every change.
  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const serverNodes = nodesRef.current.map(n =>
        toServerNode({
          id: n.id,
          type: n.type === 'ai-response' ? 'ai-response' : 'text',
          position: { x: n.position.x, y: n.position.y },
          data: n.data as MindGraphNode['data'],
        }),
      )
      saveGraph(sessionId, serverNodes, edgesRef.current.map((e): MindGraphEdge => ({
        id: e.id,
        source: e.source,
        target: e.target,
        ...(e.label !== undefined && typeof e.label === 'string' ? { label: e.label } : {}),
        ...(e.animated !== undefined ? { animated: e.animated } : {}),
      }))).then(() => {
        // First real write commits the New Board session's kind to host
        // storage (the soft mark made it render as a board; leaving before
        // any write keeps the blank session reusable and unmarked).
        if (!committedRef.current && (nodesRef.current.length > 0 || edgesRef.current.length > 0)) {
          committedRef.current = true
          void commitBoard(sessionId).catch((err: unknown) => {
            console.warn('[mindgraph] board commit failed', err)
          })
        }
      }).catch((err: unknown) => {
        console.error('[mindgraph] save failed', err)
      })
    }, 400)
  }, [sessionId, commitBoard])

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes(nds => applyNodeChanges(changes, nds))
    scheduleSave()
  }, [scheduleSave])

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges(eds => applyEdgeChanges(changes, eds))
    scheduleSave()
  }, [scheduleSave])

  const onConnect = useCallback((connection: Connection) => {
    setEdges(eds => addEdge({ ...connection, animated: true }, eds))
    scheduleSave()
  }, [scheduleSave])

  const addNode = useCallback(() => {
    const pos = rf.current?.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 }) ?? { x: 80, y: 80 }
    const node: Node = {
      id: `node-${Date.now()}`,
      type: 'text',
      position: pos,
      data: { label: '', content: t('root.nodePlaceholder'), type: 'text' },
    }
    setNodes(nds => [...nds, node])
    scheduleSave()
  }, [scheduleSave, t])

  return (
    <MindGraphLocaleContext.Provider value={t}>
      {/* Composer-overlay opt-in: ConversationRoot then sizes .viewArea as a
          fixed flex box (flex 1 1 0, overflow hidden) and floats the chat
          composer over this surface — the full-bleed contract TrajectoryView
          uses for its ledger. */}
      <div className="mg-root" data-conversation-composer-overlay="">
        <MindGraphHeader t={t} onAdd={addNode} />
        {error && <div className="mg-error">{t('root.loadError', { error })}</div>}
        <div className="mg-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={(instance) => { rf.current = instance }}
            fitView
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} />
            <Controls />
          </ReactFlow>
        </div>
      </div>
    </MindGraphLocaleContext.Provider>
  )
}
