/** Tests for the canvas reference codec helpers used by the composer. */
import { describe, expect, it, vi } from 'vitest'
import { stripReferenceChips } from '../src/client/refs.ts'

/** One chip span in clipboard-text coordinates. */
function chip(offset: number, length: number, source = 'mindgraph') {
  return { source, offset, length }
}

describe('stripReferenceChips', () => {
  it('removes a canvas chip and collapses the gap it leaves', () => {
    const draft = '这段怎么理解 答:项目定位 继续'
    // '这段怎么理解' = 0-5, space at 6, chip at 7-12, space at 13, '继续' = 14-15.
    expect(stripReferenceChips(draft, [chip(7, 6)])).toBe('这段怎么理解 继续')
  })

  it('removes several chips from the right so earlier offsets stay valid', () => {
    const draft = 'A 答:一 B 答:二 C'
    // 'A'=0, space=1, chip=2-4, space=5, 'B'=6, space=7, chip=8-10, space=11, 'C'=12.
    expect(stripReferenceChips(draft, [chip(2, 3), chip(8, 3)])).toBe('A B C')
  })

  it('leaves chips from other sources alone', () => {
    expect(stripReferenceChips('看 文件 这里', [chip(2, 2, 'file')])).toBe('看 文件 这里')
  })

  it('trims the result and tolerates spans outside the draft', () => {
    expect(stripReferenceChips('  问题 答:块  ', [chip(4, 4)])).toBe('问题')
    expect(stripReferenceChips('问题', [chip(99, 3)])).toBe('问题')
    expect(stripReferenceChips('问题', [chip(1, 0)])).toBe('问题')
  })
})

import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { InputTriggerSource } from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import {
  MINDGRAPH_REF_SOURCE,
  buildReferenceInsert,
  decodeRef,
  encodeRef,
  headingOf,
  refClipboardText,
  refLabel,
  refModelText,
  registerMindGraphReferenceSource,
} from '../src/client/refs.ts'

describe('reference codec', () => {
  it('round-trips every optional field', () => {
    const ref = { nodeId: 'node-abc12345', label: '标题', revision: 3, startLine: 2, endLine: 4, text: '选中的文字' }
    expect(encodeRef(ref).startsWith('mg:')).toBe(true)
    expect(decodeRef(encodeRef(ref))).toEqual(ref)
  })

  it('omits absent optional fields when decoding', () => {
    expect(decodeRef('mg:' + encodeURIComponent(JSON.stringify({ label: 'x' })))).toBeUndefined()
    expect(decodeRef(encodeRef({ nodeId: 'n1', label: 'A' }))).toEqual({ nodeId: 'n1', label: 'A' })
    expect(decodeRef(encodeRef({ nodeId: 'n1', label: '' }))).toEqual({ nodeId: 'n1', label: '' })
    expect(decodeRef('mg:' + encodeURIComponent(JSON.stringify({ nodeId: 'n1' })))).toEqual({ nodeId: 'n1', label: '' })
  })

  it('rejects foreign, malformed, or node-less refs', () => {
    expect(decodeRef('other:1')).toBeUndefined()
    expect(decodeRef('mg:%E0%A4%A')).toBeUndefined()
    expect(decodeRef('mg:' + encodeURIComponent(JSON.stringify({ label: 'x' })))).toBeUndefined()
  })
})

