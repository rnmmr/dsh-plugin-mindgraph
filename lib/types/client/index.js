import { MindGraphRoot } from "./MindGraphRoot.js";
import { AskComposerOverlay } from "./AskComposerOverlay.js";
import { registerMindGraphReferenceSource } from "./refs.js";
import { registerAskSource } from "./ask-source.js";
import { registerBoardCommand, registerBlankBoardPreferenceCleanup } from "./board-command.js";
import { en, NS, zh } from "./locale.js";
/** Services required by the MindGraph browser plugin. */
export const inject = ['slots', 'locale', 'inputTriggers', 'sessions', 'workspaces', 'uiSession', 'uiWorkspace', 'uiConversation', 'commandUi'];
/**
 * Client plugin body: register the MindGraph conversation view tab. The
 * registration rides the slot service's effect wrapper, so plugin unload
 * removes the tab.
 * @param ctx - client root context.
 */
export function apply(ctx, config = {}) {
    const { enabled = true } = config;
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-mindgraph: dictionaries');
    // Reference codec: composer chips carrying a mindgraph reference serialize
    // to the model text at submission (whole-node / line-range forms).
    registerMindGraphReferenceSource(ctx);
    // `/ask` composer claim: `/ask <question>` in any session routes to the
    // canvas AI loop.
    registerAskSource(ctx);
    // `/画板` client command: reuse/open a blank Session onto the board.
    registerBoardCommand(ctx, ctx.locale.bind(NS));
    // Blank boards left behind lose their board preference once they stop being
    // the main view, so New Session never reuses a board-stained blank.
    registerBlankBoardPreferenceCleanup(ctx);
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
    }, AskComposerOverlay)), 'dsh-mindgraph: composer overlay');
    if (enabled) {
        // Registration-time text (the view tab label) reads through the bound
        // translate as a thunk, so it follows the active locale without
        // re-registration.
        const t = ctx.locale.bind(NS);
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
            inject: (sessionId) => ({
                sessionId,
                // Insert a reference chip through the session-scope input event so
                // the composer applies it with its own phase/span guards. The span
                // comes from inputActions.captureInsertion() at the call site.
                insertReference: (reference, span) => {
                    const sessions = ctx.get('sessions');
                    const scope = sessions?.scope(sessionId);
                    if (scope === undefined)
                        return false;
                    return scope.bail(scope, 'slash/input-insert-reference', {
                        reference,
                        span,
                    }) === true;
                },
            }),
        }, MindGraphRoot));
    }
}
//# sourceMappingURL=index.js.map