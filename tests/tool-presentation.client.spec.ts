/**
 * Tool-row presentation tests: the canvas names a tool row by its family and
 * summarizes the call's most telling argument, including while the argument
 * JSON is still streaming in.
 */
import { describe, expect, it } from 'vitest'
import { toolArgs, toolKind, toolPresentation, toolSummary } from '../src/client/tool-presentation.ts'

describe('tool presentation', () => {
  it('classifies the tool families the canvas renders differently', () => {
    expect(toolKind('read')).toBe('read')
    expect(toolKind('read_line')).toBe('read')
    expect(toolKind('node_info')).toBe('read')
    // Prefix wins over the terminal substring: this row reads, it does not run.
    expect(toolKind('read_terminal')).toBe('read')
    expect(toolKind('list_node_labels')).toBe('list')
    expect(toolKind('glob')).toBe('list')
    expect(toolKind('search_keyword')).toBe('search')
    expect(toolKind('grep')).toBe('search')
    expect(toolKind('pwsh')).toBe('shell')
    expect(toolKind('bash')).toBe('shell')
    expect(toolKind('apply_patch')).toBe('edit')
    expect(toolKind('web_search')).toBe('web')
    expect(toolKind('mystery')).toBe('generic')
  })

  it('summarizes a settled call by its most telling argument', () => {
    expect(toolSummary('read', '{"file_path":"src/a.ts"}')).toBe('src/a.ts')
    expect(toolSummary('pwsh', '{"command":"pnpm test"}')).toBe('pnpm test')
    expect(toolSummary('search_keyword', '{"query":"needle","nodeId":"n1"}')).toBe('needle')
    expect(toolSummary('node_info', '{"nodeId":"n1"}')).toBe('n1')
  })

  it('reads a value out of the partial JSON a streaming call carries', () => {
    expect(toolSummary('read', '{"file_path":"src/a.ts"')).toBe('src/a.ts')
    expect(toolSummary('pwsh', '{"command":"pnpm te')).toBe('pnpm te')
  })

  it('falls back to the first argument line, then the tool name', () => {
    expect(toolSummary('read', 'not json at all')).toBe('not json at all')
    expect(toolSummary('read', '   ')).toBe('read')
    expect(toolSummary('read', '{"timeout":10}')).toBe('read')
  })

  it('clips the summary to one row', () => {
    const long = `{"file_path":"${'a/'.repeat(200)}b"}`
    const summary = toolSummary('read', long)
    expect(summary.length).toBeLessThanOrEqual(120)
    expect(summary.endsWith('…')).toBe(true)
  })

  it('keeps the tool name as the summary for unknown tools', () => {
    expect(toolPresentation('mystery', '{"file_path":"a.ts"}')).toEqual({
      kind: 'generic',
      summary: 'mystery',
    })
    expect(toolPresentation('read', '{"file_path":"a.ts"}')).toEqual({
      kind: 'read',
      summary: 'a.ts',
    })
  })
})

describe('tool presentation edge cases', () => {
  it('skips blank fields and reads multi-line argument fragments', () => {
    expect(toolSummary('read', '{"file_path":"  ","path":"b.ts"}')).toBe('b.ts')
    expect(toolSummary('read', '{"file_path":5}')).toBe('read')
    expect(toolSummary('read', 'first line\nsecond line')).toBe('first line')
    expect(toolSummary('read', '{"file_path":"bad\\q"')).toBe('{"file_path":"bad\\q"')
  })

  it('exposes parsed arguments for callers that need more fields', () => {
    expect(toolArgs(' {"content":"x","startLine":3} ')).toEqual({ content: 'x', startLine: 3 })
    expect(toolArgs('{"content":')).toBeUndefined()
    expect(toolArgs('plain text')).toBeUndefined()
  })
})