describe('reference labels', () => {
  it('derives the heading from the first markdown heading and falls back to 未命名', () => {
    expect(headingOf(['intro', '## 第一节', '# 后面'])).toBe('第一节')
    expect(headingOf(['no heading'])).toBe('未命名')
    expect(headingOf(undefined)).toBe('未命名')
    expect(headingOf(['  ###   '])).toBe('未命名')
  })

  it('formats chip labels for whole-node and line-range refs', () => {
    expect(refLabel({ nodeId: 'n1', label: '节点' })).toBe('节点')
    expect(refLabel({ nodeId: 'n1', label: '   ' })).toBe('未命名')
    expect(refLabel({ nodeId: 'n1', label: '节点', startLine: 4 })).toBe('节点·4')
  })

  it('formats clipboard text with clipping and line info', () => {
    expect(refClipboardText({ nodeId: 'n1', label: '  ' })).toBe('未命名')
    expect(refClipboardText({ nodeId: 'n1', label: '节点', startLine: 2, text: '短' })).toBe('节点:2 短')
    const long = 'a'.repeat(60)
    expect(refClipboardText({ nodeId: 'n1', label: '节点', startLine: 2, text: long })).toBe(`节点:2 ${'a'.repeat(39)}…`)
    expect(refClipboardText({ nodeId: 'n1', label: '节点', startLine: 2 })).toBe('节点')
    expect(refClipboardText({ nodeId: 'n1', label: '节点', startLine: 2, text: 'x  y' })).toBe('节点:2 x y')
    expect(refClipboardText({ nodeId: 'n1', label: ' 节点 ', startLine: 2, text: 'x\ny' })).toBe('节点:2 x y')
  })

  it('formats the model-facing reference text', () => {
    const short = '12345678'
    const nodeId = `node-${short}`
    expect(refModelText({ nodeId, label: '节点' })).toBe(`[[画布节点 ${short}] 节点]`)
    expect(refModelText({ nodeId, label: '' })).toBe(`[[画布节点 ${short}] 画布节点]`)
    expect(refModelText({ nodeId, label: '节点', revision: 2 })).toBe(`[[画布节点 ${short} @v2] 节点]`)
    expect(refModelText({ nodeId, label: '节点', revision: 0 })).toBe(`[[画布节点 ${short}] 节点]`)
    expect(refModelText({ nodeId, label: '节点', startLine: 3 })).toBe(`[[画布节点 ${short} 第3行] 节点]`)
    expect(refModelText({ nodeId, label: '节点', startLine: 3, endLine: 5, text: ' 内容 ' })).toBe(
      `[[画布节点 ${short} 第3-5行] 节点: 内容]`,
    )
    expect(refModelText({ nodeId, label: '节点', startLine: 3, endLine: 3 })).toBe(`[[画布节点 ${short} 第3行] 节点]`)
    expect(refModelText({ nodeId, label: '  ', startLine: 3 })).toBe(`[[画布节点 ${short} 第3行] 画布节点]`)
  })

  it('builds a composer chip payload', () => {
    expect(buildReferenceInsert({ nodeId: 'n1', label: '节点' })).toMatchObject({
      source: MINDGRAPH_REF_SOURCE, label: '节点', appearance: 'session', clipboardText: '节点',
    })
  })

  it('registers a slash source carrying the codec', async () => {
    let registered: InputTriggerSource | undefined
    const dispose = vi.fn()
    const effect = vi.fn((fn: () => () => void) => fn())
    const ctx = {
      effect,
      inputTriggers: { registerSource: (source: InputTriggerSource) => { registered = source; return dispose } },
    } as never as ClientContext
    registerMindGraphReferenceSource(ctx)
    expect(effect).toHaveBeenCalledTimes(1)
    expect(registered?.name).toBe(MINDGRAPH_REF_SOURCE)
    expect(registered?.trigger).toBe('/')
    await expect(registered?.candidates({} as never, {} as never)).resolves.toEqual([])
    expect(registered?.onPick({} as never)).toBeUndefined()
    const chip = encodeRef({ nodeId: 'node-abc12345', label: '节点' })
    const signal = new AbortController().signal
    expect(registered?.codec?.clipboardText(chip)).toBe('节点')
    expect(registered?.codec?.clipboardText('bogus')).toBe('bogus')
    await expect(registered?.codec?.serialize(chip, signal)).resolves.toBe(refModelText({ nodeId: 'node-abc12345', label: '节点' }))
    await expect(registered?.codec?.serialize('bogus', signal)).resolves.toBe('bogus')
  })
})
