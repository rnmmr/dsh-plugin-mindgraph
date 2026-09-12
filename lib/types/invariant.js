/**
 * Package-owned invariant companion for `@deepseek-ai/dsh-client-mindgraph`.
 * @module @deepseek-ai/dsh-client-mindgraph/invariant
 */
const PACKAGE_NAME = '@deepseek-ai/dsh-client-mindgraph';
/** Cordis companion plugin name. */
export const name = 'dsh-mindgraph-invariant';
/** Service required before the companion can reserve package ownership. */
export const inject = ['invariants'];
/**
 * No runtime invariant: the graph model, tools, and web API are validated by
 * their owning registries and the webServer route ledger.
 */
const install = () => { };
/**
 * Register this package's invariant companion.
 * @param ctx - Cordis context carrying the invariant service.
 * @returns the installed registration's disposer after setup succeeds.
 */
export const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
/* jscpd:ignore-end */
//# sourceMappingURL=invariant.js.map