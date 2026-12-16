/**
 * Auto-arrange layout for the MindGraph board.
 *
 * Pure, deterministic, dependency-free. The board has one structural
 * backbone — the blue conversation mainline (`mainline: true` transcript
 * nodes, ordered by their `source.seq`) — and everything else hangs off it
 * through edges. The arrangement keeps the mainline as a vertical spine and
 * grows side branches from each spine node; nodes unreachable from the
 * spine stack in a single column to the right.
 *
 * Geometry (why nothing can overlap):
 * - every branch belongs to one anchor spine node and one side;
 * - per anchor x is partitioned into disjoint bands: the spine box
 *   `[0, w]`, left-depth columns at `x < 0`, right-depth columns at
 *   `x > spine right edge` — different anchors can never collide in x;
 * - per anchor y is one contiguous band centered on the anchor; the spine
 *   visitor advances by the band bottom, so the next anchor's band starts
 *   past the previous one's bottom, and y-collision is impossible too.
 */
import type { Edge, Node } from 'reactflow'

/** Vertical gap between mainline nodes (below the taller of anchor/band). */
export const CHAIN_GAP = 56
/** Vertical gap between stacked branch cards inside one column. */
export const STACK_GAP = 42
/** Horizontal gap between the spine and depth columns (and outside columns). */
export const DEPTH_GAP = 56
/** Depth columns beyond this are capped into the outermost column. */
export const MAX_DEPTH_COL = 2

export type LayoutSide = 'left' | 'right'

/** The mainline transcript ordinal of a node (`source.seq`), Infinity when
    the node carries no source (never on the mainline). */
export function chainSeqOf(node: Node): number {
  const source = (node.data as { source?: { seq?: number } } | undefined)?.source
  return typeof source?.seq === 'number' ? source.seq : Number.POSITIVE_INFINITY
}

/** True when a node sits on the conversation mainline (blue chain). */
export function isMainline(node: Node): boolean {
  return (node.data as { mainline?: boolean } | undefined)?.mainline === true
}

/** Best-effort node size: measured reactflow dims win, else estimate from
    the stored content/width so a layout can run before measurement lands. */
export function estimateSize(node: Node, defaultWidth = 450): { width: number; height: number } {
  const data = node.data as { width?: number; content?: string; type?: string } | undefined
  const width = node.width ?? data?.width ?? defaultWidth
  const content = data?.content ?? ''
  const charsPerLine = Math.max(8, Math.floor((width - 24) / 8))
  const lineCount = Math.max(1, Math.ceil((content.length || 1) / charsPerLine))
  const header = data?.type === 'ai-response' ? 84 : 40
  return { width, height: node.height ?? header + lineCount * 21 + 18 }
}

interface BranchInfo {
  anchor: string
  depth: number
  side: LayoutSide
}

interface Cell {
  id: string
  w: number
  h: number
}

/**
 * Lay out every node into non-overlapping positions. Same input always
 * yields the same output (order sources: mainline seq, then branch BFS
 * visit order sorted by original y/x, then orphan y/x).
 *
 * @returns new Node objects (input nodes untouched) carrying fresh
 *          positions in the arranged order.
 */
