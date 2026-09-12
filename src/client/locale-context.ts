/**
 * React context carrying the bound translate seat into ReactFlow node
 * components, which render outside the slot props that MindGraphRoot receives.
 */
import { createContext, useContext } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'

/** Translate seat for MindGraph copy, provided by the MindGraphRoot surface. */
export const MindGraphLocaleContext = createContext<TranslateNS<'mindgraph'> | null>(null)

/**
 * Read the MindGraph translate seat.
 * @returns the bound translate function.
 * @throws when no MindGraphRoot provider is mounted.
 */
export function useMindGraphLocale(): TranslateNS<'mindgraph'> {
  const t = useContext(MindGraphLocaleContext)
  if (t === null) {
    throw new Error('MindGraphLocaleContext missing; MindGraphRoot must provide the locale seat')
  }
  return t
}
