/**
 * Layout tests for the auto-arrange algorithm: mainline ordering, no
 * overlap (bounding boxes pairwise disjoint), left/right branch sides,
 * cycle tolerance, orphan column placement and determinism.
 */
import { describe, expect, it } from 'vitest'
import type { Node } from 'reactflow'
import {
  boundsOf,
  chainSeqOf,
  composeLayout,
  estimateSize,
  isMainline,
  overlaps,
} from '../src/client/layout.ts'

function node(id: string, x: number, y: number, extra: Partial<Node['data']> = {}, w = 450, h = 120): Node {
  return {
    id,
    type: 'text',
    position: { x, y },
    width: w,
    height: h,
    data: {
      label: '',
      content: 'x'.repeat(10),
      type: 'text',
      ...extra,
    },
  }
}

function mainlineNode(id: string, seq: number, x = 0, y = 0): Node {
  return node(id, x, y, {
    mainline: true,
    source: { sessionId: 's', seq, role: 'user' },
  }, 450, 120)
}

function edge(id: string, source: string, target: string) {
  return { id, source, target }
}

function allNonOverlapping(ns: Node[]): boolean {
  const placed = ns.filter(n => n.position !== undefined)
  for (let i = 0; i < placed.length; i += 1) {
    for (let j = i + 1; j < placed.length; j += 1) {
      if (overlaps(boundsOf(placed[i]!), boundsOf(placed[j]!))) return false
    }
  }
  return true
}

describe('composeLayout', () => {
  it('keeps the mainline in seq order, vertically, at x=0', () => {
    const ns = [
      mainlineNode('conv-s-30', 30, 40, 200),
      mainlineNode('conv-s-10', 10, 900, -500),
      mainlineNode('conv-s-20', 20, -100, 0),
    ]
    const out = composeLayout(ns, [])
    const byId = new Map(out.map(n => [n.id, n]))
    const p10 = byId.get('conv-s-10')!.position
    const p20 = byId.get('conv-s-20')!.position
    const p30 = byId.get('conv-s-30')!.position
    for (const p of [p10, p20, p30]) expect(p.x).toBe(0)
    expect(p10.y).toBeLessThan(p20.y)
    expect(p20.y).toBeLessThan(p30.y)
    expect(allNonOverlapping(out)).toBe(true)
  })

  it('places branch nodes beside their anchor without overlap', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      node('note-a', 5, 0, {}, 300, 100),
      node('note-b', 6, 160, {}, 300, 100),
      node('note-c', 300, 1000, {}, 300, 100),
    ]
    const out = composeLayout(ns, [
      edge('e-a', 'note-a', 'conv-s-10'),
      edge('e-b', 'note-b', 'conv-s-10'),
      edge('e-c', 'conv-s-10', 'note-c'),
    ])
    const byId = new Map(out.map(n => [n.id, n]))
    const spine = byId.get('conv-s-10')!.position
    for (const id of ['note-a', 'note-b', 'note-c']) {
      const p = byId.get(id)!.position
      expect(p.x).not.toBe(spine.x)
      expect(Math.abs(p.x - spine.x)).toBeGreaterThan(0)
    }
    expect(allNonOverlapping(out)).toBe(true)
  })

  it('anchors each branch to its own spine node band', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      mainlineNode('conv-s-20', 20, 0, 600),
      node('note-a', 0, 0, {}, 300, 100),
      node('note-b', 0, 700, {}, 300, 100),
    ]
    const out = composeLayout(ns, [
      edge('e-a', 'note-a', 'conv-s-10'),
      edge('e-b', 'note-b', 'conv-s-20'),
    ])
    const byId = new Map(out.map(n => [n.id, n]))
    expect(allNonOverlapping(out)).toBe(true)
    const a = byId.get('note-a')!.position
    const b = byId.get('note-b')!.position
    // Different anchors: their bands never interleave — b's y sits well
    // past a's band.
    expect(b.y).toBeGreaterThan(a.y)
  })

  it('splits branches to left and right by original x and caps depth', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      // directly left of the spine → left side
      node('n-left', -1000, 0, {}, 300, 100),
      // directly right → right side
      node('n-right', 1000, 0, {}, 300, 100),
    ]
    const out = composeLayout(ns, [
      edge('e-l', 'n-left', 'conv-s-10'),
      edge('e-r', 'n-right', 'conv-s-10'),
    ])
    const byId = new Map(out.map(n => [n.id, n]))
    expect(byId.get('n-left')!.position.x).toBeLessThan(byId.get('conv-s-10')!.position.x)
    expect(byId.get('n-right')!.position.x).toBeGreaterThan(byId.get('conv-s-10')!.position.x)

    // Deep chains cap into the outer column (never beyond MAX_DEPTH_COL).
    const chain: Node[] = [mainlineNode('conv-s-10', 10)]
    const ids = ['c1', 'c2', 'c3', 'c4']
    const es = []
    let prev = 'conv-s-10'
    for (let i = 0; i < ids.length; i += 1) {
      chain.push(node(ids[i]!, 0, 0, {}, 300, 100))
      es.push(edge(`e${i}`, prev, ids[i]!))
      prev = ids[i]!
    }
    const deepOut = composeLayout(chain, es)
    const deepById = new Map(deepOut.map(n => [n.id, n]))
    const spineX = deepById.get('conv-s-10')!.position.x
    for (const id of ids) {
      const p = deepById.get(id)!.position
      // All right of the spine, in one capped column band.
      expect(p.x).toBeGreaterThan(spineX)
      expect(allNonOverlapping(deepOut)).toBe(true)
    }
  })

  it('tolerates cycles without hanging or trapping nodes', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      node('a', 0, 0, {}, 300, 100),
      node('b', 0, 0, {}, 300, 100),
      node('c', 0, 0, {}, 300, 100),
    ]
    const out = composeLayout(ns, [
      edge('e1', 'conv-s-10', 'a'),
      edge('e2', 'a', 'b'),
      edge('e3', 'b', 'c'),
      edge('e4', 'c', 'a'), // cycle
      edge('e5', 'b', 'conv-s-10'), // back link
    ])
    expect(out).toHaveLength(4)
    expect(allNonOverlapping(out)).toBe(true)
  })

  it('stacks unreachable nodes in a right column, in original y order', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      node('orphan-1', 0, 500, {}, 300, 100),
      node('orphan-2', 0, 100, {}, 300, 100),
    ]
    const out = composeLayout(ns, [])
    const byId = new Map(out.map(n => [n.id, n]))
    const spine = byId.get('conv-s-10')!.position
    const o1 = byId.get('orphan-1')!.position
    const o2 = byId.get('orphan-2')!.position
    // A chain with no edges still lays the mainline; orphans sit right of
    // the spine and keep their original y order (o2 was above o1).
    expect(o1.x).toBeGreaterThan(spine.x)
    expect(o1.x).toBe(o2.x)
    expect(o2.y).toBeLessThan(o1.y)
    expect(allNonOverlapping(out)).toBe(true)
  })

  it('is deterministic: same input, same output', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      mainlineNode('conv-s-20', 20, 0, 600),
      node('note-a', 1, 1, {}, 300, 100),
      node('note-b', 2, 2, {}, 300, 100),
    ]
    const es = [edge('e-a', 'note-a', 'conv-s-10'), edge('e-b', 'note-b', 'conv-s-20')]
    const one = composeLayout(ns, es)
    const two = composeLayout(ns, es)
    expect(one.map(n => [n.id, n.position.x, n.position.y]))
      .toEqual(two.map(n => [n.id, n.position.x, n.position.y]))
  })

  it('keeps nodes unchanged when the board has no mainline (plain notes)', () => {
    const single = [node('solo', 30, 40, {}, 300, 100)]
    const out = composeLayout(single, [])
    expect(out[0]!.position).toEqual({ x: 30, y: 40 })
    const notes = [
      node('a', 10, 10, {}, 300, 100),
      node('b', 500, 10, {}, 300, 100),
      node('c', 20, 400, {}, 300, 100),
    ]
    const out2 = composeLayout(notes, [edge('e', 'a', 'b'), edge('e2', 'b', 'c')])
    expect(out2.map(n => n.position)).toEqual(notes.map(n => n.position))
  })
})

