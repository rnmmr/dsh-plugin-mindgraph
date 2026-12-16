/**
 * Tests for the output-block helpers: question-quote detection and the
 * conversation → output conversion used by the node edit menu.
 */
import { describe, expect, it } from 'vitest'
import {
  blockKind,
  hasProcess,
  isConversationBlock,
  leadingQuestion,
  outputOnlyData,
  outputOnlyNodeData,
} from '../src/client/node-output.ts'
import type { MindNodeData } from '../src/types.ts'

function data(overrides: Partial<MindNodeData> = {}): MindNodeData {
  return { label: '答:标题', lines: ['answer'], type: 'text', ...overrides }
}

describe('leadingQuestion', () => {
  it('returns undefined for empty lines or a non-quote opening', () => {
    expect(leadingQuestion([])).toBeUndefined()
    expect(leadingQuestion(['plain body'])).toBeUndefined()
  })

  it('detects a multi-line quote and folds the blank separator into the range', () => {
    expect(leadingQuestion(['> first', '> second', '', 'answer'])).toEqual({
      end: 3,
      text: 'first\nsecond',
    })
  })

  it('stops at the first non-quote line', () => {
    expect(leadingQuestion(['> q', 'answer starts here'])).toEqual({ end: 1, text: 'q' })
  })

  it('accepts a quote marker without a space and several blank separators', () => {
    expect(leadingQuestion(['>q', '', '', 'answer'])).toEqual({ end: 3, text: 'q' })
  })
})

describe('hasProcess', () => {
  it('detects reasoning rows in a flow, legacy thinking, and ask steps', () => {
    expect(hasProcess(data({ flow: [{ kind: 'reasoning', text: 'hmm' }] }))).toBe(true)
    expect(hasProcess(data({ thinking: [{ label: 'hmm', status: 'info' }] }))).toBe(true)
    expect(hasProcess(data({ ai: { question: 'q', steps: [{ label: 's', status: 'info' }] } }))).toBe(true)
  })

  it('ignores text-only flows and empty timelines', () => {
    expect(hasProcess(data({ flow: [{ kind: 'text', from: 1, to: 1 }] }))).toBe(false)
    expect(hasProcess(data({ thinking: [] }))).toBe(false)
  })
})

describe('isConversationBlock', () => {
  it('is true for a question, an ask prompt, or a process timeline', () => {
    expect(isConversationBlock(data({ question: 'q' }))).toBe(true)
    expect(isConversationBlock(data({ ai: { question: 'q', steps: [] } }))).toBe(true)
    expect(isConversationBlock(data({ thinking: [{ label: 'hmm', status: 'info' }] }))).toBe(true)
  })

  it('is false for a plain output note', () => {
    expect(isConversationBlock(data())).toBe(false)
    // An empty prompt is not a question header.
    expect(isConversationBlock(data({ ai: { question: '', steps: [] } }))).toBe(false)
  })
})

describe('blockKind', () => {
  it('classifies a host-owned transcript card as official, whatever it carries', () => {
    expect(blockKind(data({ readonly: true }))).toBe('official')
    expect(blockKind(data({ readonly: true, question: 'q' }))).toBe('official')
    expect(blockKind(data({ readonly: true, flow: [{ kind: 'reasoning', text: 'hmm' }] }))).toBe('official')
  })

  it('classifies a canvas answer card as conversation', () => {
    expect(blockKind(data({ question: 'q' }))).toBe('conversation')
    expect(blockKind(data({ type: 'ai-response', ai: { question: 'q', steps: [] } }))).toBe('conversation')
    expect(blockKind(data({ flow: [{ kind: 'tool', name: 'read', label: '', status: 'done' }] }))).toBe('conversation')
  })

  it('classifies plain text as a note', () => {
    expect(blockKind(data())).toBe('note')
    expect(blockKind(data({ lines: ['# heading', 'body'] }))).toBe('note')
  })

  it('drops to a note once the conversation scaffolding is stripped', () => {
    const stripped = outputOnlyData(data({
      question: 'q',
      lines: ['> q', '', 'answer'],
      flow: [{ kind: 'reasoning', text: 'hmm' }, { kind: 'text', from: 3, to: 3 }],
    }))
    expect(blockKind(stripped)).toBe('note')
  })
})

describe('outputOnlyData', () => {
  it('strips the question quote and every conversation field, keeping presentation', () => {
    const output = outputOnlyData(data({
      question: 'q',
      lines: ['> q', '', 'answer'],
      type: 'text',
      thinking: [{ label: 'hmm', status: 'info' }],
      flow: [{ kind: 'reasoning', text: 'hmm' }, { kind: 'text', from: 3, to: 3 }],
      readonly: true,
      mainline: true,
      width: 420,
      bgColor: '#222222',
      fontSize: 14,
    }))
    expect(output).toEqual({
      label: '答:标题',
      lines: ['answer'],
      type: 'ai-response',
      width: 420,
      bgColor: '#222222',
      fontSize: 14,
    })
  })

  it('keeps ask-loop lines as-is and drops the ai report', () => {
    const output = outputOnlyData(data({
      lines: ['answer'],
      type: 'ai-response',
      ai: { question: 'q', steps: [{ label: 'hmm', status: 'info' }] },
      question: 'q',
      flow: [{ kind: 'reasoning', text: 'hmm' }, { kind: 'text', from: 1, to: 1 }],
    }))
    expect(output).toEqual({ label: '答:标题', lines: ['answer'], type: 'ai-response' })
  })

  it('keeps a blank body when the block was only a question quote', () => {
    const output = outputOnlyData(data({ question: 'q', lines: ['> q', ''] }))
    expect(output.lines).toEqual([''])
  })

  it('leaves lines untouched when there is no leading quote', () => {
    const output = outputOnlyData(data({ lines: ['# heading', 'body'] }))
    expect(output.lines).toEqual(['# heading', 'body'])
  })

  it('prefers the UI content string over lines', () => {
    const output = outputOnlyData(data({ lines: ['stale'] }), '> q\n\nfresh')
    expect(output.lines).toEqual(['fresh'])
  })
})

describe('outputOnlyNodeData', () => {
  it('projects the stripped lines back into the UI content string', () => {
    const output = outputOnlyNodeData(data({ question: 'q', lines: ['> q', '', 'a', 'b'] }))
    expect(output.content).toBe('a\nb')
    expect(output.lines).toEqual(['a', 'b'])
  })
})
