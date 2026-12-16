/**
 * `/画板` client command: open a fresh (or reused unused) Session straight
 * onto the MindGraph board.
 *
 * Behavior rides the official client-command surface (`commandUi`): picking
 * the row runs a pure client action — no approval, no model turn. It opens
 * the current or most recent Workspace's blank Session (same reuse semantics
 * as New Session, so an untouched blank is reused instead of stacked), and
 * before that Session's conversation binding materializes, writes its
 * `dsh.conversation.<sessionId>` view preference to `mindgraph`. The
 * conversation shell hydrates that preference on mount, so the board opens
 * without the user touching the view tabs.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { WorkspaceId } from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type { CommandContribution } from '@deepseek-ai/dsh-client-ui-commands/client'

/** MindGraph conversation view tab id (registered in client/index.ts). */
export const MINDGRAPH_VIEW_ID = 'mindgraph'

/** localStorage key of one Session's conversation store (ui-conversation). */
export const CONVERSATION_STORE_KEY = 'dsh.conversation'

/** A Workspace row enough to pick the most recent target (Session metadata is read separately). */
export interface BoardWorkspaceRow {
  workspaceId: WorkspaceId
  createdAt: string
  sessionIds: readonly string[]
}

/** A Session row enough for detour selection (what the sessions list exposes). */
export interface BoardSessionRow {
  id: SessionId
  blank: boolean
}

/**
 * A Session to detour through before reopening a blank that is also the
 * current main one — any non-blank Session other than the current one.
 * @param byId - sessions list `byId` snapshot.
 * @param current - current main Session id.
 */
export function detourSession(
  byId: { [id: string]: BoardSessionRow | undefined },
  current: SessionId,
): SessionId | undefined {
  const row = Object.values(byId).find(summary => summary !== undefined && summary.id !== current && !summary.blank)
  return row?.id
}

/** Workspace whose blank Session the board command opens. */
export function targetWorkspace(
  items: readonly BoardWorkspaceRow[],
  sessions: { [id: string]: { updatedAt: number } | undefined },
): WorkspaceId | undefined {
  // Most recently updated Workspace first — same tie-break as New Session.
  let selected: WorkspaceId | undefined
  let selectedTime = Number.NEGATIVE_INFINITY
  for (const workspace of items) {
    let latest = Number.NEGATIVE_INFINITY
    for (const sessionId of workspace.sessionIds) {
      const row = sessions[sessionId]
      if (row !== undefined) latest = Math.max(latest, row.updatedAt)
    }
    if (latest === Number.NEGATIVE_INFINITY) latest = Date.parse(workspace.createdAt)
    if (selected === undefined || latest > selectedTime) {
      selected = workspace.workspaceId
      selectedTime = latest
    }
  }
  return selected
}

/**
 * Set a Session's persisted conversation view preference to the board,
 * preserving any draft and view request already stored under the key. The
 * conversation store hydrates this value when its binding materializes
 * (a fresh or untouched blank Session), so the board opens automatically.
 * @param sessionId - target Session.
 * @param view - conversation view tab id to prefer.
 */
export function setBoardViewPreference(sessionId: SessionId, view: string): void {
  if (typeof localStorage === 'undefined') return
  const key = `${CONVERSATION_STORE_KEY}.${sessionId}`
  try {
    const raw = localStorage.getItem(key)
    const stored: unknown = raw === null ? null : JSON.parse(raw)
    const merged = (typeof stored === 'object' && stored !== null)
      ? { ...stored as Record<string, unknown>, view }
      : { draft: '', view }
    localStorage.setItem(key, JSON.stringify(merged))
  } catch {
    // Storage blocked: the command still opens the Session; the user can pick
    // the board tab from the header.
  }
}

/**
 * Drop the persisted board view preference for one Session (leaving any draft
 * intact). The conversation store hydrates a missing `view` as chat, so the
 * Session falls back to the plain New-Session hero on its next open.
 * @param sessionId - Session whose board preference is cleared.
 */
export function clearBoardViewPreference(sessionId: SessionId): void {
  if (typeof localStorage === 'undefined') return
  const key = `${CONVERSATION_STORE_KEY}.${sessionId}`
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return
    const stored: unknown = JSON.parse(raw)
    if (typeof stored !== 'object' || stored === null) return
    const record = stored as Record<string, unknown>
    if (record.view !== MINDGRAPH_VIEW_ID) return
    delete record.view
    localStorage.setItem(key, JSON.stringify(record))
  } catch {
    // Storage blocked: the preference simply stays, harmless if stale.
  }
}

/**
 * A blank Session that is no longer the main view has no board worth keeping:
 * its persisted board preference would otherwise make the next New Session
 * (which reuses that blank) land on the board instead of the welcome hero.
 * Prune the preference whenever the main Session switches away from a blank
 * board: the previous main leaves the `retainedBy.mainView` set, and any
 * board preference on a blank Session must then go. Non-blank Sessions —
 * boards with content — keep their preference.
 * @param ctx - client root context.
 */
