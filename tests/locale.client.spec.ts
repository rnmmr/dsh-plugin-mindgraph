/** Tests for the MindGraph locale namespace and bilingual key parity. */
import { describe, expect, it } from 'vitest'
import { en, NS, zh } from '../src/client/locale.ts'

/** Placeholder tokens a sentence interpolates. */
function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort()
}

describe('mindgraph locale', () => {
  it('registers under the mindgraph namespace', () => {
    expect(NS).toBe('mindgraph')
  })

  it('carries the same non-empty key set in Chinese and English with matching placeholders', () => {
    const zhKeys = Object.keys(zh).sort()
    const enKeys = Object.keys(en).sort()
    expect(enKeys).toEqual(zhKeys)
    for (const key of zhKeys) {
      const zhText = (zh as Record<string, string>)[key]
      const enText = (en as Record<string, string>)[key]
      expect(typeof zhText, key).toBe('string')
      expect(typeof enText, key).toBe('string')
      expect(placeholders(enText ?? ''), key).toEqual(placeholders(zhText ?? ''))
    }
  })
})
