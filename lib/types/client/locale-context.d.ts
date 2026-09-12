import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
/** Translate seat for MindGraph copy, provided by the MindGraphRoot surface. */
export declare const MindGraphLocaleContext: import("react").Context<TranslateNS<"mindgraph"> | null>;
/**
 * Read the MindGraph translate seat.
 * @returns the bound translate function.
 * @throws when no MindGraphRoot provider is mounted.
 */
export declare function useMindGraphLocale(): TranslateNS<'mindgraph'>;
//# sourceMappingURL=locale-context.d.ts.map