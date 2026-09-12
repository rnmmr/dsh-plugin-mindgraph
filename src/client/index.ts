/**
 * MindGraph browser half: registers a "MindGraph" whole-surface view entry
 * into the conversation view list. The entry leads the tab bar and is
 * preferred for sessions whose kind is a board (see the board registry in
 * src/board.ts): a chat session shows no whiteboard tab at all; a board
 * session opens the whiteboard as its active view.
 *
 * The canvas is a ReactFlow surface: it loads the persisted graph from the
 * host on mount and persists on every change.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { createBoardKindStore, isBoardInSnapshot, refreshBoardIds } from './board-store.ts'
import { markBoard as markBoardRemote, unmarkBoard as unmarkBoardRemote } from './graph-api.ts'
import { MindGraphRoot } from './MindGraphRoot.tsx'
import { en, NS, zh } from './locale.ts'

export { MindGraphRoot } from './MindGraphRoot.tsx'
export type { MindGraphNode, MindGraphEdge } from './graph-api.ts'
export type { BoardKindState, BoardKindStore } from './board-store.ts'
export { markBoard as markBoardRemote, unmarkBoard as unmarkBoardRemote } from './graph-api.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** MindGraph canvas surface copy. */
    mindgraph: import('./locale.ts').MindGraphKey
  }
}

/** Business face the slot injects into the canvas: the bound session id. */
export interface MindGraphViewInjected {
  sessionId: SessionId
  /**
   * Commit a soft-marked session's board kind to host storage. The canvas
   * calls it once on its first real write, persisting the New Board session
   * (blank sessions render as boards before any write and leave no KV row
   * when abandoned).
   */
  commitBoard: (sessionId: SessionId) => Promise<void>
  /**
   * Retract a soft board mark (no-op once committed). The canvas calls it on
   * unmount before any write — leaving a blank New Board session without a
   * canvas write cancels its provisional kind, mirroring the blank New
   * Session lifecycle.
   */
  softUnmark: (sessionId: SessionId) => void
}

/**
 * Board-kind client actions other UI may drive (the sidebar's split New
 * Board button). Provided serverlessly through the cordis context so any
 * consumer can reach it without depending on this package (optional probes).
 *
 * Marking is two-phase: `softMark` renders the session as a board locally
 * (row glyph + conversation view preference) without touching host storage;
 * `commit` persists the kind to the host KV (called by the canvas on its
 * first real write) and refreshes the mirror. `softUnmark` retracts an
 * uncommitted mark — the New Board flow uses it when a blank session is
 * abandoned without any canvas write, mirroring the New Session blank
 * lifecycle.
 */
export interface MindGraphBoardActions {
  /** Mark a live session as a board and refresh the client mirror. */
  mark(sessionId: SessionId): Promise<void>
  /** Unmark a board session and refresh the client mirror. */
  unmark(sessionId: SessionId): Promise<void>
  /** Locally render a session as a board without host storage (no-op once committed). */
  softMark(sessionId: SessionId): void
  /** Retract a local soft mark; a host-committed board stays marked. */
  softUnmark(sessionId: SessionId): void
  /** Whether the session's board kind is only local (not yet in host KV). */
  isSoft(sessionId: SessionId): boolean
  /** Whether the session is a board (host registry or local soft mark). */
  isBoard(sessionId: SessionId): boolean
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Client-side board-kind actions, if this plugin is loaded. */
    mindgraphBoardActions?: MindGraphBoardActions
  }
}

/** Services required by the MindGraph browser plugin. */
export const inject = ['slots', 'locale']

/** Options accepted by the plugin: register the MindGraph conversation view. */
export interface Config {
  /** Register the conversation view tab (default true). */
  enabled?: boolean
}

/**
 * Client plugin body: register the MindGraph conversation view tab. The
 * registration rides the slot service's effect wrapper, so plugin unload
 * removes the tab.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext, config: Config = {}): void {
  const { enabled = true } = config

  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-mindgraph: dictionaries')

  // Board-kind mirror (which sessions are boards) consulted by this View's
  // `preferred` predicate, the sidebar row icons, and refreshed after every
  // board mutation by the sidebar split button.
  const boardStore = createBoardKindStore()
  void refreshBoardIds(boardStore)

  // Shared board-kind mirror: the sidebar rows and conversation center read
  // the board set through the global `useBoardIds` standard hook.
  ctx.slots.provideRoot({ hooks: { boardIds: boardStore as import('@deepseek-ai/dsh-client-ui-slots').HostObservable<import('./board-store.ts').BoardKindState> } })

  // Board mutations (mark/unmark) run through the host API and refresh the
  // client mirror so every consumer sees the new kind immediately. The
  // two-phase soft/commit pair lets the New Board flow render a blank
  // session as a board before anything is persisted.
  const boardActions: MindGraphBoardActions = {
    async mark(sessionId) {
      await markBoardRemote(sessionId)
      void refreshBoardIds(boardStore)
    },
    async unmark(sessionId) {
      await unmarkBoardRemote(sessionId)
      void refreshBoardIds(boardStore)
    },
    softMark(sessionId) {
      boardStore.softMark(sessionId)
    },
    softUnmark(sessionId) {
      boardStore.softUnmark(sessionId)
    },
    isSoft(sessionId) {
      return boardStore.isSoft(sessionId)
    },
    isBoard(sessionId) {
      return isBoardInSnapshot(boardStore, sessionId)
    },
  }
  ctx.provide('mindgraphBoardActions', boardActions)

  if (enabled) {
    // Registration-time text (the view tab label) reads through the bound
    // translate as a thunk, so it follows the active locale without
    // re-registration.
    const t = ctx.locale.bind(NS)
    ctx.slots.inject('conversation.view', () => ctx.slots.register({
      name: 'conversation.view',
      id: 'mindgraph',
      // First tab in the bar: the canvas is the primary surface of a board
      // session, so it leads the 对话/轨迹/版本 sequence.
      order: -10,
      locale: NS,
      label: () => t('view.mindgraph'),
      // Board sessions prefer the canvas; chat sessions keep it hidden (the
      // conversation shell filters tabs by this predicate per session).
      preferred: (sessionId: SessionId): boolean => {
        return boardStore.getSnapshot().boardIds.includes(sessionId)
      },
      // Session-scope slot: the framework resolves the current session id and
      // hands it to the canvas as a plain prop (no store share needed).
      inject: (sessionId: SessionId): MindGraphViewInjected => ({
        sessionId,
        // Commit the soft mark (first real canvas write) to host storage.
        commitBoard: async (id) => {
          await markBoardRemote(id)
          void refreshBoardIds(boardStore)
        },
        // Retract the soft mark when the canvas unmounts before any write.
        softUnmark: (id) => {
          boardStore.softUnmark(id)
        },
      }),
    }, MindGraphRoot))
  }
}
