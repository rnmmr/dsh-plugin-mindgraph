/**
 * Client-side custom ask prompt: an optional block appended to the default
 * system prompt, persisted per browser under a localStorage key (same
 * pattern as the default node width). Reading/writing goes through pure
 * functions over an injected storage-like so node tests can cover it
 * without a DOM.
 */
export declare const ASK_PROMPT_KEY = "mg-ask-prompt";
/** Hard cap so the value stays a sane footer to the system prompt. */
export declare const ASK_PROMPT_MAX_LENGTH = 2000;
export interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}
/** Read the persisted custom prompt, trimmed and bounded. */
export declare function readAskPrompt(storage: StorageLike): string;
/** Persist the custom prompt (best-effort; storage failures are inert). */
export declare function writeAskPrompt(storage: StorageLike, value: string): void;
//# sourceMappingURL=ask-prompt.d.ts.map