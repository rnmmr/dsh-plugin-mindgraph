/**
 * Tool-body derivation tests: a call's result text becomes the numbered window
 * the official read card draws, across the shapes a canvas call produces.
 */
import { describe, expect, it } from 'vitest'
import { readBody, terminalCommand } from '../src/client/tool-body.ts'

describe('tool body', () => {
  it('extracts a DSH read envelope into a numbered file window', () => {
    const model = readBody(
      '<path>D:\\Proj\\a.ts</path>\n<type>file</type>\n<content>\nconst a = 1\nconst b = 2\n</content>',
      { offset: 10 },
    )
    expect(model.title).toBe('D:\\Proj\\a.ts')
    expect(model.lang).toBe('ts')
    expect(model.lines).toEqual([
      { number: 10, text: 'const a = 1' },
      { number: 11, text: 'const b = 2' },
    ])
    // The envelope carries no file total; the card must not invent a window.
    expect(model.totalLines).toBe(2)
  })

  it('reuses the read tool’s own gutters instead of numbering twice', () => {
    const model = readBody(
      '<path>D:\\Proj\\package.json</path>\n<type>file</type>\n<content>\n1: {\n2:   "name": "x",\n71: ]\n72: }\n(End of file - total 72 lines)\n</content>',
      { file_path: 'D:\\Proj\\package.json' },
    )
    expect(model.lines).toEqual([
      { number: 1, text: '{' },
      { number: 2, text: '  "name": "x",' },
      { number: 71, text: ']' },
      { number: 72, text: '}' },
    ])
    // The end note is the only statement of the file's total.
    expect(model.totalLines).toBe(72)
    expect(model.title).toBe('D:\\Proj\\package.json')
  })

  it('reads a windowed envelope with a start offset in its gutters', () => {
    const model = readBody(
      '<path>a.md</path>\n<type>file</type>\n<content>\n40: line forty\n41: line forty-one\n</content>',
      {},
    )
    expect(model.lines).toEqual([
      { number: 40, text: 'line forty' },
      { number: 41, text: 'line forty-one' },
    ])
    expect(model.totalLines).toBe(41)
  })

  it('reads a read_line envelope, keeping its window and total', () => {
    const body = JSON.stringify({ content: 'l1\nl2', startLine: 5, endLine: 6, lineCount: 2, totalLines: 40 })
    const model = readBody(body, { nodeId: 'n1' }, 'n1')
    expect(model.lines).toEqual([
      { number: 5, text: 'l1' },
      { number: 6, text: 'l2' },
    ])
    expect(model.totalLines).toBe(40)
    expect(model.title).toBe('n1')
  })

  it('numbers plain output from line one, or from the argument start line', () => {
    expect(readBody('a\nb', undefined).lines).toEqual([
      { number: 1, text: 'a' },
      { number: 2, text: 'b' },
    ])
    expect(readBody('x', { startLine: 7 }).lines).toEqual([{ number: 7, text: 'x' }])
  })

  it('keeps an unknown extension plain', () => {
    const model = readBody('binary-ish', { file_path: 'a.unknownext' }, 'a.unknownext')
    expect(model.lang).toBeUndefined()
    expect(model.title).toBe('a.unknownext')
  })

  it('reads the shell command from the parsed arguments', () => {
    expect(terminalCommand({ command: 'pnpm test' }, '{"command":"pnpm test"}')).toBe('pnpm test')
    expect(terminalCommand(undefined, 'raw')).toBe('raw')
    expect(terminalCommand({ command: '   ' }, 'raw')).toBe('raw')
  })
})

describe('tool body edge cases', () => {
  it('falls back to the fallback title when an envelope has an empty path and keeps a path with no extension plain', () => {
    const empty = readBody('<path></path>\n<type>file</type>\n<content>\nline\n</content>', {}, 'fallback.ts')
    expect(empty.title).toBe('fallback.ts')
    expect(empty.lang).toBeUndefined()
    const noExt = readBody('<path>Makefile</path>\n<type>file</type>\n<content>\nall:\n</content>', {})
    expect(noExt.title).toBe('Makefile')
    expect(noExt.lang).toBeUndefined()
    expect(readBody('<path></path>\n<type>file</type>\n<content>\nline\n</content>', {}).title).toBeUndefined()
  })

  it('skips non-gutter lines and end notes inside gutted content', () => {
    const model = readBody(
      '<path>a.ts</path>\n<type>file</type>\n<content>\n1: first\n(End of file - total 9 lines)\nstray\n2: second\n</content>',
      {},
    )
    expect(model.lines).toEqual([
      { number: 1, text: 'first' },
      { number: 2, text: 'second' },
    ])
    expect(model.totalLines).toBe(9)
  })

  it('reads a read_line envelope without a nodeId, start, or total and uses argument fallbacks', () => {
    const model = readBody(JSON.stringify({ content: 'a\nb' }), { startLine: 3 }, 'fallback')
    expect(model.lines).toEqual([{ number: 3, text: 'a' }, { number: 4, text: 'b' }])
    expect(model.totalLines).toBe(4)
    expect(model.title).toBe('fallback')
    const fromBody = readBody(JSON.stringify({ content: 'x', startLine: 2, totalLines: 1, nodeId: 'nid' }), {})
    expect(fromBody.totalLines).toBe(2)
    expect(fromBody.title).toBe('nid')
    const noFallback = readBody(JSON.stringify({ content: 'x' }), undefined)
    expect(noFallback.lines).toEqual([{ number: 1, text: 'x' }])
    expect(noFallback.title).toBeUndefined()
  })

  it('treats JSON without string content or invalid JSON as plain text', () => {
    expect(readBody('{"other":1}', { startLine: 4 }).lines).toEqual([{ number: 4, text: '{"other":1}' }])
    expect(readBody('{not json', { offset: 2 }).lines).toEqual([{ number: 2, text: '{not json' }])
    expect(readBody('plain', { offset: 0, startLine: 5 }).lines).toEqual([{ number: 5, text: 'plain' }])
    expect(readBody('plain', { offset: 6 }).lines).toEqual([{ number: 6, text: 'plain' }])
  })

  it('reads a partial shell command out of the argument fragment', () => {
    expect(terminalCommand(undefined, '{"command":"echo hi"')).toBe('echo hi')
    expect(terminalCommand(undefined, '{"command":"bad\\q"')).toBe('bad\\q')
    expect(terminalCommand(undefined, 'no command field')).toBe('no command field')
  })
})
