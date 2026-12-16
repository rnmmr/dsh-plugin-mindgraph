/** Tests for the canvas-view activation flag read by the composer takeover. */
import { describe, expect, it } from 'vitest'
import { isCanvasViewActive, setCanvasViewActive } from '../src/client/canvas-active.ts'

describe('canvas activation flag', () => {
  it('starts inactive and follows setCanvasViewActive', () => {
    expect(isCanvasViewActive()).toBe(false)
    setCanvasViewActive(true)
    expect(isCanvasViewActive()).toBe(true)
    setCanvasViewActive(false)
    expect(isCanvasViewActive()).toBe(false)
  })
})
