/** Tests for canvas node tag parsing, short-id resolution and line relocation. */
import { describe, expect, it } from 'vitest'
import { scanNodeTags, resolveShortId, relocateLineRange, shortIdOf, tagFallbackLabel } from '../src/client/node-tag.ts'

  describe('node tag parsing', () => {
    it('scans author tags into placeholders and extracts their fields', () => {
      const { text, tags } = scanNodeTags(
        '前文 [[画布节点 abc12f3 @v3 第3-5行] 这是注释] 后文',
      )
      expect(text).toContain('前文')
      expect(text).toContain('后文')
      expect(text).not.toContain('画布节点')
      expect(tags).toEqual([{ shortId: 'abc12f3', revision: 3, startLine: 3, endLine: 5, caption: '这是注释' }])
    })

    it('parses whole-node and caption-less tags', () => {
      const { tags } = scanNodeTags('[[画布节点 xyz9 @v2]]')
      expect(tags).toEqual([{ shortId: 'xyz9', revision: 2, caption: '' }])
      const { tags: plain } = scanNodeTags('[[画布节点 qqq8 第7行]]')
      expect(plain).toEqual([{ shortId: 'qqq8', startLine: 7, endLine: 7, caption: '' }])
    })

    it('resolves short ids as unique tail-segment prefixes', () => {
      const ids = ['node-aaaa1111', 'node-bbbb2222', 'node-cccc3333']
      expect(resolveShortId('bbbb22', ids)).toBe('node-bbbb2222')
      expect(resolveShortId('nope', ids)).toBeUndefined()
      // Ambiguous tail prefix (aaaaaaaa9 in two ids) → undefined.
      expect(resolveShortId('aaa', ['node-aaa1', 'node-aaa2'])).toBeUndefined()
      // Whole-id equality also resolves.
      expect(resolveShortId('node-cccc3333', ids)).toBe('node-cccc3333')
    })

    it('extracts compact short ids', () => {
      expect(shortIdOf('node-abcdef12345')).toBe('abcdef12')
      expect(shortIdOf('abc')).toBe('abc')
      expect(shortIdOf('conv-session-x-99')).toBe('99')
    })

    it('relocates line ranges when content grows', () => {
      const snapshot = ['a', 'b', 'c']
      const current = ['Z0', 'a', 'b', 'c', 'Z4']
      const moved = relocateLineRange(snapshot, current, 2, 3)
      expect(moved).toEqual({ startLine: 3, endLine: 4 })
    })

    it('returns identity when line counts match', () => {
      expect(relocateLineRange(['a', 'b'], ['a', 'b'], 1, 2)).toEqual({ startLine: 1, endLine: 2 })
    })

    it('returns undefined only when content vanished beyond recovery (count differs)', () => {
      // Same line count but content replaced: the range is still valid by
      // position (identity semantics); only a count mismatch that matches
      // nowhere returns undefined.
      expect(relocateLineRange(['a', 'b'], ['zz', 'yy'], 1, 2)).toEqual({ startLine: 1, endLine: 2 })
      expect(relocateLineRange(['a', 'b', 'c'], ['zz', 'yy', 'x', 'w'], 1, 2)).toBeUndefined()
    })

    it('leaves unresolvable tags as inert prose (no chip)', () => {
      const ids = ['node-aaa', 'node-bbbb']
      // Unknown short id → tag survives as literal text.
      const { text, tags } = scanNodeTags('[[画布节点 nope @v2 第1行] 注释]', ids)
      expect(text).toContain('[[画布节点 nope')
      expect(tags).toHaveLength(0)
      // Ambiguous id (one short id names two tail segments) → same.
      const { text: ambiguous, tags: ambTags } = scanNodeTags('[[画布节点 a @v1]]', ['node-aaaa', 'node-abbb'])
      expect(ambiguous).toContain('[[画布节点 a')
      expect(ambTags).toHaveLength(0)
      // Resolvable id → placeholder replaces it.
      const { text: ok, tags: okTags } = scanNodeTags('[[画布节点 bbbb @v1 第2行] 注释]', ids)
      expect(ok).not.toContain('画布节点')
      expect(okTags).toHaveLength(1)
    })

    it('parses the spaced line-range form 第 3-5 行', () => {
      const { tags } = scanNodeTags('[[画布节点 abc12f3 @v3 第 3-5 行] 注释]', ['node-abc12f3'])
      expect(tags).toEqual([{ shortId: 'abc12f3', revision: 3, startLine: 3, endLine: 5, caption: '注释' }])
    })
  })


describe('node tag edge shapes', () => {
  it('falls back to the whole id when it has no dash and formats fallback labels', () => {
    expect(shortIdOf('abc')).toBe('abc')
    expect(tagFallbackLabel({ shortId: 'x', caption: '' })).toBe('节点 x')
    expect(tagFallbackLabel({ shortId: 'x', startLine: 3, caption: '' })).toBe('节点 x·3行')
    expect(tagFallbackLabel({ shortId: 'x', startLine: 3, endLine: 5, caption: '' })).toBe('节点 x·3-5行')
    expect(tagFallbackLabel({ shortId: 'x', startLine: 3, endLine: 3, caption: '' })).toBe('节点 x·3行')
  })

  it('relocates ranges after deletions as well as insertions', () => {
    expect(relocateLineRange(['Z0', 'a', 'b', 'c'], ['a', 'b', 'c'], 3, 4)).toEqual({ startLine: 2, endLine: 3 })
    expect(relocateLineRange(['a', 'b', 'c'], ['a', 'b'], 2, 3)).toEqual({ startLine: 2, endLine: 2 })
  })

  it('returns undefined for empty inputs or a range past the current content', () => {
    expect(relocateLineRange([], ['a'], 1, 1)).toBeUndefined()
    expect(relocateLineRange(['a'], [], 1, 1)).toBeUndefined()
    expect(relocateLineRange([], [], 1, 1)).toBeUndefined()
    expect(relocateLineRange(['a', 'b'], ['a'], 2, 2)).toBeUndefined()
  })
})
