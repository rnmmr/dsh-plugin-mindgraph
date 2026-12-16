/**
 * Help and Settings modals, built on the shared DSH Modal/Button primitives
 * so they follow the host theme automatically. Settings is deliberately slim:
 * the model is whatever the host has selected as the default (no API key
 * management — the host owns credentials). It only exposes the thinking
 * toggle and the default node width.
 */
import type { ReactNode } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'

interface Props {
  t: TranslateNS<'mindgraph'>
  helpOpen: boolean
  onCloseHelp: () => void
  settingsOpen: boolean
  onCloseSettings: () => void
  defaultWidth: number
  onChangeDefaultWidth: (w: number) => void
  askPrompt: string
  onChangeAskPrompt: (p: string) => void
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="mg-kbd">{children}</kbd>
}

export function MindGraphModals({
  t, helpOpen, onCloseHelp, settingsOpen, onCloseSettings, defaultWidth, onChangeDefaultWidth, askPrompt, onChangeAskPrompt,
}: Props) {
  return (
    <>
      <Modal
        open={helpOpen}
        onClose={onCloseHelp}
        title={t('help.title')}
        closeLabel={t('modal.close')}
        footer={<Button variant="primary" onClick={onCloseHelp}>{t('help.gotIt')}</Button>}
      >
        <div className="mg-help-items">
          <HelpItem number={1} title={t('help.askTitle')}>
            {t('help.askPrefix')}
          </HelpItem>
          <HelpItem number={2} title={t('help.modeTitle')}>
            {t('help.modeBody')}
          </HelpItem>
          <HelpItem number={3} title={t('help.deleteTitle')}>
            {t('help.deletePrefix')}<Kbd>{t('help.keyDelete')}</Kbd>{t('help.deleteOr')}<Kbd>{t('help.keyBackspace')}</Kbd>{t('help.deleteSuffix')}
          </HelpItem>
          <HelpItem number={4} title={t('help.manualTitle')}>
            {t('help.manualPrefix')}<strong className="mg-help-plus">+</strong>{t('help.manualSuffix')}
          </HelpItem>
          <HelpItem number={5} title={t('help.shortcutsTitle')}>
            {t('help.shortcutsBody')}
          </HelpItem>
        </div>
      </Modal>
      <Modal
        open={settingsOpen}
        onClose={onCloseSettings}
        title={t('settings.title')}
        closeLabel={t('modal.close')}
        footer={<Button variant="primary" onClick={onCloseSettings}>{t('settings.saveAndClose')}</Button>}
      >
        <div className="mg-settings-row">
          <div className="mg-settings-text">
            <div className="mg-settings-label">{t('settings.nodeWidth')}</div>
            <div className="mg-settings-desc">{t('settings.nodeWidthDesc')}</div>
          </div>
          <div className="mg-width-control">
            <input
              type="range"
              min={240}
              max={1200}
              step={10}
              value={defaultWidth}
              onChange={e => onChangeDefaultWidth(Number(e.target.value))}
              className="mg-width-range"
            />
            <span className="mg-width-value">{defaultWidth}{t('unit.px')}</span>
          </div>
        </div>
        <div className="mg-settings-row mg-settings-row-stack">
          <div className="mg-settings-text">
            <div className="mg-settings-label">{t('settings.prompt')}</div>
            <div className="mg-settings-desc">{t('settings.promptDesc')}</div>
          </div>
          <textarea
            className="mg-prompt-textarea"
            value={askPrompt}
            onChange={e => onChangeAskPrompt(e.target.value)}
            rows={6}
            placeholder={t('settings.promptPlaceholder')}
            spellCheck={false}
          />
        </div>
      </Modal>
    </>
  )
}

function HelpItem({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <div className="mg-help-item">
      <div className="mg-help-num">{number}</div>
      <div>
        <div className="mg-help-item-title">{title}</div>
        <p className="mg-help-item-body">{children}</p>
      </div>
    </div>
  )
}
