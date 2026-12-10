// P03 · Mi biblioteca. Todo se guarda en este dispositivo.
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { collections as listCollections, duplicateRoll, exportJson, filterRolls, thumb, type SavedRoll } from '../lib/library'
import { specFormula, type DiceMap } from '../lib/advanced'
import { duplicateDie, filterDice, type CustomDie } from '../lib/customDice'
import { FaceView } from '../components/FaceView'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { tr, trn } from '../i18n'

type Tab = 'rolls' | 'dice'
type Modal = { kind: 'dmenu'; die: CustomDie } | { kind: 'ddelete'; die: CustomDie } | { kind: 'menu'; roll: SavedRoll } | { kind: 'delete'; roll: SavedRoll } | { kind: 'pack' }

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function fileName(s: string) {
  return (s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || tr('lib.defaultFile')) + '.json'
}

export function Library({ initialTab = 'rolls', rolls, setRolls, dice, setDice, diceMap, saveFailed, onPlay, onEdit, onNew, onNewDie, onImport, onEditDie, onPlayDie }: {
  initialTab?: 'rolls' | 'dice'
  rolls: SavedRoll[]
  setRolls: Dispatch<SetStateAction<SavedRoll[]>>
  dice: CustomDie[]
  setDice: Dispatch<SetStateAction<CustomDie[]>>
  diceMap: DiceMap
  saveFailed: boolean
  onPlay: (r: SavedRoll) => void
  onEdit: (r: SavedRoll) => void
  onNew: () => void
  onNewDie: () => void
  onImport: () => void
  onEditDie: (d: CustomDie) => void
  onPlayDie: (d: CustomDie) => void
}) {
  const [query, setQuery] = useState('')
  const [col, setCol] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>(initialTab)
  const [modal, setModal] = useState<Modal | null>(null)

  const cols = useMemo(() => [...new Set([...listCollections(rolls), ...dice.map((d) => d.collection).filter(Boolean)])].sort((a, b) => a.localeCompare(b)), [rolls, dice])
  useEffect(() => { if (col !== null && !cols.includes(col)) setCol(null) }, [cols, col])
  const shown = useMemo(() => filterRolls(rolls, query, col, diceMap), [rolls, query, col, diceMap])
  const shownDice = useMemo(() => filterDice(dice, query, col), [dice, query, col])
  const usedIn = (d: CustomDie) => rolls.filter((r) => r.spec.groups.some((g) => g.dieId === d.id)).length
  const close = () => setModal(null)


  const empty = rolls.length === 0 && dice.length === 0

  return (
    <section className="screen library">
      <header className="hd">
        <h1>{tr('lib.title')}</h1>
        <button className="pill icon-pill" onClick={onImport}><Icon name="down" size={18} />{tr('lib.import')}</button>
      </header>

      {saveFailed && <div className="error" role="alert">{tr('lib.saveFailed')}</div>}

      {empty ? (
        <div className="empty-lib">
          <div className="ill" aria-hidden="true">
            <DieIcon kind="d20" size={64} filled /><DieIcon kind="d6" size={52} filled /><DieIcon kind="d8" size={56} filled /><DieIcon kind="custom" size={48} filled />
          </div>
          <h2>{tr('lib.emptyTitle')}</h2>
          <p>{tr('lib.emptyText')}</p>
          <button className="btn-primary wide" onClick={() => onNew()}>{tr('lib.createFirstRoll')}</button>
          <button className="btn2 wide" onClick={onNewDie}>{tr('quick.createFirstDie')}</button>
          <button className="btn2 wide" onClick={onImport}>{tr('lib.importPack')}</button>
          <button className="link" onClick={() => setModal({ kind: 'pack' })}>{tr('lib.whatIsPack')}</button>
        </div>
      ) : (
        <>
          <label className="search">
            <Icon name="search" size={20} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr('lib.search')} aria-label={tr('lib.searchAria')} />
          </label>

          {cols.length > 0 && (
            <div className="chips" role="group" aria-label={tr('lib.collections')}>
              <button className={`chip ${col === null ? 'on' : ''}`} aria-pressed={col === null} onClick={() => setCol(null)}>{tr('lib.all')}</button>
              {cols.map((c) => <button key={c} className={`chip ${col === c ? 'on' : ''}`} aria-pressed={col === c} onClick={() => setCol(c)}>{c}</button>)}
            </div>
          )}

          <div className="seg" role="tablist">
            <button role="tab" aria-selected={tab === 'rolls'} className={tab === 'rolls' ? 'on' : ''} onClick={() => setTab('rolls')}>{tr('lib.rolls')}</button>
            <button role="tab" aria-selected={tab === 'dice'} className={tab === 'dice' ? 'on' : ''} onClick={() => setTab('dice')}>{tr('lib.dice')}</button>
          </div>

          {tab === 'rolls' ? (
            <ul className="list">
              {shown.map((r) => {
                const t = thumb(r)
                return (
                  <li key={r.id} className="card">
                    <span className="thumb" style={{ ['--c' as string]: t ? DIE_COLOR[t.type] : undefined }}>
                      {t && <DieIcon kind={t.type} size={38} filled label={t.type === 'd10' || t.type === 'd100' || t.type === 'custom' ? undefined : t.type.slice(1)} />}
                      {t && <span className="tbadge">×{t.count}</span>}
                    </span>
                    <button className="card-main" onClick={() => onEdit(r)}>
                      <b>{r.name}</b>
                      <span>{specFormula(r.spec, diceMap)}{r.collection && ` · ${r.collection}`}</span>
                    </button>
                    <button className="ib" onClick={() => onPlay(r)} aria-label={tr('lib.roll', { name: r.name })}><Icon name="play" /></button>
                    <button className="ib" onClick={() => setModal({ kind: 'menu', roll: r })} aria-label={tr('lib.more', { name: r.name })}><Icon name="more" /></button>
                  </li>
                )
              })}
              {shown.length === 0 && <li className="none">{rolls.length === 0 ? tr('lib.noRolls') : tr('lib.noMatchRolls', { q: query })}</li>}
            </ul>
          ) : (
            <ul className="list">
              {shownDice.map((d) => (
                <li key={d.id} className="card">
                  <span className="thumb"><FaceView face={d.faces.find((f) => f.kind !== 'blank') ?? d.faces[0]} size={40} filled /></span>
                  <button className="card-main" onClick={() => onEditDie(d)}>
                    <b>{d.name}</b>
                    <span>{trn('faces', d.faces.length)}{d.collection && ` · ${d.collection}`}</span>
                  </button>
                  <button className="ib" onClick={() => onPlayDie(d)} aria-label={tr('lib.roll', { name: d.name })}><Icon name="play" /></button>
                  <button className="ib" onClick={() => setModal({ kind: 'dmenu', die: d })} aria-label={tr('lib.more', { name: d.name })}><Icon name="more" /></button>
                </li>
              ))}
              {shownDice.length === 0 && (
                <li className="none">{dice.length === 0 ? tr('lib.noDice') : tr('lib.noMatchDice', { q: query })}</li>
              )}
            </ul>
          )}

          <div className="foot">
            <button className="btn2" onClick={() => onNew()}>{tr('lib.newRoll')}</button>
            <button className="btn2" onClick={onNewDie}>{tr('lib.newDie')}</button>
          </div>
        </>
      )}

      {modal?.kind === 'menu' && (
        <Sheet title={modal.roll.name} onClose={close}>
          <div className="menu">
            <button onClick={() => { onPlay(modal.roll); close() }}><Icon name="play" />{tr('lib.use')}</button>
            <button onClick={() => { close(); onEdit(modal.roll) }}><Icon name="edit" />{tr('lib.edit')}</button>
            <button onClick={() => { setRolls((rs) => [duplicateRoll(modal.roll), ...rs]); close() }}><Icon name="copy" />{tr('lib.duplicate')}</button>
            <button onClick={() => { download(fileName(modal.roll.name), exportJson([modal.roll], dice.filter((d) => modal.roll.spec.groups.some((g) => g.dieId === d.id)))); close() }}><Icon name="up" />{tr('lib.export')}</button>
            <button className="danger" onClick={() => setModal({ kind: 'delete', roll: modal.roll })}><Icon name="trash" />{tr('common.delete')}</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'delete' && (
        <Sheet title={tr('lib.deleteRollQ')} onClose={close}>
          <p className="sheet-text">{tr('common.cannotUndo', { name: modal.roll.name })}</p>
          <div className="actions">
            <button className="btn2" onClick={close}>{tr('common.cancel')}</button>
            <button className="btn-danger" onClick={() => { setRolls((rs) => rs.filter((r) => r.id !== modal.roll.id)); close() }}>{tr('common.delete')}</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'dmenu' && (
        <Sheet title={modal.die.name} onClose={close}>
          <div className="menu">
            <button onClick={() => { onPlayDie(modal.die); close() }}><Icon name="play" />{tr('lib.rollIt')}</button>
            <button onClick={() => { close(); onEditDie(modal.die) }}><Icon name="edit" />{tr('lib.edit')}</button>
            <button onClick={() => { setDice((ds) => [duplicateDie(modal.die), ...ds]); close() }}><Icon name="copy" />{tr('lib.duplicate')}</button>
            <button onClick={() => { download(fileName(modal.die.name), exportJson([], [modal.die])); close() }}><Icon name="up" />{tr('lib.export')}</button>
            <button className="danger" onClick={() => setModal({ kind: 'ddelete', die: modal.die })}><Icon name="trash" />{tr('common.delete')}</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'ddelete' && (
        <Sheet title={tr('lib.deleteDieQ')} onClose={close}>
          <p className="sheet-text">{tr('common.cannotUndo', { name: modal.die.name })}</p>
          {usedIn(modal.die) > 0 && <p className="sheet-text">{trn('lib.usedIn', usedIn(modal.die))}</p>}
          <div className="actions">
            <button className="btn2" onClick={close}>{tr('common.cancel')}</button>
            <button className="btn-danger" onClick={() => { setDice((ds) => ds.filter((d) => d.id !== modal.die.id)); close() }}>{tr('common.delete')}</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'pack' && (
        <Sheet title={tr('lib.packs')} onClose={close}>
          <p className="sheet-text">{tr('lib.packText')}</p>
          <p className="sheet-text">{tr('lib.packShare')}</p>
          <button className="btn-primary wide" onClick={() => { close(); onImport() }}>{tr('lib.importAPack')}</button>
          {!empty && <button className="btn2 wide" onClick={() => { download('dice-rooms-library.json', exportJson(rolls, dice)); close() }}>{tr('lib.exportAll')}</button>}
        </Sheet>
      )}
    </section>
  )
}