export function registerBlankBoardPreferenceCleanup(ctx: ClientContext): void {
  ctx.inject(['sessions', 'uiSession'], (scope: ClientContext) => {
    const sessions = scope.get('sessions')
    const uiSession = scope.get('uiSession')
    if (sessions === undefined || uiSession === undefined) return
    const prune = (): void => {
      const list = sessions.list.getSnapshot()
      if (list.phase !== 'ready') return
      for (const summary of Object.values(list.byId)) {
        if (summary === undefined || !summary.blank) continue
        if ((summary.retainedBy.mainView ?? 0) > 0) continue
        clearBoardViewPreference(summary.id)
      }
    }
    // The main-view switch is published through uiSession's adapter current
    // binding source (retention changes are not guaranteed to re-notify the
    // plain list), so subscribe there; the plain-list subscription catches
    // rows that leave the ledger with a stale preference.
    const current = (uiSession as { adapter: { current: { subscribe(fn: () => void): () => void } } }).adapter.current
    ctx.effect(() => {
      const disposeCurrent = current.subscribe(() => { prune() })
      const disposeList = sessions.list.subscribe(() => { prune() })
      return () => { disposeCurrent(); disposeList() }
    }, 'dsh-mindgraph: blank board preference cleanup')
  })
}

/** Register the `/画板` client command. */
export function registerBoardCommand(ctx: ClientContext, t: TranslateNS<'mindgraph'>): void {
  // The command surface is contributed by ui-commands; ride the inject hook
  // so this runs only when the service is actually present (the same pattern
  // ui-permission-presets / ui-model-selection use for `commandUi`).
  ctx.inject(['commandUi'], (scope: ClientContext) => {
    const commandUi = scope.get('commandUi')
    const uiConversation = scope.get('uiConversation')
    if (commandUi === undefined) return
    // Register a no-op Conversation view target so `binding.activate('mindgraph')`
    // publishes the active-targets snapshot (with an unknown target the
    // activate call skips the publish and the blank-session phase never
    // flips). The actual board surface is the `conversation.view` slot; this
    // definition only makes the target addressable by the shell.
    const contribution: CommandContribution = {
      name: '画板',
      label: () => t('board.command'),
      description: () => t('board.commandDesc'),
      available: () => true,
      ui: {
        kind: 'action',
        run: (session) => {
          const workspaces = scope.get('workspaces')
          const sessions = scope.get('sessions')
          const uiWorkspace = scope.get('uiWorkspace')
          if (workspaces === undefined || sessions === undefined || uiWorkspace === undefined) return
          // The Workspace the command fires from (the current Session's), or
          // the most recently updated one — same tie-break as New Session.
          const snapshot = workspaces.list.getSnapshot()
          if (snapshot.phase !== 'ready') return
          const byId = sessions.list.getSnapshot().byId
          const current = snapshot.items.find(item => item.sessionIds.includes(session.sessionId))
          const target = current?.workspaceId ?? targetWorkspace(snapshot.items, byId)
          if (target === undefined) return
          const currentSummary = byId[session.sessionId]
          // When the reused blank Session is the current main one, its
          // conversation store is already materialized and hydrates
          // localStorage only once per store lifetime: a freshly written view
          // preference would never reach the shell. Detour through any other
          // Session to tear the store scope down, then reopen the blank.
          const reusesCurrent = current !== undefined && currentSummary !== undefined && currentSummary.blank
          if (reusesCurrent) {
            const detour = detourSession(byId, session.sessionId)
            if (detour !== undefined) {
              uiWorkspace.openSession(detour)
            }
          }
          let openedId: SessionId | undefined
          // `openWorkspace` reuses the Workspace's blank Session when one is
          // untouched (New Session semantics) and opens it; `beforeOpen` runs
          // before the Session binding materializes, so the persisted view
          // preference is already in place when the conversation shell
          // hydrates it — the board tab is then selected automatically.
          void uiWorkspace.openWorkspace(target, (sessionId: SessionId) => {
            openedId = sessionId
            setBoardViewPreference(sessionId, MINDGRAPH_VIEW_ID)
          }).then(() => {
            if (openedId === undefined) return
            const targetId = openedId
            // Activate the board target so the blank Session's conversation
            // phase flips to active (the registered definition's `isActive`
            // makes it count as visible activity); `store.view` restore then
            // renders the board instead of the hero. Retry briefly while the
            // conversation binding materializes.
            if (uiConversation !== undefined) {
              const activate = (attempt: number): void => {
                if (attempt > 10) return
                try {
                  uiConversation.binding(targetId).activate(MINDGRAPH_VIEW_ID)
                } catch {
                  setTimeout(() => { activate(attempt + 1) }, 100)
                }
              }
              activate(0)
            }
          }).catch((error: unknown) => {
            console.error('[mindgraph] board command failed:', error)
          })
        },
      },
    }
    scope.effect(() => commandUi.register(contribution), 'dsh-mindgraph: /画板 command')
    // Blank-board hero semantics ride the persisted view preference: the
    // /画板 command writes `view: mindgraph` so a freshly opened board lands
    // on the canvas immediately, and registerBlankBoardPreferenceCleanup
    // clears that preference once the blank session stops being the main
    // view — reopening a blank board then restores the welcome hero instead
    // of a stale canvas. The view stays always-active while addressable, the
    // same posture as DSH's own chat/trajectory targets.
    if (uiConversation !== undefined) {
      scope.effect(() => uiConversation.views.register({
        target: MINDGRAPH_VIEW_ID,
        isActive: () => true,
        create: () => ({ empty: null, replace: () => null, apply: () => null }),
      }), 'dsh-mindgraph: board view definition')
    }
  })
}
