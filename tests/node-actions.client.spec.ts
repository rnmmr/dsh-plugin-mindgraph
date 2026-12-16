/**
 * Tests for the per-block action matrix shared by the node's hover menu and
 * the canvas right-click menu.
 */
import { describe, expect, it } from 'vitest'
import { nodeActionLabel, nodeActions } from '../src/client/node-actions.ts'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '../src/client/index.ts'

/** Stand-in translator that returns the key, so labels are checkable. */
const t = ((key: string) => key) as TranslateNS<'mindgraph'>

describe('nodeActions', () => {
  it('lets a note edit in place and clone', () => {
    expect(nodeActions('note')).toEqual(['edit', 'clone'])
  })

  it('makes a conversation block convert to a note before editing', () => {
    expect(nodeActions('conversation')).toEqual(['to-note', 'clone', 'clone-note'])
  })

  it('gives an official transcript card clone-only actions', () => {
    expect(nodeActions('official')).toEqual(['clone', 'clone-note'])
  })
})

describe('nodeActionLabel', () => {
  it('maps every action to its localized key', () => {
    expect(nodeActionLabel('edit', t)).toBe('node.actions.edit')
    expect(nodeActionLabel('to-note', t)).toBe('node.actions.outputOnly')
    expect(nodeActionLabel('clone', t)).toBe('node.actions.clone')
    expect(nodeActionLabel('clone-note', t)).toBe('node.actions.cloneOutputOnly')
  })
})
