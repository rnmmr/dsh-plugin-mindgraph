/** MindGraph-owned locale namespace and dictionaries. */

/** Namespace for MindGraph canvas surface copy. */
export const NS = 'mindgraph'

/** Simplified Chinese dictionary, the key-set source of truth. */
export const zh = {
  'header.title': 'MindGraph',
  'header.addNode': '＋ 新建节点',
  'root.loadError': '加载失败：{error}',
  'root.nodePlaceholder': '在此输入内容...',
  'node.resize': '拖动调整宽度',
  'node.unnamed': '未命名',
  'node.badge': 'AI',
  'node.save': '保存',
  'node.edit': '编辑',
  'view.mindgraph': '画布',
} satisfies Record<string, string>

/** MindGraph dictionary key union. */
export type MindGraphKey = keyof typeof zh

/** English dictionary, checked against the Chinese key set. */
export const en = {
  'header.title': 'MindGraph',
  'header.addNode': '＋ New Node',
  'root.loadError': 'Failed to load: {error}',
  'root.nodePlaceholder': 'Type something here...',
  'node.resize': 'Drag to resize',
  'node.unnamed': 'Untitled',
  'node.badge': 'AI',
  'node.save': 'Save',
  'node.edit': 'Edit',
  'view.mindgraph': 'MindGraph',
} satisfies Record<MindGraphKey, string>
