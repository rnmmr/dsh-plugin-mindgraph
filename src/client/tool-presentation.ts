/**
 * Tool-row presentation: turn a raw tool name plus its argument text into the
 * family and one-line summary a conversation row shows, mirroring the official
 * chat's tool cards (`读取 package.json`, `运行命令 …`). Pure — no React, no
 * DOM — so both the node card and unit tests can share it.
 */

/** Tool families the canvas renders with distinct copy and glyphs. */
export type ToolKind = 'read' | 'list' | 'search' | 'shell' | 'edit' | 'web' | 'generic'

/** One row's resolved family and summary. */
export interface ToolPresentation {
  kind: ToolKind
  /** One-line argument summary; the tool name when nothing better exists. */
  summary: string
}

/** Argument keys, in priority order, that make the best row summary. */
const ARG_FIELDS = ['file_path', 'path', 'command', 'query', 'pattern', 'nodeId', 'url'] as const

/** Longest summary kept before ellipsis (one 24px row). */
const MAX_SUMMARY = 120

/**
 * Classify a tool name into the canvas's presentation families. Prefixes win
 * over substrings so `read_terminal` reads as a read rather than a shell.
 * @param name - raw tool name (e.g. `read`, `pwsh`, `search_keyword`).
 * @returns the matching family, `generic` when nothing fits.
 */
export function toolKind(name: string): ToolKind {
  const value = name.toLowerCase()
  if (value.startsWith('read') || value === 'node_info') return 'read'
  if (value === 'pwsh' || value === 'bash' || value === 'sh'
    || value.includes('shell') || value.includes('terminal') || value.includes('exec')) return 'shell'
  if (value.startsWith('web') || value.includes('fetch') || value.includes('browse') || value.includes('http')) return 'web'
  if (value.includes('search') || value.includes('grep')) return 'search'
  if (value.includes('list') || value.includes('glob') || value === 'ls') return 'list'
  if (value.includes('edit') || value.includes('write') || value.includes('patch')) return 'edit'
  return 'generic'
}

/**
 * Pick the row summary out of a tool call's argument text. Tolerates the
 * partial JSON a streaming call carries: a complete known field wins even when
 * the object has not closed yet, otherwise the first argument line is used.
 * @param name - raw tool name, the fallback summary.
 * @param label - argument text (JSON, partial JSON, or the first args line).
 * @returns one collapsed row's summary text.
 */
export function toolSummary(name: string, label: string): string {
  const raw = label.trim()
  if (raw.length === 0) return name
  const parsed = parseObject(raw)
  if (parsed !== undefined) {
    for (const key of ARG_FIELDS) {
      const value = parsed[key]
      if (typeof value === 'string' && value.trim().length > 0) return truncate(value)
    }
    return name
  }
  for (const key of ARG_FIELDS) {
    const value = matchStringField(raw, key)
    if (value !== undefined && value.trim().length > 0) return truncate(value)
  }
  const newline = raw.indexOf('\n')
  const firstLine = (newline === -1 ? raw : raw.slice(0, newline)).trim()
  return truncate(firstLine)
}

/**
 * Resolve one tool row's family and summary. A `generic` tool keeps its name
 * as the summary: without a family title, the name is the only useful label.
 * @param name - raw tool name.
 * @param label - argument text.
 * @returns the row's presentation.
 */
export function toolPresentation(name: string, label: string): ToolPresentation {
  const kind = toolKind(name)
  return { kind, summary: kind === 'generic' ? name : toolSummary(name, label) }
}

/**
 * Parse a tool call's argument text for callers that need fields beyond the
 * row summary (read windows, shell commands).
 * @param label - argument text (complete JSON, partial JSON, or args line).
 * @returns the parsed object, or undefined for partial/non-object text.
 */
export function toolArgs(label: string): Record<string, unknown> | undefined {
  return parseObject(label.trim())
}

/** Parse a complete JSON object, or undefined for partial/non-object text. */
function parseObject(raw: string): Record<string, unknown> | undefined {
  if (!raw.startsWith('{')) return undefined
  try {
    return JSON.parse(raw) as Record<string, unknown>
  } catch {
    return undefined
  }
}

/**
 * Read one string field out of incomplete JSON text. The closing quote is
 * optional: a streaming delta may not have delivered it yet, and the partial
 * value still reads better than the raw fragment.
 */
function matchStringField(raw: string, key: string): string | undefined {
  const match = new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"?`).exec(raw)
  const body = match?.[1]
  if (body === undefined) return undefined
  try {
    return JSON.parse(`"${body}"`) as string
  } catch {
    return undefined
  }
}

/** Collapse whitespace and clip to the one-row summary budget. */
function truncate(value: string): string {
  const oneLine = value.replace(/\s+/g, ' ').trim()
  return oneLine.length > MAX_SUMMARY ? `${oneLine.slice(0, MAX_SUMMARY - 1)}…` : oneLine
}
