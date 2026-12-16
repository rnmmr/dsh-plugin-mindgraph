/**
 * Tests for the live ask-run mirror: streamed reasoning and tool-argument
 * deltas must fold into the row they belong to, not one row per token.
 */
import { describe, expect, it } from 'vitest'
import {
  appendAskStep,
  appendAskText,
  askRunStore,
  beginAskRun,
  clearLiftedReferences,
  liftReferences,
  revokeAskText,
  setAskNodeId,
  setAskQuestion,
  setAskReferences,
  setLiftedReferences,
  settleAskDone,
  settleAskError,
  settleAskTool,
} from '../src/client/ask-store.ts'

/** Steps accumulated by the current store snapshot. */
function steps() {
  return askRunStore.getSnapshot().steps
}

describe('appendAskStep', () => {
  it('folds consecutive reasoning deltas into one thought', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'thought', text: '用' })
    appendAskStep(runId, { kind: 'thought', text: '户' })
    appendAskStep(runId, { kind: 'thought', text: '想要' })
    expect(steps()).toEqual([{ kind: 'thought', text: '用户想要' }])
  })

  it('starts a new thought row after a tool call', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'thought', text: '先读' })
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}' })
    appendAskStep(runId, { kind: 'thought', text: '再看' })
    expect(steps().map(step => step.kind)).toEqual(['thought', 'tool_call', 'thought'])
  })

  it('folds one tool call\'s argument deltas and keeps the first name', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'search_keyword', callIndex: 0, callId: 'c1', args: '' })
    appendAskStep(runId, { kind: 'tool_call', name: '', callIndex: 0, callId: 'c1', args: '{"query"' })
    appendAskStep(runId, { kind: 'tool_call', name: 'search_keyword', callIndex: 0, callId: 'c1', args: ':"x"}' })
    expect(steps()).toEqual([{
      kind: 'tool_call',
      name: 'search_keyword',
      callIndex: 0,
      callId: 'c1',
      args: '{"query":"x"}',
    }])
  })

  it('keeps distinct tool calls separate even when they share a name', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'search_keyword', callIndex: 0, callId: 'c1', args: '{"q":"a"}' })
    appendAskStep(runId, { kind: 'tool_call', name: 'search_keyword', callIndex: 1, callId: 'c2', args: '{"q":"b"}' })
    expect(steps()).toHaveLength(2)
    expect(steps().map(step => step.kind === 'tool_call' ? step.callId : undefined)).toEqual(['c1', 'c2'])
  })

  it('appends tool results and keeps the next thought in its own row', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}' })
    appendAskStep(runId, { kind: 'thought', text: '前' })
    appendAskStep(runId, { kind: 'tool_result', name: 'read_line', ok: false, summary: 'failed' })
    appendAskStep(runId, { kind: 'thought', text: '后' })
    expect(steps().map(step => step.kind)).toEqual(['tool_call', 'thought', 'tool_result', 'thought'])
    expect(steps().at(-1)).toEqual({ kind: 'thought', text: '后' })
  })

  it('ignores deltas from a superseded run', () => {
    beginAskRun()
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'thought', text: 'kept' })
    appendAskStep(runId - 1, { kind: 'thought', text: 'stale' })
    expect(steps()).toEqual([{ kind: 'thought', text: 'kept' }])
  })
})

describe('ask-run metadata', () => {
  it('lifts, replaces, and clears canvas references', () => {
    expect(liftReferences()).toEqual([])
    setLiftedReferences([{ nodeId: 'n1' }])
    expect(liftReferences()).toEqual([{ nodeId: 'n1' }])
    clearLiftedReferences()
    expect(liftReferences()).toEqual([])
  })

  it('records references, question, and host node id for the current run', () => {
    const runId = beginAskRun()
    setAskReferences(runId, [{ nodeId: 'n1', startLine: 2 }])
    setAskQuestion(runId, 'why?')
    setAskNodeId(runId, 'answer-1', 'edge-1')
    expect(askRunStore.getSnapshot()).toMatchObject({
      references: [{ nodeId: 'n1', startLine: 2 }],
      question: 'why?',
      nodeId: 'answer-1',
      edgeId: 'edge-1',
    })
  })

  it('leaves edgeId unchanged when setAskNodeId omits it', () => {
    const runId = beginAskRun()
    setAskNodeId(runId, 'answer-1')
    expect(askRunStore.getSnapshot().edgeId).toBeNull()
  })

  it('ignores metadata and text updates from superseded runs', () => {
    const runId = beginAskRun()
    beginAskRun()
    setAskReferences(runId, [{ nodeId: 'stale' }])
    setAskQuestion(runId, 'stale')
    setAskNodeId(runId, 'stale')
    appendAskText(runId, 'stale')
    revokeAskText(runId, 'stale')
    settleAskTool(runId, 'c1', 'body', false)
    settleAskError(runId, 'stale')
    settleAskDone(runId)
    expect(askRunStore.getSnapshot()).toMatchObject({
      references: [], question: null, nodeId: null, edgeId: null, text: '', running: true, error: null,
    })
  })
})

