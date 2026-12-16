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
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { WorkspaceId } from '@deepseek-ai/dsh-api-workspace-controller/client';
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
/** MindGraph conversation view tab id (registered in client/index.ts). */
export declare const MINDGRAPH_VIEW_ID = "mindgraph";
/** localStorage key of one Session's conversation store (ui-conversation). */
export declare const CONVERSATION_STORE_KEY = "dsh.conversation";
/** A Workspace row enough to pick the most recent target (Session metadata is read separately). */
export interface BoardWorkspaceRow {
    workspaceId: WorkspaceId;
    createdAt: string;
    sessionIds: readonly string[];
}
/** A Session row enough for detour selection (what the sessions list exposes). */
export interface BoardSessionRow {
    id: SessionId;
    blank: boolean;
}
/**
 * A Session to detour through before reopening a blank that is also the
 * current main one — any non-blank Session other than the current one.
 * @param byId - sessions list `byId` snapshot.
 * @param current - current main Session id.
 */
export declare function detourSession(byId: {
    [id: string]: BoardSessionRow | undefined;
}, current: SessionId): SessionId | undefined;
/** Workspace whose blank Session the board command opens. */
export declare function targetWorkspace(items: readonly BoardWorkspaceRow[], sessions: {
    [id: string]: {
        updatedAt: number;
    } | undefined;
}): WorkspaceId | undefined;
/**
 * Set a Session's persisted conversation view preference to the board,
 * preserving any draft and view request already stored under the key. The
 * conversation store hydrates this value when its binding materializes
 * (a fresh or untouched blank Session), so the board opens automatically.
 * @param sessionId - target Session.
 * @param view - conversation view tab id to prefer.
 */
export declare function setBoardViewPreference(sessionId: SessionId, view: string): void;
/**
 * Drop the persisted board view preference for one Session (leaving any draft
 * intact). The conversation store hydrates a missing `view` as chat, so the
 * Session falls back to the plain New-Session hero on its next open.
 * @param sessionId - Session whose board preference is cleared.
 */
export declare function clearBoardViewPreference(sessionId: SessionId): void;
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
export declare function registerBlankBoardPreferenceCleanup(ctx: ClientContext): void;
/** Register the `/画板` client command. */
export declare function registerBoardCommand(ctx: ClientContext, t: TranslateNS<'mindgraph'>): void;
//# sourceMappingURL=board-command.d.ts.map