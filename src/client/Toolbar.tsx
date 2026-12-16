/**
 * Floating left toolbar: add node, AI suggestions, scroll/zoom toggle, clear
 * board and a collapse chevron. Pure CSS transitions (no motion), inline SVG
 * icons (no lucide), theme-following DSW variables.
 */
import { useState } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'

export interface MindGraphToolbarProps {
  t: TranslateNS<'mindgraph'>
  /** Add a node at the viewport center. */
  onAdd: () => void
  /** Clear all nodes and edges (double-click confirm on the same button). */
  onClear: () => void
  /** Toggle scroll/zoom canvas interaction. */
  scrollMode: boolean
  onToggleScrollMode: () => void
  /** Auto-arrange the board: spine mainline + branches, via composeLayout. */
  onArrange: () => void
}

function Icon({ path, title }: { path: string; title: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <title>{title}</title>
      <path d={path} />
    </svg>
  )
}

const ICON_ADD = 'M12 5v14M5 12h14'
const ICON_ARRANGE = 'M3 3h4v4H3zM17 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4zM7 5h10M5 7v10M19 7v10M7 19h10'
const ICON_SPARKLES = 'M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 3zM19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15z'
const ICON_SCROLL = 'M12 5v14M4 9l3-3-3-3M20 9l-3-3 3-3'
const ICON_CURSOR = 'M4 4l7 17 2.5-7L21 11.5 4 4z'
const ICON_TRASH = 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2'
const ICON_CHECK = 'M20 6L9 17l-5-5'
const ICON_CHEVRON_LEFT = 'M15 18l-6-6 6-6'

export function MindGraphToolbar({ t, onAdd, onClear, scrollMode, onToggleScrollMode, onArrange }: MindGraphToolbarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div className={`mg-toolbar ${collapsed ? 'mg-toolbar-collapsed' : ''}`}>
      <div className="mg-toolbar-brand">
        <span className="mg-toolbar-logo" aria-hidden>
          <Icon path={ICON_SPARKLES} title="" />
        </span>
        <span className="mg-toolbar-title">{t('toolbar.brand')}</span>
      </div>
      <div className="mg-toolbar-separator" role="separator" />
      <div className="mg-toolbar-buttons">
        <ToolbarButton icon={<Icon path={ICON_ADD} title={t('toolbar.addNode')} />} label={t('toolbar.addNode')} onClick={onAdd} />
        <ToolbarButton
          icon={<Icon path={ICON_ARRANGE} title={t('toolbar.arrange')} />}
          label={t('toolbar.arrange')}
          onClick={onArrange}
        />
        <ToolbarButton
          icon={<Icon path={scrollMode ? ICON_SCROLL : ICON_CURSOR} title={t(scrollMode ? 'toolbar.scrollMode' : 'toolbar.zoomMode')} />}
          label={t(scrollMode ? 'toolbar.scrollMode' : 'toolbar.zoomMode')}
          onClick={onToggleScrollMode}
          {...(scrollMode ? { accent: 'amber' as const } : {})}
        />
        <ToolbarButton
          icon={<Icon path={confirmClear ? ICON_CHECK : ICON_TRASH} title={t(confirmClear ? 'toolbar.clearConfirm' : 'toolbar.clear')} />}
          label={t(confirmClear ? 'toolbar.clearConfirm' : 'toolbar.clear')}
          onClick={() => {
            if (confirmClear) {
              onClear()
              setConfirmClear(false)
            } else {
              setConfirmClear(true)
            }
          }}
          onMouseLeave={() => setConfirmClear(false)}
          accent={confirmClear ? 'red-solid' : 'red'}
        />
      </div>
      <button
        className="mg-toolbar-collapse"
        onClick={() => setCollapsed(!collapsed)}
        title={t(collapsed ? 'toolbar.expand' : 'toolbar.collapse')}
      >
        <span className={`mg-toolbar-collapse-icon ${collapsed ? 'mg-rotated' : ''}`}>
          <Icon path={ICON_CHEVRON_LEFT} title="" />
        </span>
      </button>
    </div>
  )
}

function ToolbarButton({
  icon,
  label,
  onClick,
  onMouseLeave,
  disabled,
  accent,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  onMouseLeave?: () => void
  disabled?: boolean
  accent?: 'indigo' | 'amber' | 'red' | 'red-solid'
}) {
  return (
    <button
      type="button"
      className={`mg-toolbar-btn ${accent ? `mg-toolbar-btn-${accent}` : ''}`}
      onClick={onClick}
      onMouseLeave={onMouseLeave}
      disabled={disabled}
      title={label}
    >
      <span className="mg-toolbar-btn-icon">{icon}</span>
      <span className="mg-toolbar-btn-label">{label}</span>
    </button>
  )
}
