import { useMemo, useState } from 'react'
import { tr, type MsgKey } from './i18n'
import { QuickRoll, type PickRequest, type RollRequest } from './screens/QuickRoll'
import { Library } from './screens/Library'
import { AdvancedRoll, type SaveDraft } from './screens/AdvancedRoll'
import { Icon, type IconName } from './components/Icon'
import { useLibrary } from './lib/useLibrary'
import { collections, makeRoll, type SavedRoll } from './lib/library'
import { group, type Spec } from './lib/advanced'
import { useDice } from './lib/useDice'
import { faceLabel, newDie, type CustomDie } from './lib/customDice'
import { DieEditor } from './screens/DieEditor'
import { ImportPack } from './screens/ImportPack'
import { SettingsScreen } from './screens/SettingsScreen'
import { useSettings } from './lib/useSettings'
import { exportJson } from './lib/library'
import { loadPurchase } from './lib/ads'
import { AdBanner } from './components/AdBanner'
import { RemoveAds } from './screens/RemoveAds'

type Tab = 'tirar' | 'bib' | 'aj'
const TABS: { id: Tab; label: MsgKey; icon: IconName }[] = [
  { id: 'tirar', label: 'nav.roll', icon: 'tirar' },
  { id: 'bib', label: 'nav.library', icon: 'bib' },
  { id: 'aj', label: 'nav.settings', icon: 'aj' },
]

/** P02 abierta: con qué tirada empieza y, si edita, cuál de la biblioteca. */
interface AdvancedState { spec: Spec; editing: SavedRoll | null; from: Tab; key: number }
interface EditorState { die: CustomDie; isNew: boolean; from: Tab; key: number }

export default function App() {
  const [tab, setTab] = useState<Tab>('tirar')
  const [request, setRequest] = useState<RollRequest | null>(null)
  const [pick, setPick] = useState<PickRequest | null>(null)
  const [advanced, setAdvanced] = useState<AdvancedState | null>(null)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [importing, setImporting] = useState(false)
  const { settings, setSettings } = useSettings()
  const [purchase] = useState(() => loadPurchase())
  const [removeAds, setRemoveAds] = useState(false)
  const [libTab, setLibTab] = useState<'rolls' | 'dice'>('rolls')
  const { rolls, setRolls, saveFailed } = useLibrary()
  const { dice, setDice, map: diceMap, saveFailed: diceSaveFailed } = useDice()
  const cols = useMemo(() => [...new Set([...collections(rolls), ...dice.map((d) => d.collection).filter(Boolean)])].sort((a, b) => a.localeCompare(b)), [rolls, dice])

  const go = (t: Tab) => { setAdvanced(null); setEditor(null); setImporting(false); setRemoveAds(false); setTab(t) }
  const rollNow = (spec: Spec, name?: string) => { setRequest({ key: Date.now(), spec, name }); go('tirar') }
  const openAdvanced = (spec: Spec, editing: SavedRoll | null = null) => setAdvanced({ spec, editing, from: tab, key: Date.now() })

  const openEditor = (die: CustomDie | null) => setEditor({ die: die ?? newDie(), isNew: !die, from: tab, key: Date.now() })
  const saveDie = (d: CustomDie) => {
    setDice((ds) => (ds.some((x) => x.id === d.id) ? ds.map((x) => (x.id === d.id ? d : x)) : [d, ...ds]))
    // Creado desde Tirar: vuelve a Tirar con el dado ya elegido.
    if (editor?.isNew && editor.from === 'tirar') { setPick({ key: Date.now(), dieId: d.id }); go('tirar'); return }
    setLibTab('dice')
    go('bib')
  }
  const rollDie = (d: CustomDie, count = 1) =>
    rollNow({ groups: [group('custom', count, { dieId: d.id, mode: d.faces.some((f) => faceLabel(f)) ? 'symbols' : 'sum' })], modifier: 0 }, d.name)

  const save = (d: SaveDraft) => {
    const editing = advanced?.editing
    if (editing) {
      setRolls((rs) => rs.map((r) => (r.id === editing.id ? { ...makeRoll(d), id: r.id, createdAt: r.createdAt } : r)))
    } else {
      setRolls((rs) => [makeRoll(d), ...rs])
    }
    setLibTab('rolls')
    go('bib')
  }

  // Solo en Tirar y Mi biblioteca, nunca en editores, importación ni compra.
  const showAd = !purchase.adFree && !removeAds && !importing && !editor && !advanced && tab !== 'aj'

  return (
    <div className={`app ${showAd ? 'with-ad' : ''}`}>
      <nav className="nav" aria-label={tr('nav.aria')}>
        <div className="brand">Dice! Rooms</div>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>
            <Icon name={t.icon} />
            <span>{tr(t.label)}</span>
          </button>
        ))}
      </nav>
      <main className="main">
        {removeAds ? (
          <RemoveAds adFree={purchase.adFree} onBack={() => setRemoveAds(false)} />
        ) : importing ? (
          <ImportPack collections={cols} onBack={() => go('bib')}
            onImported={(newDice, newRolls) => {
              setDice((ds) => [...newDice, ...ds])
              setRolls((rs) => [...newRolls, ...rs])
              setLibTab(newRolls.length ? 'rolls' : 'dice')
              go('bib')
            }} />
        ) : editor ? (
          <DieEditor key={editor.key} initial={editor.die} isNew={editor.isNew} collections={cols} onBack={() => go(editor.from)} onSave={saveDie} />
        ) : advanced ? (
          <AdvancedRoll key={advanced.key} initial={advanced.spec} editing={advanced.editing} collections={cols} dice={diceMap}
            onBack={() => go(advanced.from)} onRoll={rollNow} onSave={save} />
        ) : (
          <>
            {tab === 'tirar' && <QuickRoll request={request} pick={pick} onAdvanced={(spec) => openAdvanced(spec)} dice={diceMap} diceList={dice} onNewDie={() => openEditor(null)} settings={settings} />}
            {tab === 'bib' && (
              <Library key={libTab} initialTab={libTab} rolls={rolls} setRolls={setRolls} dice={dice} setDice={setDice} diceMap={diceMap} saveFailed={saveFailed || diceSaveFailed}
                onImport={() => setImporting(true)} onNewDie={() => openEditor(null)} onEditDie={(d) => openEditor(d)} onPlayDie={(d) => rollDie(d)}
                onPlay={(r) => rollNow(r.spec, r.name)}
                onEdit={(r) => openAdvanced(r.spec, r)}
                onNew={() => openAdvanced({ groups: [], modifier: 0 })} />
            )}
            {tab === 'aj' && (
              <SettingsScreen settings={settings} onChange={setSettings} adFree={purchase.adFree} onRemoveAds={() => setRemoveAds(true)} hasData={rolls.length + dice.length > 0}
                onExportAll={() => {
                  const url = URL.createObjectURL(new Blob([exportJson(rolls, dice)], { type: 'application/json' }))
                  const a = Object.assign(document.createElement('a'), { href: url, download: `dice-rooms-backup-${new Date().toISOString().slice(0, 10)}.json` })
                  a.click()
                  setTimeout(() => URL.revokeObjectURL(url), 1000)
                }} />
            )}
          </>
        )}
      </main>
      {showAd && <AdBanner onRemoveAds={() => setRemoveAds(true)} />}
    </div>
  )
}
