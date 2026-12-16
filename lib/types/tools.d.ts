/**
 * MindGraph tools: the four graph-reading tools from mindgraph-ai, re-built
 * with DSH defineTool and bound to the calling agent's session
 * (PRD-mindgraph §5.2: the canvas is a projection of one session log).
 */
import type { Context } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session';
/**
 * Install the graph tools into `ctx.tools`, returning the disposer that
 * unregisters them. The canvas ask agent calls this on its scoped context so
 * the tools are visible only to canvas-backed agents — never globals.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 * @param readOnly - when true, only the four read tools are installed and
 *   `put_node` (answer materialization) is omitted — the ask loop owns
 *   materialization into its pre-created node.
 * @param sessionOverride - explicit canvas session the tools bind to,
 *   overriding the calling agent's own (ephemeral) session.
 */
export declare function installMindGraphTools(ctx: Context, readOnly?: boolean, sessionOverride?: SessionId): () => void;
/**
 * Install the materialization rule on the agent's system prompt assembly.
 * Returns the disposer that removes it, or `undefined` when the system-prompt
 * service is absent (the section simply never contributes).
 *
 * The `systemPrompt` service is deliberately NOT injected (matching the
 * `agentDefaultModel` pattern in api.ts): a deployment or test harness
 * without the service still mounts the plugin — the section simply never
 * contributes. Read through the reflection layer instead.
 */
export declare function installMindGraphMaterialize(ctx: Context): (() => void) | undefined;
//# sourceMappingURL=tools.d.ts.map