/**
 * MindGraph top bar: add node and board status.
 */
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'

interface Props {
  t: TranslateNS<'mindgraph'>
  onAdd: () => void
  onHelp: () => void
  onSettings: () => void
}

export function MindGraphHeader({ t, onAdd, onHelp, onSettings }: Props) {
  return (
    <div className="mg-header">
      <div className="mg-header-title">{t('header.title')}</div>
      <div className="mg-header-actions">
        <button className="mg-btn" onClick={onAdd}>
          {t('header.addNode')}
        </button>
        <button className="mg-btn mg-btn-icon" onClick={onHelp} title={t('toolbar.aiHelp')}>
          ?
        </button>
        <button className="mg-btn mg-btn-icon" onClick={onSettings} title={t('toolbar.aiSettings')}>
          ⚙
        </button>
      </div>
    </div>
  )
}
