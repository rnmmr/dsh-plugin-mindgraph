/**
 * React context carrying canvas-level UI state into ReactFlow node
 * components (which render in a separate React tree).
 */
import { createContext, useContext } from 'react'
import type { MindNodeTag } from './node-tag.ts'

/** A text selection lifted from a node (screen-space for the floating panel). */
export interface NodeSelection {
  /** Text selected (trimmed). */
  text: string
  /** Node holding the text. */
  nodeId: string
  /** Screen-space anchor (center of selected range). */
  x: number
  y: number
  /** 1-based first/last source line the selection spans. */
  startLine: number
  endLine: number
  /** Drag direction of the selection: 'down' = anchor above focus (pill
      goes below the text), 'up' = focus above anchor (pill goes above). */
  direction: 'down' | 'up'
}

/** One presentation knob of a node's settings; `undefined` clears the field
      back to the node's default. */
export type NodeSettingsField = 'bgColor' | 'fontSize' | 'showThinking'

export interface MindGraphCanvas {
  /** Called when a node lifts a mouse selection; null clears it. */
  onSelect: (selection: NodeSelection | null) => void
  /** Persist an edit committed inside a node (double-click editing). */
  onCommitNode: (nodeId: string, content: string) => void
  /** Persist a resize: the node's user-adjusted width is written back to
      its data (so a reload keeps it) and saved to the host. */
  onWidthChange: (nodeId: string, width: number) => void
  /** Persist a node settings change: background color / font size /
      thinking-visibility are folded into the node data and saved. Read-only
      nodes accept presentation changes (they already accept width). */
  onNodeSettingsChange: (nodeId: string, patch: Partial<Record<NodeSettingsField, string | number | boolean | undefined>>) => void
  /** Select a node (click inside its text also selects the block). */
  selectNode: (nodeId: string) => void
  /** Select a node and center the viewport on it (canvas jump target). */
  focusNode: (nodeId: string) => void
  /** Live node ids on the board (short-id resolution for node tags). */
  nodeIds: readonly string[]
  /** Open a scanned node tag: resolve short id, fetch the revision snapshot
      if the range drifted, then focus + highlight the target. */
  openTag: (tag: MindNodeTag, nodeId: string) => Promise<void>
  /** Active tag/jump highlight (node + optional line range); nodes render a
      transient pulse on it. */
  highlight: { nodeId: string; startLine?: number; endLine?: number } | null
  /** Explicitly snapshot the node's current content as a new version. */
  saveNodeVersion: (nodeId: string, lines: string[]) => Promise<number>
  /** Clone a node into an editable copy. When `outputOnly` is true the copy
      drops the question header and reasoning flow (the new output block). */
  cloneNode: (nodeId: string, outputOnly?: boolean) => void
  /** Strip a node's question header and reasoning flow in place, leaving the
      answer body (rejected for read-only transcript cards). */
  stripToOutput: (nodeId: string) => void
  /** Register a node's in-place editor so a menu outside the node (the
      right-click menu) can open it. Returns the unregister callback. */
  registerEditor: (nodeId: string, edit: () => void) => () => void
  /** Open the in-place editor of a note block (no-op for other kinds). */
  requestEdit: (nodeId: string) => void
  /** Modifier held while dragging: 'ctrl' = move node instead of selecting
      text; 'space' = pan the canvas. 'none' otherwise. */
  dragKey: 'none' | 'ctrl' | 'space'
  /** Default width applied to newly created nodes (user setting). */
  defaultWidth: number
  /** Node currently lifting a text selection; other nodes freeze their
      text so the drag never spills outside the active node. */
  textSelectId: string | null
  setTextSelectId: (id: string | null) => void
}

export const MindGraphNodeContext = createContext<MindGraphCanvas | null>(null)

/** Read the canvas interaction face provided by MindGraphRoot. */
export function useMindGraphNode(): MindGraphCanvas {
  const canvas = useContext(MindGraphNodeContext)
  if (canvas === null) {
    throw new Error('MindGraphNodeContext missing; node rendered outside MindGraphRoot')
  }
  return canvas
}
