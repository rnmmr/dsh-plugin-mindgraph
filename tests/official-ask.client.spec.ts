/**
 * Official-conversation continuation: which canvas asks belong to the
 * official transcript instead of the canvas ask loop.
 */
import { describe, expect, it } from 'vitest'
import { referencesLastOfficialAssistant } from '../src/client/official-ask.ts'

/** One transcript card on the board. */
function block(
  seq: number,
  role: 'user' | 'assistant',
  overrides: { readonly?: boolean; id?: string; source?: boolean } = {},
) {
  const data: {
    readonly?: true
    source?: { sessionId: string; seq: number; role: 'user' | 'assistant' }
  } = {}
  if (overrides.readonly === true) data.readonly = true
  if (overrides.source !== false) data.source = { sessionId: 'session', seq, role }
  return { id: overrides.id ?? `conv-session-${seq}`, data }
}

const board = [
  block(1, 'user', { readonly: true }),
  block(2, 'assistant', { readonly: true }),
  block(3, 'user', { readonly: true }),
  block(4, 'assistant', { readonly: true }),
  { id: 'clone-1', data: {} },
]

describe('referencesLastOfficialAssistant', () => {
  it('accepts one whole-block reference to the newest assistant card', () => {
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-4' }], board)).toBe(true)
  })

  it('rejects a line-range reference', () => {
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-4', startLine: 1, endLine: 2 }], board))
      .toBe(false)
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-4', startLine: 3 }], board)).toBe(false)
  })

  it('rejects an earlier assistant card, a user card, and a clone', () => {
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-2' }], board)).toBe(false)
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-3' }], board)).toBe(false)
    expect(referencesLastOfficialAssistant([{ nodeId: 'clone-1' }], board)).toBe(false)
  })

  it('rejects no reference, several references, and an unknown node', () => {
    expect(referencesLastOfficialAssistant([], board)).toBe(false)
    expect(referencesLastOfficialAssistant(
      [{ nodeId: 'conv-session-4' }, { nodeId: 'conv-session-2' }],
      board,
    )).toBe(false)
    expect(referencesLastOfficialAssistant([{ nodeId: 'missing' }], board)).toBe(false)
  })

  it('requires the read-only transcript markers', () => {
    const editable = [block(1, 'assistant'), block(2, 'assistant')]
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-2' }], editable)).toBe(false)
    const userCard = [block(1, 'assistant', { readonly: true }), block(2, 'user', { readonly: true })]
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-2' }], userCard)).toBe(false)
    const noSource = [block(2, 'assistant', { source: false })]
    expect(referencesLastOfficialAssistant([{ nodeId: 'conv-session-2' }], noSource)).toBe(false)
  })
})
