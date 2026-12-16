/**
 * MindGraph browser half: registers a "MindGraph" conversation view tab that
 * opens the canvas for the active session. Each session owns an independent
 * canvas document on the host (per-session storage record); opening the tab
 * loads it and every change persists back. The chat remains the default view;
 * the canvas is an alternative whole-surface view.
 *
 * The canvas is a ReactFlow surface: it loads the persisted graph from the
 * host on mount and persists on every change.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { ReferenceInsert, TokenSpan } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { MindGraphRoot } from './MindGraphRoot.tsx'
import { AskComposerOverlay } from './AskComposerOverlay.tsx'
import { registerMindGraphReferenceSource } from './refs.ts'
import { registerAskSource } from './ask-source.ts'
import { registerBoardCommand, registerBlankBoardPreferenceCleanup } from './board-command.ts'
import { en, NS, zh } from './locale.ts'

export type { MindGraphNode, MindGraphEdge } from './graph-api.ts'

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
   * Insert a reference chip into the bound session's composer. Routes
   * through the session-scope `slash/input-insert-reference` bail event so
   * the insertion obeys the conductor's phase/span guards. The canvas reads
   * the current insertion span via `inputActions.captureInsertion()`.
   * @param reference - structured reference payload (mindgraph codec chip).
   * @param span - captured composer selection span and draft revision.
   * @returns whether the composer applied the insertion.
   */
  insertReference: (reference: ReferenceInsert, span: TokenSpan) => boolean
}

/** Services required by the MindGraph browser plugin. */
export const inject = ['slots', 'locale', 'inputTriggers', 'sessions', 'workspaces', 'uiSession', 'uiWorkspace', 'uiConversation', 'commandUi']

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

  // Reference codec: composer chips carrying a mindgraph reference serialize
  // to the model text at submission (whole-node / line-range forms).
  registerMindGraphReferenceSource(ctx)

  // `/ask` composer claim: `/ask <question>` in any session routes to the
  // canvas AI loop.
  registerAskSource(ctx)

  // `/画板` client command: reuse/open a blank Session onto the board.
  registerBoardCommand(ctx, ctx.locale.bind(NS))
  // Blank boards left behind lose their board preference once they stop being
  // the main view, so New Session never reuses a board-stained blank.
  registerBlankBoardPreferenceCleanup(ctx)

  // Composer takeover: ride the host composer's trailing slot so the canvas
  // view's input card (the authentic DSH editor) routes Enter / send to the
  // canvas ask loop instead of the host agent. Renders a covering send
  // circle next to the host primary; chat views keep the host behavior
  // untouched below the slot's own gating.
  ctx.effect(() => ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'mindgraph-ask',
    order: 10,
    locale: NS,
  }, AskComposerOverlay)), 'dsh-mindgraph: composer overlay')

  if (enabled) {
    // Registration-time text (the view tab label) reads through the bound
    // translate as a thunk, so it follows the active locale without
    // re-registration.
    const t = ctx.locale.bind(NS)
    ctx.slots.inject('conversation.view', () => ctx.slots.register({
      name: 'conversation.view',
      id: 'mindgraph',
      // Sits after the host 对话/轨迹/版本 tabs: the canvas is an alternative
      // surface for any session, not the primary one.
      order: 200,
      locale: NS,
      label: () => t('view.mindgraph'),
      // Session-scope slot: the framework resolves the current session id and
      // hands it to the canvas as a plain prop (no store share needed).
      inject: (sessionId: SessionId): MindGraphViewInjected => ({
        sessionId,
        // Insert a reference chip through the session-scope input event so
        // the composer applies it with its own phase/span guards. The span
        // comes from inputActions.captureInsertion() at the call site.
        insertReference: (reference: ReferenceInsert, span: TokenSpan): boolean => {
          const sessions = ctx.get('sessions')
          const scope = sessions?.scope(sessionId)
          if (scope === undefined) return false
          return scope.bail(scope, 'slash/input-insert-reference', {
            reference,
            span,
          }) === true
        },
      }),
    }, MindGraphRoot))
  }
}
