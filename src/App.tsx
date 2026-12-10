import { useState } from 'react'
import { QuickRoll } from './screens/QuickRoll'
import { Icon, type IconName } from './components/Icon'

type Tab = 'tirar' | 'bib' | 'aj'
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'tirar', label: 'Tirar', icon: 'tirar' },
  { id: 'bib', label: 'Mi biblioteca', icon: 'bib' },
  { id: 'aj', label: 'Ajustes', icon: 'aj' },
]

function Soon({ title, text }: { title: string; text: string }) {
  return (
    <section className="screen">
      <header className="hd"><h1>{title}</h1></header>
      <p className="soon">{text}</p>
    </section>
  )
}

export default function App() {
  const [tab, setTab] = useState<Tab>('tirar')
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
        {tab === 'tirar' && <QuickRoll />}
        {tab === 'bib' && <Soon title="Mi biblioteca" text="Aquí guardarás tus tiradas y tus dados. Llega en el siguiente paso." />}
        {tab === 'aj' && <Soon title="Ajustes" text="Themes, sonido, vibración e idioma. Llega en el siguiente paso." />}
      </main>
    </div>
  )
}
