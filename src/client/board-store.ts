/**
 * Client board-kind store: which sessions are whiteboards.
 *
 * The authoritative set lives in the host KV registry (src/board.ts). The
 * browser half mirrors it as a snapshot store: the sidebar and conversation
 * center read the same store, and any board mutation (`markBoard` /
 * `unmarkBoard` / the split New Session button) calls `refreshBoardIds`.
 *
 * A session can also be SOFT-marked (the New Board flow opens a blank
 * session as a board before anything is committed): pending ids render as
 * boards everywhere (rows, view preference) but carry no KV row until the
 * first real canvas write commits them.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import { fetchBoardIds } from './graph-api.ts'

/** Snapshot state backed by the host registry. */
export interface BoardKindState {
  /** Session ids currently marked as boards (KV rows ∪ local soft marks). */
  readonly boardIds: readonly SessionId[]
  /** True while the list has not been fetched yet (initial render). */
  readonly pending: boolean
}

/** Observable board-kind store keeping the whiteboard session set. */
export type BoardKindStore = import('@deepseek-ai/dsh-client-store').SnapshotStore<BoardKindState> & {
  /** Store the host board list (replaces the KV-derived set). */
  readonly setHost: (ids: readonly SessionId[], pending: boolean) => void
  /** Soft-mark a session as a board without touching host storage. */
  readonly softMark: (sessionId: SessionId) => void
  /** Drop one session's soft mark (no-op once committed to host). */
  readonly softUnmark: (sessionId: SessionId) => void
  /** Whether the session only carries a local soft mark (not in host KV). */
  readonly isSoft: (sessionId: SessionId) => boolean
}

/**
 * Create the board-kind store. The initial snapshot is an empty set marked
 * pending — the UI falls back to chat rendering until the first refresh.
 * @returns the store.
 */
export function createBoardKindStore(): BoardKindStore {
  /** Host-persisted board ids (KV rows). */
  const host = new Set<SessionId>()
  /** Locally soft-marked sessions not yet committed to host storage. */
  const soft = new Set<SessionId>()
  /** True until the first host list fetch settles. */
  let pending = true
  const emit = (): void => {
    // soft ⊥ host is maintained by setHost/softMark, but dedupe defensively
    // so a snapshot never carries the same id twice.
    store.set({ boardIds: [...soft, ...[...host].filter((id) => !soft.has(id))], pending })
  }
  const store = createSnapshotStore<BoardKindState>({ boardIds: [], pending: true })
  const wrapped: BoardKindStore = Object.assign(Object.create(store), store, {
    setHost(ids: readonly SessionId[], loaded: boolean): void {
      host.clear()
      for (const id of ids) {
        host.add(id)
        // A host-confirmed row is committed: it stops being merely soft, so
        // isSoft() flips false once the KV write is observed.
        soft.delete(id)
      }
      pending = !loaded
      emit()
    },
    softMark(sessionId: SessionId): void {
      if (soft.has(sessionId) || host.has(sessionId)) return
      soft.add(sessionId)
      emit()
    },
    softUnmark(sessionId: SessionId): void {
      if (!soft.has(sessionId)) return
      soft.delete(sessionId)
      emit()
    },
    isSoft(sessionId: SessionId): boolean {
      return soft.has(sessionId)
    },
  })
  return wrapped
}

/**
 * Refresh the stored board list from the host. Soft marks ride along: they
 * are merged back in after the host list lands, and `isSoft` still says
 * which ids are not committed. Safe to call before the store exists (no-op).
 * @param store - the board store, or undefined.
 */
export async function refreshBoardIds(store: BoardKindStore | undefined): Promise<void> {
  if (store === undefined) return
  const ids = await fetchBoardIds()
  store.setHost(ids, true)
}

/** Whether one session is currently a board per the store's snapshot. */
export function isBoardInSnapshot(store: BoardKindStore, sessionId: SessionId): boolean {
  return store.getSnapshot().boardIds.includes(sessionId)
}