describe('appendAskStep edge shapes', () => {
  it('folds a thought delta with no text into the previous thought', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'thought', text: '前' })
    appendAskStep(runId, { kind: 'thought' })
    expect(steps()).toEqual([{ kind: 'thought', text: '前' }])
  })

  it('keeps a tool call without an index as its own row', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callId: 'c1', args: '{}' })
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callId: 'c1', args: '{}' })
    expect(steps()).toHaveLength(2)
  })
})

describe('settleAskTool', () => {
  it('attaches a successful result body to the matching tool call', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}' })
    settleAskTool(runId, 'c1', 'file content', false)
    expect(steps()).toEqual([{
      kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}', body: 'file content', ok: true,
    }])
  })

  it('appends a failed result row keeping the call name', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}' })
    settleAskTool(runId, 'c1', 'boom', true)
    expect(steps().at(-1)).toEqual({ kind: 'tool_result', name: 'read_line', ok: false, summary: 'boom' })
  })

  it('appends a failed result row without a name when the call had none', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', callIndex: 0, callId: 'c1', args: '{}' })
    settleAskTool(runId, 'c1', 'boom', true)
    expect(steps().at(-1)).toEqual({ kind: 'tool_result', ok: false, summary: 'boom' })
  })

  it('ignores an unknown call id', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'thought', text: 'x' })
    settleAskTool(runId, 'missing', 'body', false)
    expect(steps()).toEqual([{ kind: 'thought', text: 'x' }])
  })
})

describe('answer text and settlement', () => {
  it('accumulates text, revokes a matching tail, and keeps a non-matching tail', () => {
    const runId = beginAskRun()
    appendAskText(runId, 'hello ')
    appendAskText(runId, 'world')
    expect(askRunStore.getSnapshot().text).toBe('hello world')
    revokeAskText(runId, 'world')
    expect(askRunStore.getSnapshot().text).toBe('hello ')
    revokeAskText(runId, 'missing')
    expect(askRunStore.getSnapshot().text).toBe('hello ')
  })

  it('settles with an error and then a clean completion', () => {
    const runId = beginAskRun()
    settleAskError(runId, 'upstream failed')
    expect(askRunStore.getSnapshot()).toMatchObject({ running: false, error: 'upstream failed' })
    settleAskDone(runId)
    expect(askRunStore.getSnapshot()).toMatchObject({ running: false, error: null })
  })
})

describe('ask-store folding with missing fields', () => {
  it('folds thoughts when the earlier row has no text yet', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'thought' })
    appendAskStep(runId, { kind: 'thought', text: '后' })
    expect(steps()).toEqual([{ kind: 'thought', text: '后' }])
  })

  it('folds tool-call argument deltas when either side has no args', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1' })
    appendAskStep(runId, { kind: 'tool_call', callIndex: 0, callId: 'c1', args: '{"path"' })
    appendAskStep(runId, { kind: 'tool_call', callIndex: 0, callId: 'c1' })
    expect(steps()).toEqual([{
      kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{"path"',
    }])
  })

  it('settles a tool call without rewriting the steps that follow it', () => {
    const runId = beginAskRun()
    appendAskStep(runId, { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}' })
    appendAskStep(runId, { kind: 'thought', text: 'after' })
    settleAskTool(runId, 'c1', 'body', false)
    expect(steps()).toEqual([
      { kind: 'tool_call', name: 'read_line', callIndex: 0, callId: 'c1', args: '{}', body: 'body', ok: true },
      { kind: 'thought', text: 'after' },
    ])
  })
})
