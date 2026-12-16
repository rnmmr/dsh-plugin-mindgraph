// @vitest-environment jsdom

/** Tests for the locale seat shared by ReactFlow node components. */
import { Component, type ReactElement, type ReactNode } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '../src/client/index.ts'
import { MindGraphLocaleContext, useMindGraphLocale } from '../src/client/locale-context.ts'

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

/** Probe that renders the seat's output, or surfaces its missing-provider error. */
function Probe(): ReactElement {
  const t = useMindGraphLocale()
  return <span>{t('node.resize')}</span>
}

describe('useMindGraphLocale', () => {
  it('returns the provided seat', () => {
    const t: TranslateNS<'mindgraph'> = (key) => (key === 'node.resize' ? '拖动调整宽度' : key)
    render(
      <MindGraphLocaleContext.Provider value={t}>
        <Probe />
      </MindGraphLocaleContext.Provider>,
    )
    expect(screen.getByText('拖动调整宽度')).toBeTruthy()
  })

  it('throws when rendered outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      render(<Catcher><Probe /></Catcher>)
      expect(screen.getByText(/MindGraphLocaleContext missing/)).toBeTruthy()
    } finally {
      spy.mockRestore()
    }
  })
})
