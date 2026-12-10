// P12 · Ajustes y themes, con vista previa en vivo.
import { useState } from 'react'
import { FELTS, type Appearance, type RollMode, type Settings } from '../lib/settings'
import { playDiceSound, vibrate } from '../lib/feedback'
import { secureRandomInt } from '../lib/dice'
import { DieIcon } from '../components/DieIcon'
import { Switch } from '../components/DicePicker'
import { Sheet } from '../components/Sheet'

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

  const modes: { id: RollMode | '3d'; label: string }[] = [{ id: 'flat', label: 'Plano' }, { id: 'numbers', label: 'Solo números' }, { id: '3d', label: '3D (V2)' }]
  const looks: { id: Appearance; label: string }[] = [{ id: 'auto', label: 'Automático' }, { id: 'dark', label: 'Oscuro' }, { id: 'light', label: 'Claro' }]

  return (
    <section className="screen settings">
      <header className="hd"><h1>Ajustes</h1></header>

      <div className="area live" aria-live="polite">
        <span className="plabel">Vista previa en vivo</span>
        {settings.mode === 'flat' ? (
          <div className="live-row"><DieIcon kind="d20" size={56} filled label={value} /><span className="total small">{value}</span></div>
        ) : (
          <span className="total small">{value}</span>
        )}
        <button className="pill" onClick={test}>Tirada de prueba</button>
      </div>

      <div className="field">
        <span>Modo de tirada</span>
        <div className="seg" role="radiogroup" aria-label="Modo de tirada">
          {modes.map((m) => (
            <button key={m.id} role="radio" aria-checked={settings.mode === m.id} className={settings.mode === m.id ? 'on' : ''}
              disabled={m.id === '3d'} onClick={() => m.id !== '3d' && set({ mode: m.id })}>{m.label}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Apariencia</span>
        <div className="seg" role="radiogroup" aria-label="Apariencia">
          {looks.map((l) => (
            <button key={l.id} role="radio" aria-checked={settings.appearance === l.id} className={settings.appearance === l.id ? 'on' : ''} onClick={() => set({ appearance: l.id })}>{l.label}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Tapete</span>
        <div className="felts" role="radiogroup" aria-label="Tapete">
          {FELTS.map((f) => (
            <button key={f.id} role="radio" aria-checked={settings.felt === f.id} className={`felt felt-${f.id} ${settings.felt === f.id ? 'sel' : ''}`} onClick={() => set({ felt: f.id })}>
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      <Switch label="Sonido" checked={settings.sound} onChange={(sound) => set({ sound })} />
      <Switch label="Vibración" checked={settings.vibration} onChange={(vibration) => set({ vibration })} />

      <div className="links">
        <label className="linkrow">
          <span>Idioma</span>
          <select value={settings.language} disabled aria-describedby="lang-note"><option value="es">Español</option></select>
        </label>
        <p id="lang-note" className="hint">Inglés, francés, alemán y portugués llegarán antes de publicar.</p>
        <button className="linkrow" onClick={onRemoveAds}>
          <span>Quitar anuncios</span><em>{adFree ? 'Ya los has quitado' : 'Pago único'}</em>
        </button>
        <button className="linkrow" onClick={onExportAll} disabled={!hasData}>
          <span>Copia de seguridad</span><em>{hasData ? 'Exportar todo a JSON' : 'Nada que exportar aún'}</em>
        </button>
        <button className="linkrow" onClick={() => setAbout(true)}><span>Acerca de · Privacidad</span></button>
      </div>

      {about && (
        <Sheet title="Acerca de Dice! Rooms" onClose={() => setAbout(false)}>
          <p className="sheet-text">Tiradas configurables para rol, wargames y juegos de mesa. Versión 0.1.</p>
          <p className="sheet-text"><b>Privacidad:</b> no necesitas cuenta. Tus dados, tiradas y ajustes se guardan solo en este dispositivo. En las apps de iPhone y Android, los anuncios los sirve Google AdMob, que te pedirá permiso antes de usar datos para personalizarlos. Si quitas los anuncios, no hay ninguno. Para no perderlos al cambiar de móvil, haz una copia de seguridad.</p>
          <p className="sheet-text">Los resultados se generan con el generador aleatorio criptográfico del dispositivo.</p>
        </Sheet>
      )}
    </section>
  )
}
