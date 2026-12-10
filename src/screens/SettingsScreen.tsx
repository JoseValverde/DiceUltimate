// P12 · Ajustes y themes, con vista previa en vivo.
import { useState } from 'react'
import { FELTS, type Appearance, type RollMode, type Settings } from '../lib/settings'
import { playDiceSound, vibrate } from '../lib/feedback'
import { secureRandomInt } from '../lib/dice'
import { DieIcon } from '../components/DieIcon'
import { Switch } from '../components/DicePicker'
import { Sheet } from '../components/Sheet'
import { LANGS, tr, type Lang, type MsgKey } from '../i18n'

export function SettingsScreen({ settings, onChange, onExportAll, hasData, adFree, onRemoveAds }: {
  settings: Settings
  adFree: boolean
  onRemoveAds: () => void
  onChange: (s: Settings) => void
  onExportAll: () => void
  hasData: boolean
}) {
  const [value, setValue] = useState(14)
  const [about, setAbout] = useState(false)
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch })

  const test = () => {
    setValue(secureRandomInt(20) + 1)
    playDiceSound(settings.sound, 2)
    vibrate(settings.vibration)
  }

  const modes: { id: RollMode | '3d'; label: MsgKey }[] = [{ id: 'flat', label: 'set.flat' }, { id: 'numbers', label: 'set.numbers' }, { id: '3d', label: 'set.3d' }]
  const looks: { id: Appearance; label: MsgKey }[] = [{ id: 'auto', label: 'set.auto' }, { id: 'dark', label: 'set.dark' }, { id: 'light', label: 'set.light' }]

  return (
    <section className="screen settings">
      <header className="hd"><h1>{tr('set.title')}</h1></header>

      <div className="area live" aria-live="polite">
        <span className="plabel">{tr('set.live')}</span>
        {settings.mode === 'flat' ? (
          <div className="live-row"><DieIcon kind="d20" size={56} filled label={value} /><span className="total small">{value}</span></div>
        ) : (
          <span className="total small">{value}</span>
        )}
        <button className="pill" onClick={test}>{tr('set.test')}</button>
      </div>

      <div className="field">
        <span>{tr('set.mode')}</span>
        <div className="seg" role="radiogroup" aria-label={tr('set.mode')}>
          {modes.map((m) => (
            <button key={m.id} role="radio" aria-checked={settings.mode === m.id} className={settings.mode === m.id ? 'on' : ''}
              disabled={m.id === '3d'} onClick={() => m.id !== '3d' && set({ mode: m.id })}>{tr(m.label)}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>{tr('set.look')}</span>
        <div className="seg" role="radiogroup" aria-label={tr('set.look')}>
          {looks.map((l) => (
            <button key={l.id} role="radio" aria-checked={settings.appearance === l.id} className={settings.appearance === l.id ? 'on' : ''} onClick={() => set({ appearance: l.id })}>{tr(l.label)}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>{tr('set.felt')}</span>
        <div className="felts" role="radiogroup" aria-label={tr('set.felt')}>
          {FELTS.map((f) => (
            <button key={f.id} role="radio" aria-checked={settings.felt === f.id} className={`felt felt-${f.id} ${settings.felt === f.id ? 'sel' : ''}`} onClick={() => set({ felt: f.id })}>
              <span>{tr(`felt.${f.id}` as MsgKey)}</span>
            </button>
          ))}
        </div>
      </div>

      <Switch label={tr('set.sound')} checked={settings.sound} onChange={(sound) => set({ sound })} />
      <Switch label={tr('set.vibration')} checked={settings.vibration} onChange={(vibration) => set({ vibration })} />

      <div className="links">
        <label className="linkrow">
          <span>{tr('set.lang')}</span>
          <select value={settings.language} onChange={(e) => set({ language: e.target.value as Lang })}>
            {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </label>
        <button className="linkrow" onClick={onRemoveAds}>
          <span>{tr('set.removeAds')}</span><em>{adFree ? tr('set.removed') : tr('ads.oneTime')}</em>
        </button>
        <button className="linkrow" onClick={onExportAll} disabled={!hasData}>
          <span>{tr('set.backup')}</span><em>{hasData ? tr('set.exportAll') : tr('set.nothing')}</em>
        </button>
        <button className="linkrow" onClick={() => setAbout(true)}><span>{tr('set.about')}</span></button>
      </div>

      {about && (
        <Sheet title={tr('set.aboutTitle')} onClose={() => setAbout(false)}>
          <p className="sheet-text">{tr('set.aboutText')}</p>
          <p className="sheet-text"><b>{tr('set.privacyLabel')}</b> {tr('set.privacy')}</p>
          <p className="sheet-text">{tr('set.random')}</p>
        </Sheet>
      )}
    </section>
  )
}