describe('layout edge cases', () => {
  it('returns the empty board untouched', () => {
    expect(composeLayout([], [])).toEqual([])
  })

  it('ignores edges with a missing endpoint and breaks orphan ties by x', () => {
    const ns = [
      mainlineNode('conv-s-10', 10),
      node('orphan-b', 50, 100, {}, 300, 100),
      node('orphan-a', 10, 100, {}, 300, 100),
    ]
    const out = composeLayout(ns, [edge('dangling', 'conv-s-10', 'missing')])
    const byId = new Map(out.map(n => [n.id, n]))
    expect(byId.get('orphan-a')!.position.y).toBeLessThan(byId.get('orphan-b')!.position.y)
  })

  it('estimates size from data width, content, type, and missing height', () => {
    const bare = { id: 'n', type: 'text', position: { x: 0, y: 0 }, data: { label: '', lines: [] } } as never as Node
    expect(estimateSize(bare)).toEqual({ width: 450, height: 40 + 1 * 21 + 18 })
    expect(estimateSize(bare, 300).width).toBe(300)
    const fromData = { id: 'n', type: 'text', position: { x: 0, y: 0 }, data: { width: 320, content: '', type: 'ai-response' } } as never as Node
    expect(estimateSize(fromData)).toEqual({ width: 320, height: 84 + 21 + 18 })
  })

  it('reads the chain ordinal and mainline marker', () => {
    expect(chainSeqOf(mainlineNode('conv-s-10', 7))).toBe(7)
    expect(chainSeqOf(node('note', 0, 0))).toBe(Number.POSITIVE_INFINITY)
    expect(chainSeqOf({ id: 'n', position: { x: 0, y: 0 }, data: { source: { seq: 'x' } } } as never)).toBe(Number.POSITIVE_INFINITY)
    expect(isMainline(mainlineNode('conv-s-10', 1))).toBe(true)
    expect(isMainline(node('note', 0, 0))).toBe(false)
  })
})
