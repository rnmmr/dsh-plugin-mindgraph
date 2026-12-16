/**
 * Node revision service: per-node content snapshots over storage.
 *
 * Revisions are lazy: a snapshot is written only when a node is referenced
 * (the reference tag carries the version) or when the user saves one from
 * the settings popover. Editing a node never bumps a revision on its own —
 * the graph document remains the sole source of current content; this unit
 * only keeps the history that references resolve against.
 *
 * Documents live in a dedicated storage KvUnit (`mindgraph_versions`), keyed
 * per session, so the graph diff (sameNode) never sees revision metadata.
 */
import type { Context } from '@deepseek-ai/cordis'
import type { KvUnit } from '@deepseek-ai/dsh-storage'
import type { SessionId } from '@deepseek-ai/dsh-session/types'

/** One immutable snapshot of a node's markdown lines. */
export interface NodeRevision {
  /** Monotonic per-node revision number; the latest is `current`. */
  revision: number
  /** Content at snapshot time (1 entry per line/paragraph). */
  lines: string[]
  /** Epoch millis when the snapshot was taken. */
  at: number
}

/** A node's full revision history (newest last). */
export interface NodeVersionHistory {
  /** Latest revision number, 0 when no snapshot exists yet. */
  current: number
  /** Snapshots in ascending revision order (never empty once current > 0). */
  versions: NodeRevision[]
}

/** Per-session projection over the version unit. */
export interface MindGraphVersionsProjection {
  /**
   * Lazy snapshot: when the node's current lines differ from the latest
   * snapshot, append a new revision and return it — otherwise the existing
   * current revision. A reference tag asks for the returned revision.
   */
  ensureRevision(nodeId: string, lines: string[]): Promise<number>
  /**
   * Explicit snapshot: same content-dedup as ensureRevision, exposed for the
   * manual "save version" action in the node settings popover.
   */
  saveRevision(nodeId: string, lines: string[]): Promise<number>
  /** Read one node's snapshot history (empty document when none exists). */
  history(nodeId: string): Promise<NodeVersionHistory>
  /** Resolve a specific revision's lines, or undefined when unknown. */
  linesOf(nodeId: string, revision: number): Promise<string[] | undefined>
  /** Drop a node's history (node delete / board clear). */
  clearNode(nodeId: string): Promise<void>
}

/** Host service surface: binds one session's node-revision projection. */
export interface MindGraphVersionsService {
  /**
   * Bind a projection for one session.
   * @param sessionId - session whose revision document the projection reads and writes.
   * @returns the revision projection bound to that session.
   */
  session(sessionId: SessionId): MindGraphVersionsProjection
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    mindgraphVersions: MindGraphVersionsService
  }
}

/** Defer an empty-history call so it never reads a pristine document as "loaded". */
const EMPTY: NodeVersionHistory = { current: 0, versions: [] }

/** One open KV unit per context, shared by every session projection. */
const versionsUnitByContext = new WeakMap<Context, Promise<KvUnit>>()

export function applyMindGraphVersionsService(ctx: Context): void {
  ctx.provide('mindgraphVersions', {
    session(sessionId: SessionId): MindGraphVersionsProjection {
      return createVersionsProjection(ctx, sessionId)
    },
  })
}

/** The per-session storage key for one node's history. */
const recordKey = (sessionId: SessionId, nodeId: string): string => `${sessionId}:${nodeId}`

/** The storage layout stores ONE record per session whose value is a nodeId →
      history map (single putRecord per session; load seeds from it). */

function createVersionsProjection(ctx: Context, sessionId: SessionId): MindGraphVersionsProjection {
  let cache: ReadonlyMap<string, NodeVersionHistory> | undefined

  const openUnit = async (): Promise<KvUnit> => {
    const cached = versionsUnitByContext.get(ctx)
    if (cached !== undefined) return cached
    const opening = (async (): Promise<KvUnit> => {
      const storage = ctx.get('storage')
      if (storage === undefined) {
        throw new Error('mindgraph-versions: storage service is not provided')
      }
      const backend = storage.backend.get('json')
      if (backend.kv === undefined) {
        throw new Error('mindgraph-versions: json storage backend has no kv facet')
      }
      return backend.kv.open({
        name: 'mindgraph_versions',
        version: 1,
        tables: ['revisions'],
        hasGlobal: false,
      })
    })()
    versionsUnitByContext.set(ctx, opening)
    return opening
  }

  /** In-memory history map, seeded from storage on first read. */
  const load = async (): Promise<ReadonlyMap<string, NodeVersionHistory>> => {
    if (cache !== undefined) return cache
    const unit = await openUnit()
    const { tables } = await unit.loadAll()
    const rows = tables.revisions as Record<string, unknown> | undefined
    const map = new Map<string, NodeVersionHistory>()
    if (rows !== null && typeof rows === 'object') {
      for (const [key, raw] of Object.entries(rows)) {
        if (typeof raw !== 'object' || raw === null) continue
        const value = raw as Partial<NodeVersionHistory>
        if (typeof value.current !== 'number' || !Array.isArray(value.versions)) continue
        const versions = value.versions.filter((v): v is NodeRevision =>
          typeof v === 'object' && v !== null
          && typeof v.revision === 'number'
          && Array.isArray(v.lines)
          && v.lines.every(line => typeof line === 'string')
          && typeof v.at === 'number')
        if (versions.length > 0) map.set(key, { current: value.current, versions })
      }
    }
    cache = map
    return map
  }

  const persist = async (map: ReadonlyMap<string, NodeVersionHistory>): Promise<void> => {
    const unit = await openUnit()
      // Each node's history is one record, keyed `sessionId:nodeId`, so a
      // loadAll round-trips every node of every session without nesting.
      for (const [key, history] of map) {
        await unit.putRecord('revisions', key, history)
      }
    }

  const historyOf = async (nodeId: string): Promise<NodeVersionHistory> => {
    const map = await load()
    return map.get(recordKey(sessionId, nodeId)) ?? EMPTY
  }

  /** Append a snapshot when the node's lines differ from the latest one. */
    const snapshot = async (nodeId: string, lines: string[]): Promise<number> => {
      const map = await load()
      const key = recordKey(sessionId, nodeId)
      const existing = map.get(key) ?? EMPTY
      const last = existing.versions.at(-1)
      // Content unchanged since the last snapshot: reuse it (idempotent).
      if (last !== undefined
        && last.lines.length === lines.length
        && last.lines.every((line, index) => line === lines[index])) {
        return last.revision
      }
      const revision = (last?.revision ?? 0) + 1
      const versions = [...existing.versions, { revision, lines: [...lines], at: Date.now() }]
      const next = new Map(map)
      next.set(key, { current: revision, versions })
      cache = next
      await persist(next)
    return revision
  }

  return {
      ensureRevision: (nodeId, lines) => snapshot(nodeId, lines),
      saveRevision: (nodeId, lines) => snapshot(nodeId, lines),
    history: async (nodeId) => {
      const history = await historyOf(nodeId)
      return {
        current: history.current,
        versions: history.versions.map(v => ({ revision: v.revision, lines: [...v.lines], at: v.at })),
      }
    },
    linesOf: async (nodeId, revision) => {
      const history = await historyOf(nodeId)
      const found = history.versions.find(v => v.revision === revision)
      return found === undefined ? undefined : [...found.lines]
    },
    clearNode: async (nodeId) => {
      const map = await load()
      const key = recordKey(sessionId, nodeId)
      if (!map.has(key)) return
      const next = new Map(map)
      next.delete(key)
      cache = next
      await persist(next)
    },
  }
}