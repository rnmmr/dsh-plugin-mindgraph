/**
 * Tests for the client-side custom ask prompt persistence: read/write go
 * through pure functions over an injected storage-like, so node tests need
 * no DOM.
 */
import { describe, expect, it } from 'vitest'
import {
  ASK_PROMPT_KEY,
  ASK_PROMPT_MAX_LENGTH,
  readAskPrompt,
  writeAskPrompt,
  type StorageLike,
} from '../src/client/ask-prompt.ts'

function memStorage(initial: Record<string, string> = {}): StorageLike & { store: Record<string, string> } {
  const store = { ...initial }
  return {
    store,
    getItem: (key: string): string | null => (key in store ? store[key] ?? null : null),
    setItem: (key: string, value: string): void => { store[key] = value },
  }
}

describe('readAskPrompt', () => {
  it('returns the persisted prompt trimmed', () => {
    const storage = memStorage({ [ASK_PROMPT_KEY]: '  用中文回答  ' })
    expect(readAskPrompt(storage)).toBe('用中文回答')
  })

  it('returns empty when nothing is stored', () => {
    expect(readAskPrompt(memStorage())).toBe('')
  })

  it('caps over-long prompts', () => {
    const long = 'x'.repeat(ASK_PROMPT_MAX_LENGTH + 100)
    const storage = memStorage({ [ASK_PROMPT_KEY]: long })
    expect(readAskPrompt(storage)).toHaveLength(ASK_PROMPT_MAX_LENGTH)
  })

  it('degrades to empty when storage throws', () => {
    const storage: StorageLike = {
      getItem: () => { throw new Error('storage blocked') },
      setItem: () => { throw new Error('storage blocked') },
    }
    expect(readAskPrompt(storage)).toBe('')
  })
})

describe('writeAskPrompt', () => {
  it('persists the prompt', () => {
    const storage = memStorage()
    writeAskPrompt(storage, '总是引用节点')
    expect(storage.store[ASK_PROMPT_KEY]).toBe('总是引用节点')
  })

  it('is inert when storage throws', () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => { throw new Error('storage blocked') },
    }
    expect(() => writeAskPrompt(storage, 'x')).not.toThrow()
  })
})
