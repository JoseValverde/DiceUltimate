import { useState } from 'react'
import { QuickRoll, type RollRequest } from './screens/QuickRoll'
import { Library } from './screens/Library'
import { Icon, type IconName } from './components/Icon'

type Tab = 'tirar' | 'bib' | 'aj'
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'tirar', label: 'Tirar', icon: 'tirar' },
  { id: 'bib', label: 'Mi biblioteca', icon: 'bib' },
  { id: 'aj', label: 'Ajustes', icon: 'aj' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('tirar')
  const [request, setRequest] = useState<RollRequest | null>(null)
  return (
    <div className="app">
      <nav className="nav" aria-label="Secciones">
        <div className="brand">Dice! Rooms</div>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      <main className="main">
        {tab === 'tirar' && <QuickRoll request={request} />}
        {tab === 'bib' && (
          <Library onPlay={(r) => { setRequest({ key: Date.now(), pool: r.pool, modifier: r.modifier, name: r.name }); setTab('tirar') }} />
        )}
        {tab === 'aj' && (
          <section className="screen">
            <header className="hd"><h1>Ajustes</h1></header>
            <p className="soon">Themes, sonido, vibración e idioma. Llega en el siguiente paso.</p>
          </section>
        )}
      </main>
    </div>
  )
}
