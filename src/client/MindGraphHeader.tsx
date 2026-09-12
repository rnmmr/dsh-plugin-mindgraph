/**
 * MindGraph top bar: add node and board status.
 */
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'

interface Props {
  t: TranslateNS<'mindgraph'>
  onAdd: () => void
}

export function MindGraphHeader({ t, onAdd }: Props) {
  return (
    <div className="mg-header">
      <div className="mg-header-title">{t('header.title')}</div>
      <div className="mg-header-actions">
        <button className="mg-btn" onClick={onAdd}>
          {t('header.addNode')}
        </button>
      </div>
    </div>
  )
}
