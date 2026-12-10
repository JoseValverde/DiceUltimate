import { useMemo, useState } from 'react'
import { QuickRoll, type RollRequest } from './screens/QuickRoll'
import { Library } from './screens/Library'
import { AdvancedRoll, type SaveDraft } from './screens/AdvancedRoll'
import { Icon, type IconName } from './components/Icon'
import { useLibrary } from './lib/useLibrary'
import { collections, makeRoll, type SavedRoll } from './lib/library'
import type { Spec } from './lib/advanced'

type Tab = 'tirar' | 'bib' | 'aj'
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'tirar', label: 'Tirar', icon: 'tirar' },
  { id: 'bib', label: 'Mi biblioteca', icon: 'bib' },
  { id: 'aj', label: 'Ajustes', icon: 'aj' },
]

/** P02 abierta: con qué tirada empieza y, si edita, cuál de la biblioteca. */
interface AdvancedState { spec: Spec; editing: SavedRoll | null; from: Tab; key: number }

export default function App() {
  const [tab, setTab] = useState<Tab>('tirar')
  const [request, setRequest] = useState<RollRequest | null>(null)
  const [advanced, setAdvanced] = useState<AdvancedState | null>(null)
  const { rolls, setRolls, saveFailed } = useLibrary()
  const cols = useMemo(() => collections(rolls), [rolls])

  const go = (t: Tab) => { setAdvanced(null); setTab(t) }
  const rollNow = (spec: Spec, name?: string) => { setRequest({ key: Date.now(), spec, name }); go('tirar') }
  const openAdvanced = (spec: Spec, editing: SavedRoll | null = null) => setAdvanced({ spec, editing, from: tab, key: Date.now() })

  const save = (d: SaveDraft) => {
    const editing = advanced?.editing
    if (editing) {
      setRolls((rs) => rs.map((r) => (r.id === editing.id ? { ...makeRoll(d), id: r.id, createdAt: r.createdAt } : r)))
    } else {
      setRolls((rs) => [makeRoll(d), ...rs])
    }
    go('bib')
  }

  return (
    <div className="app">
      <nav className="nav" aria-label="Secciones">
        <div className="brand">Dice! Rooms</div>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      <main className="main">
        {advanced ? (
          <AdvancedRoll key={advanced.key} initial={advanced.spec} editing={advanced.editing} collections={cols}
            onBack={() => go(advanced.from)} onRoll={rollNow} onSave={save} />
        ) : (
          <>
            {tab === 'tirar' && <QuickRoll request={request} onAdvanced={(spec) => openAdvanced(spec)} />}
            {tab === 'bib' && (
              <Library rolls={rolls} setRolls={setRolls} saveFailed={saveFailed}
                onPlay={(r) => rollNow(r.spec, r.name)}
                onEdit={(r) => openAdvanced(r.spec, r)}
                onNew={() => openAdvanced({ groups: [], modifier: 0 })} />
            )}
            {tab === 'aj' && (
              <section className="screen">
                <header className="hd"><h1>Ajustes</h1></header>
                <p className="soon">Themes, sonido, vibración e idioma. Llega en el siguiente paso.</p>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}
