// @vitest-environment jsdom

/** Tests for the canvas interaction context consumed by node components. */
import { Component, type ReactElement, type ReactNode } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MindGraphNodeContext, useMindGraphNode, type MindGraphCanvas } from '../src/client/node-context.tsx'

afterEach(cleanup)

/** Renders a caught render error as text instead of letting jsdom log it. */
class Catcher extends Component<{ children: ReactNode }, { message: string | null }> {
  override state: { message: string | null } = { message: null }

  static getDerivedStateFromError(error: Error): { message: string } {
    return { message: error.message }
  }

  override render(): ReactNode {
    return this.state.message === null ? this.props.children : <span>{this.state.message}</span>
  }
}

/** Probe that reads the canvas face and renders one stable field. */
function Probe(): ReactElement {
  const canvas = useMindGraphNode()
  return <span>{String(canvas.defaultWidth)}</span>
}

/** Minimal complete canvas face: every callback is inert except the stubbed value. */
function canvasFace(): MindGraphCanvas {
  return {
    onSelect: () => undefined,
    onCommitNode: () => undefined,
    onWidthChange: () => undefined,
    onNodeSettingsChange: () => undefined,
    selectNode: () => undefined,
    focusNode: () => undefined,
    nodeIds: [],
    openTag: () => Promise.resolve(),
    highlight: null,
    saveNodeVersion: () => Promise.resolve(0),
    cloneNode: () => undefined,
    stripToOutput: () => undefined,
    registerEditor: () => () => undefined,
    requestEdit: () => undefined,
    dragKey: 'none',
    defaultWidth: 360,
    textSelectId: null,
    setTextSelectId: () => undefined,
  }
}

describe('useMindGraphNode', () => {
  it('returns the provided canvas interaction face', () => {
    render(
      <MindGraphNodeContext.Provider value={canvasFace()}>
        <Probe />
      </MindGraphNodeContext.Provider>,
    )
    expect(screen.getByText('360')).toBeTruthy()
  })

  it('throws when rendered outside MindGraphRoot', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      render(<Catcher><Probe /></Catcher>)
      expect(screen.getByText(/MindGraphNodeContext missing/)).toBeTruthy()
    } finally {
      spy.mockRestore()
    }
  })
})