export function composeLayout(nodes: Node[], edges: Edge[], defaultWidth = 450): Node[] {
  if (nodes.length === 0) return nodes
  const byId = new Map(nodes.map(n => [n.id, n]))
  const chain = nodes.filter(isMainline).sort((a, b) => chainSeqOf(a) - chainSeqOf(b))
  // No mainline: the board is plain user notes — moving them without a
  // structural spine would only surprise. Leave everything where it is.
  if (chain.length === 0) return nodes

  // Undirected adjacency (layout only needs connectivity).
  const adj = new Map<string, string[]>()
  for (const e of edges) {
    if (!byId.has(e.source) || !byId.has(e.target)) continue
    if (!adj.has(e.source)) adj.set(e.source, [])
    if (!adj.has(e.target)) adj.set(e.target, [])
    adj.get(e.source)?.push(e.target)
    adj.get(e.target)?.push(e.source)
  }

  // BFS from the spine: rank = distance to the nearest spine node, side of
  // a root child = where the user placed it relative to the spine, deeper
  // nodes inherit their parent's side. visted-first wins (deterministic by
  // queue order — cycles are safe, no node is trapped).
  const info = new Map<string, BranchInfo>()
  const queue: string[] = []
  for (const c of chain) {
    info.set(c.id, { anchor: c.id, depth: 0, side: 'left' })
    queue.push(c.id)
  }
  for (let head = 0; head < queue.length; head += 1) {
    const curId = queue[head]!
    const cur = byId.get(curId)!
    const curInfo = info.get(curId)!
    const neighbors = [...(adj.get(curId) ?? [])].sort((a, b) => {
      const A = byId.get(a)!.position
      const B = byId.get(b)!.position
      return A.y - B.y || A.x - B.x
    })
    for (const nextId of neighbors) {
      if (info.has(nextId)) continue
      const next = byId.get(nextId)!
      const side: LayoutSide = curInfo.depth === 0
        ? (next.position.x < cur.position.x ? 'left' : 'right')
        : curInfo.side
      info.set(nextId, { anchor: curInfo.anchor, depth: curInfo.depth + 1, side })
      queue.push(nextId)
    }
  }

  // Group branch cells per spine anchor, side and depth column.
  // anchor -> side -> depthCol -> cells (in BFS visit order).
  const bands = new Map<string, Map<LayoutSide, Map<number, Cell[]>>>()
  for (const [id, inf] of info) {
    if (inf.depth === 0) continue
    const col = Math.min(inf.depth, MAX_DEPTH_COL)
    let bySide = bands.get(inf.anchor)
    if (bySide === undefined) { bySide = new Map(); bands.set(inf.anchor, bySide) }
    let byCol = bySide.get(inf.side)
    if (byCol === undefined) { byCol = new Map(); bySide.set(inf.side, byCol) }
    let cells = byCol.get(col)
    if (cells === undefined) { cells = []; byCol.set(col, cells) }
    const n = byId.get(id)!
    const s = estimateSize(n, defaultWidth)
    cells.push({ id, w: s.width, h: s.height })
  }

  const bandHeight = (byCol: Map<number, Cell[]> | undefined): number => {
    if (byCol === undefined || byCol.size === 0) return 0
    let total = 0
    for (const cells of byCol.values()) {
      total += cells.reduce((sum, c) => sum + c.h, 0) + Math.max(0, cells.length - 1) * STACK_GAP
    }
    return total + Math.max(0, byCol.size - 1) * DEPTH_GAP
  }

  const placed = new Map<string, { x: number; y: number }>()
  let yCursor = 0
  let maxRightEdge = 0
  for (const c of chain) {
    const anchor = c.id
    const cs = estimateSize(c, defaultWidth)
    const bySide = bands.get(anchor)
    const bandH = Math.max(
      bandHeight(bySide?.get('left')),
      bandHeight(bySide?.get('right')),
    )
    const y = yCursor
    placed.set(anchor, { x: 0, y })
    const center = y + cs.height / 2
    maxRightEdge = Math.max(maxRightEdge, cs.width)
    for (const side of ['left', 'right'] as const) {
      const byCol = bySide?.get(side)
      if (byCol === undefined || byCol.size === 0) continue
      const h = bandHeight(byCol)
      let colTop = center - h / 2
      // Distance from the spine's own edge (right side starts past the
      // spine box, left side at x<0 — never over the spine itself).
      let edge = side === 'right' ? cs.width : 0
      for (const key of [...byCol.keys()].sort((a, b) => a - b)) {
        const cells = byCol.get(key)!
        const cw = Math.max(...cells.map(cell => cell.w))
        edge += DEPTH_GAP
        const colX = side === 'left' ? -(edge + cw) : edge
        let cellY = colTop
        for (const cell of cells) {
          placed.set(cell.id, { x: colX, y: cellY })
          cellY += cell.h + STACK_GAP
        }
        if (side === 'right') maxRightEdge = Math.max(maxRightEdge, colX + cw)
        colTop += cells.reduce((sum, cell) => sum + cell.h, 0)
              + Math.max(0, cells.length - 1) * STACK_GAP + DEPTH_GAP
      }
    }
    yCursor = Math.max(y + cs.height, center + bandH / 2) + CHAIN_GAP
  }

  // Unreachable nodes (no path to the spine) stack in one column right of
  // everything, keeping their vertical neighborhood and relative order.
  const orphans = nodes
    .filter(n => !info.has(n.id))
    .sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x)
  const firstOrphan = orphans[0]
  if (firstOrphan !== undefined) {
    const x = maxRightEdge + DEPTH_GAP
    const yTop = firstOrphan.position.y
    let y = yTop
    for (const o of orphans) {
      placed.set(o.id, { x, y })
      y += estimateSize(o, defaultWidth).height + STACK_GAP
    }
  }

  return nodes.map((n) => {
    const p = placed.get(n.id)!
    return { ...n, position: { x: p.x, y: p.y } }
  })
}

/** Bounding box of a placed node (for overlap assertions in tests). */
export function boundsOf(n: Node): { x: number; y: number; w: number; h: number } {
  const s = estimateSize(n)
  return { x: n.position.x, y: n.position.y, w: s.width, h: s.height }
}

/** True when two boxes overlap (strictly positive intersection). */
export function overlaps(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
}
