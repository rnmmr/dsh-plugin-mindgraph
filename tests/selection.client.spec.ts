/**
 * Tests for the text-selection guard that decides whether a Ctrl/Cmd+C on
 * the canvas copies the highlighted run (native browser copy) or falls back
 * to whole-node copy.
 */
import { describe, expect, it } from 'vitest'
import { hasLiveSelection, type SelectionLike } from '../src/client/selection.ts'

function sel(overrides: Partial<SelectionLike> = {}): SelectionLike {
  return {
    isCollapsed: false,
    toString: () => 'selected text',
    ...overrides,
  }
}

describe('hasLiveSelection', () => {
  it('returns true for a non-empty highlighted run', () => {
    expect(hasLiveSelection(sel())).toBe(true)
  })

  it('returns false for a collapsed (caret) selection', () => {
    expect(hasLiveSelection(sel({ isCollapsed: true }))).toBe(false)
  })

  it('returns false for an empty selection', () => {
    expect(hasLiveSelection(sel({ toString: () => '' }))).toBe(false)
  })

  it('returns false when there is no selection', () => {
    expect(hasLiveSelection(null)).toBe(false)
    expect(hasLiveSelection(undefined)).toBe(false)
  })
})
