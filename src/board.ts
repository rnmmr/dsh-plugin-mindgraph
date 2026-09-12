/**
 * MindGraph board-kind registry: which sessions are whiteboards.
 *
 * A DSH session is either a chat (default) or a board. The kind is NOT part of
 * the session log (append-only, no subtraction) and not a DSH core field:
 * it lives in one KV unit table (`mindgraph_boards`, key = sessionId) owned
 * by this plugin, so it stays independently mutable (a session can be
 * created, marked, unmarked, deleted) without touching core sessions.
 *
 * The board kind is the ONLY thing stored here: board content lives in the
 * graph table (`mindgraph_graphs`, one document per session id), read and
 * written wholesale by the canvas routes.
 */
import type { Context } from '@deepseek-ai/cordis'
import type { KvUnit } from '@deepseek-ai/dsh-storage'
import type { SessionId } from '@deepseek-ai/dsh-session'

/** The storage unit holding the board-kind markers and graph documents. */
export const MINDGRAPH_BOARD_UNIT = 'mindgraph_boards'
/** Table key: one row per board session id (value is the board marker). */
export const MINDGRAPH_BOARD_TABLE = 'boards'

/** One whiteboard session identity. Marker values are opaque; presence is truth. */
export type BoardMarker = '1'

/** The board-kind registry face mounted under `ctx.mindgraphBoards`. */
export interface MindGraphBoardRegistry {
  /** Whether `sessionId` is marked as a whiteboard. */
  isBoard(sessionId: SessionId): Promise<boolean>
  /** Mark a session as a whiteboard (create the row + empty graph doc). */
  markBoard(sessionId: SessionId): Promise<void>
  /** Unmark a session (delete row + graph doc). */
  unmarkBoard(sessionId: SessionId): Promise<void>
  /** All session ids currently marked as boards. */
  listBoardIds(): Promise<readonly SessionId[]>
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Board-kind registry (which sessions are whiteboards). */
    mindgraphBoards: MindGraphBoardRegistry
  }
}

class MindgraphBoardRegistryImpl implements MindGraphBoardRegistry {
  /**
   * @param unit - lazily opened KV unit; opened on first use so an absent
   * `json` storage backend does not block plugin mount.
   */
  constructor(private readonly openUnit: () => Promise<KvUnit>) {}

  async isBoard(sessionId: SessionId): Promise<boolean> {
    const unit = await this.openUnit()
    const { tables } = await unit.loadAll()
    const row = tables[MINDGRAPH_BOARD_TABLE]?.[sessionId]
    return row !== undefined
  }

  async markBoard(sessionId: SessionId): Promise<void> {
    const unit = await this.openUnit()
    await unit.putRecord(MINDGRAPH_BOARD_TABLE, sessionId, { board: true })
  }

  async unmarkBoard(sessionId: SessionId): Promise<void> {
    const unit = await this.openUnit()
    await unit.deleteRecord(MINDGRAPH_BOARD_TABLE, sessionId)
  }

  async listBoardIds(): Promise<readonly SessionId[]> {
    const unit = await this.openUnit()
    const { tables } = await unit.loadAll()
    return (Object.keys(tables[MINDGRAPH_BOARD_TABLE] ?? {}) as SessionId[])
  }
}

/**
 * Provide `ctx.mindgraphBoards` backed by the `json` storage backend's kv facet.
 * The open is deferred: consumers call the async methods, not a constructor
 * open, so a profile without a json backend still mounts (methods fail loud
 * as open only when called).
 * @param ctx - host context; `storage` is resolved lazily so a profile
 * without it still mounts (an absent backend fails loud per call).
 */
export function applyMindgraphBoardRegistry(ctx: Context): void {
  const descriptor = {
    name: MINDGRAPH_BOARD_UNIT,
    version: 1,
    tables: [MINDGRAPH_BOARD_TABLE],
    hasGlobal: false,
  } as const
  // A KvUnit has exactly one live handle per descriptor: cache the first
  // open so repeated board API calls (list/mark/unmark/graph) reuse it
  // instead of tripping the backend's already-open guard.
  let unitPromise: Promise<KvUnit> | undefined
  const openUnit = async (): Promise<KvUnit> => {
    if (unitPromise !== undefined) return unitPromise
    unitPromise = (async (): Promise<KvUnit> => {
      // Non-strict read: the plugin does not inject `storage` (board sessions
      // stay optional when no storage profile is mounted), so the accessor is
      // resolved only when a board API is actually called. `ctx.storage`
      // itself would throw `cannot get property "storage" without inject` on
      // every access, including list.
      const storage = ctx.get('storage')
      if (storage === undefined) {
        throw new Error('mindgraph: storage service is not provided')
      }
      const backend = storage.backend.get('json')
      if (backend.kv === undefined) {
        throw new Error('mindgraph: json storage backend has no kv facet')
      }
      return backend.kv.open(descriptor)
    })()
    return unitPromise
  }
  ctx.provide('mindgraphBoards', new MindgraphBoardRegistryImpl(openUnit))
}