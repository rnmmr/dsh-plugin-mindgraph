/**
 * Tests for the `/画板` command helpers: most-recent Workspace selection and
 * the persisted board view preference (pure over injected storage, so node
 * tests need no DOM).
 */
import { describe, expect, it } from 'vitest'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { WorkspaceId } from '@deepseek-ai/dsh-api-workspace-controller/client'
import {
  CONVERSATION_STORE_KEY,
  MINDGRAPH_VIEW_ID,
  detourSession,
  targetWorkspace,
  type BoardWorkspaceRow,
} from '../src/client/board-command.ts'

const sid = (value: string): SessionId => value as SessionId

/** localStorage-shaped map with typed reads/writes. */
interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  store: Map<string, string>
}

function memStorage(): StorageLike {
  const store = new Map<string, string>()
  return {
    store,
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => { store.set(key, value) },
  }
}

function ws(id: string, createdAt: string, sessionIds: string[]): BoardWorkspaceRow {
  return { workspaceId: id as WorkspaceId, createdAt, sessionIds }
}

const KEY = (id: string): string => `${CONVERSATION_STORE_KEY}.${id}`

describe('targetWorkspace', () => {
  it('picks the Workspace with the most recently updated Session', () => {
    const items = [ws('a', '2020-01-01', ['s1', 's2']), ws('b', '2020-01-01', ['s3'])]
    const sessions = { s1: { updatedAt: 100 }, s2: { updatedAt: 200 }, s3: { updatedAt: 400 } }
    expect(targetWorkspace(items, sessions)).toBe('b')
  })

  it('falls back to Workspace creation time when no Session has an update', () => {
    const items = [ws('a', '2020-01-01', ['s1']), ws('b', '2024-06-01', ['s2'])]
    const sessions = { s1: undefined, s2: undefined }
    expect(targetWorkspace(items, sessions)).toBe('b')
  })

  it('returns undefined for an empty list', () => {
    expect(targetWorkspace([], {})).toBeUndefined()
  })
})

describe('detourSession', () => {
  it('picks a non-blank Session other than the current one', () => {
    const byId = {
      self: { id: sid('self'), blank: true },
      other: { id: sid('other'), blank: false },
      content: { id: sid('content'), blank: false },
    }
    expect(detourSession(byId, sid('self'))).toBe('other')
  })

  it('returns undefined when every other Session is blank', () => {
    const byId = {
      self: { id: sid('self'), blank: true },
      otherBlank: { id: sid('otherBlank'), blank: true },
    }
    expect(detourSession(byId, sid('self'))).toBeUndefined()
  })

  it('returns undefined when the current Session is the only one', () => {
    const byId = { self: { id: sid('self'), blank: true } }
    expect(detourSession(byId, sid('self'))).toBeUndefined()
  })

  it('never picks the current Session even when it has content', () => {
    const byId = { self: { id: sid('self'), blank: false } }
    expect(detourSession(byId, sid('self'))).toBeUndefined()
  })
})

describe('setBoardViewPreference', () => {
  it('writes the board view for a session with no stored conversation state', async () => {
    const { setBoardViewPreference } = await import('../src/client/board-command.ts')
    const storage = memStorage()
    ;(globalThis as Record<string, unknown>).localStorage = storage
    try {
      setBoardViewPreference(sid('plugin-session-1'), MINDGRAPH_VIEW_ID)
      const stored = JSON.parse(storage.store.get(KEY('plugin-session-1')) ?? '{}') as { view?: string; draft?: string }
      expect(stored.view).toBe('mindgraph')
      expect(stored.draft).toBe('')
    } finally {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  })

  it('preserves an existing draft while switching the view', async () => {
    const { setBoardViewPreference } = await import('../src/client/board-command.ts')
    const storage = memStorage()
    storage.store.set(KEY('plugin-session-2'), JSON.stringify({ draft: 'keep me', view: 'chat' }))
    ;(globalThis as Record<string, unknown>).localStorage = storage
    try {
      setBoardViewPreference(sid('plugin-session-2'), MINDGRAPH_VIEW_ID)
      const stored = JSON.parse(storage.store.get(KEY('plugin-session-2')) ?? '{}') as { view?: string; draft?: string }
      expect(stored.view).toBe('mindgraph')
      expect(stored.draft).toBe('keep me')
    } finally {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  })

  it('degrades silently when storage throws', async () => {
    const { setBoardViewPreference } = await import('../src/client/board-command.ts')
    ;(globalThis as Record<string, unknown>).localStorage = {
      getItem: (): string => { throw new Error('blocked') },
      setItem: (): void => { throw new Error('blocked') },
    }
    try {
      expect(() => setBoardViewPreference(sid('plugin-session-3'), MINDGRAPH_VIEW_ID)).not.toThrow()
    } finally {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  })
})

describe('clearBoardViewPreference', () => {
  it('removes the board view but keeps the draft', async () => {
    const { clearBoardViewPreference } = await import('../src/client/board-command.ts')
    const storage = memStorage()
    storage.store.set(KEY('plugin-session-4'), JSON.stringify({ draft: 'draft here', view: 'mindgraph', viewRequest: null }))
    ;(globalThis as Record<string, unknown>).localStorage = storage
    try {
      clearBoardViewPreference(sid('plugin-session-4'))
      const stored = JSON.parse(storage.store.get(KEY('plugin-session-4')) ?? '{}') as Record<string, unknown>
      expect(stored.view).toBeUndefined()
      expect(stored.draft).toBe('draft here')
    } finally {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  })

  it('leaves a non-board preference untouched', async () => {
    const { clearBoardViewPreference } = await import('../src/client/board-command.ts')
    const storage = memStorage()
    storage.store.set(KEY('plugin-session-5'), JSON.stringify({ draft: '', view: 'chat' }))
    ;(globalThis as Record<string, unknown>).localStorage = storage
    try {
      clearBoardViewPreference(sid('plugin-session-5'))
      const stored = JSON.parse(storage.store.get(KEY('plugin-session-5')) ?? '{}') as { view?: string }
      expect(stored.view).toBe('chat')
    } finally {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  })

  it('is a no-op when nothing is stored', async () => {
    const { clearBoardViewPreference } = await import('../src/client/board-command.ts')
    const storage = memStorage()
    ;(globalThis as Record<string, unknown>).localStorage = storage
    try {
      expect(() => clearBoardViewPreference(sid('plugin-session-6'))).not.toThrow()
      expect(storage.store.has(KEY('plugin-session-6'))).toBe(false)
    } finally {
      delete (globalThis as Record<string, unknown>).localStorage
    }
  })
})
