import { MindGraphRoot } from "./MindGraphRoot.js";
import { en, NS, zh } from "./locale.js";
export { MindGraphRoot } from "./MindGraphRoot.js";
/** Services required by the MindGraph browser plugin. */
export const inject = ['slots', 'locale'];
/**
 * Client plugin body: register the MindGraph conversation view tab. The
 * registration rides the slot service's effect wrapper, so plugin unload
 * removes the tab.
 * @param ctx - client root context.
 */
export function apply(ctx, config = {}) {
    const { enabled = true } = config;
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-mindgraph: dictionaries');
    if (enabled) {
        // Registration-time text (the view tab label) reads through the bound
        // translate as a thunk, so it follows the active locale without
        // re-registration.
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
            name: 'conversation.view',
            id: 'mindgraph',
            order: 20,
            locale: NS,
            label: () => t('view.mindgraph'),
            // Session-scope slot: the framework resolves the current session id and
            // hands it to the canvas as a plain prop (no store share needed).
            inject: (sessionId) => ({ sessionId }),
        }, MindGraphRoot));
    }
}
//# sourceMappingURL=index.js.map