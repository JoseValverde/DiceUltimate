// P03 · Mi biblioteca. Todo se guarda en este dispositivo.
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { collections as listCollections, duplicateRoll, exportJson, filterRolls, thumb, type SavedRoll } from '../lib/library'
import { specFormula, type DiceMap } from '../lib/advanced'
import { duplicateDie, filterDice, type CustomDie } from '../lib/customDice'
import { FaceView } from '../components/FaceView'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'

type Tab = 'rolls' | 'dice'
type Modal = { kind: 'dmenu'; die: CustomDie } | { kind: 'ddelete'; die: CustomDie } | { kind: 'menu'; roll: SavedRoll } | { kind: 'delete'; roll: SavedRoll } | { kind: 'pack' }

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function fileName(s: string) {
  return (s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tirada') + '.json'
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
        <h1>Mi biblioteca</h1>
        <button className="pill icon-pill" onClick={onImport}><Icon name="down" size={18} />Importar</button>
      </header>

      {saveFailed && <div className="error" role="alert">No se ha podido guardar en este dispositivo. Libera espacio o exporta tus tiradas para no perderlas.</div>}

      {empty ? (
        <div className="empty-lib">
          <div className="ill" aria-hidden="true">
            <DieIcon kind="d20" size={64} filled /><DieIcon kind="d6" size={52} filled /><DieIcon kind="d8" size={56} filled /><DieIcon kind="custom" size={48} filled />
          </div>
          <h2>Tu biblioteca está vacía</h2>
          <p>Guarda aquí las tiradas y los dados de tus juegos. Todo se queda en este dispositivo.</p>
          <button className="btn-primary wide" onClick={() => onNew()}>Crear mi primera tirada</button>
          <button className="btn2 wide" onClick={onNewDie}>Crear mi primer dado</button>
          <button className="btn2 wide" onClick={onImport}>Importar un pack (.json)</button>
          <button className="link" onClick={() => setModal({ kind: 'pack' })}>¿Qué es un pack?</button>
        </div>
      ) : (
        <>
          <label className="search">
            <Icon name="search" size={20} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar dados, tiradas o colecciones" aria-label="Buscar" />
          </label>

          {cols.length > 0 && (
            <div className="chips" role="group" aria-label="Colecciones">
              <button className={`chip ${col === null ? 'on' : ''}`} aria-pressed={col === null} onClick={() => setCol(null)}>Todas</button>
              {cols.map((c) => <button key={c} className={`chip ${col === c ? 'on' : ''}`} aria-pressed={col === c} onClick={() => setCol(c)}>{c}</button>)}
            </div>
          )}

          <div className="seg" role="tablist">
            <button role="tab" aria-selected={tab === 'rolls'} className={tab === 'rolls' ? 'on' : ''} onClick={() => setTab('rolls')}>Tiradas</button>
            <button role="tab" aria-selected={tab === 'dice'} className={tab === 'dice' ? 'on' : ''} onClick={() => setTab('dice')}>Dados</button>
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
                    <button className="ib" onClick={() => onPlay(r)} aria-label={`Tirar ${r.name}`}><Icon name="play" /></button>
                    <button className="ib" onClick={() => setModal({ kind: 'menu', roll: r })} aria-label={`Más opciones de ${r.name}`}><Icon name="more" /></button>
                  </li>
                )
              })}
              {shown.length === 0 && <li className="none">{rolls.length === 0 ? 'Aún no tienes tiradas guardadas.' : `No hay tiradas que coincidan con «${query}».`}</li>}
            </ul>
          ) : (
            <ul className="list">
              {shownDice.map((d) => (
                <li key={d.id} className="card">
                  <span className="thumb"><FaceView face={d.faces.find((f) => f.kind !== 'blank') ?? d.faces[0]} size={40} filled /></span>
                  <button className="card-main" onClick={() => onEditDie(d)}>
                    <b>{d.name}</b>
                    <span>{d.faces.length} caras{d.collection && ` · ${d.collection}`}</span>
                  </button>
                  <button className="ib" onClick={() => onPlayDie(d)} aria-label={`Tirar ${d.name}`}><Icon name="play" /></button>
                  <button className="ib" onClick={() => setModal({ kind: 'dmenu', die: d })} aria-label={`Más opciones de ${d.name}`}><Icon name="more" /></button>
                </li>
              ))}
              {shownDice.length === 0 && (
                <li className="none">{dice.length === 0 ? 'Aún no tienes dados propios. Crea uno con símbolos, números o tus propias imágenes.' : `No hay dados que coincidan con «${query}».`}</li>
              )}
            </ul>
          )}

          <div className="foot">
            <button className="btn2" onClick={() => onNew()}>Nueva tirada</button>
            <button className="btn2" onClick={onNewDie}>Nuevo dado</button>
          </div>
        </>
      )}

      {modal?.kind === 'menu' && (
        <Sheet title={modal.roll.name} onClose={close}>
          <div className="menu">
            <button onClick={() => { onPlay(modal.roll); close() }}><Icon name="play" />Usar</button>
            <button onClick={() => { close(); onEdit(modal.roll) }}><Icon name="edit" />Editar o mover de colección</button>
            <button onClick={() => { setRolls((rs) => [duplicateRoll(modal.roll), ...rs]); close() }}><Icon name="copy" />Duplicar</button>
            <button onClick={() => { download(fileName(modal.roll.name), exportJson([modal.roll], dice.filter((d) => modal.roll.spec.groups.some((g) => g.dieId === d.id)))); close() }}><Icon name="up" />Exportar a JSON</button>
            <button className="danger" onClick={() => setModal({ kind: 'delete', roll: modal.roll })}><Icon name="trash" />Borrar</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'delete' && (
        <Sheet title="¿Borrar esta tirada?" onClose={close}>
          <p className="sheet-text">«{modal.roll.name}» se borrará de este dispositivo. No se puede deshacer.</p>
          <div className="actions">
            <button className="btn2" onClick={close}>Cancelar</button>
            <button className="btn-danger" onClick={() => { setRolls((rs) => rs.filter((r) => r.id !== modal.roll.id)); close() }}>Borrar</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'dmenu' && (
        <Sheet title={modal.die.name} onClose={close}>
          <div className="menu">
            <button onClick={() => { onPlayDie(modal.die); close() }}><Icon name="play" />Tirar</button>
            <button onClick={() => { close(); onEditDie(modal.die) }}><Icon name="edit" />Editar o mover de colección</button>
            <button onClick={() => { setDice((ds) => [duplicateDie(modal.die), ...ds]); close() }}><Icon name="copy" />Duplicar</button>
            <button onClick={() => { download(fileName(modal.die.name), exportJson([], [modal.die])); close() }}><Icon name="up" />Exportar a JSON</button>
            <button className="danger" onClick={() => setModal({ kind: 'ddelete', die: modal.die })}><Icon name="trash" />Borrar</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'ddelete' && (
        <Sheet title="¿Borrar este dado?" onClose={close}>
          <p className="sheet-text">«{modal.die.name}» se borrará de este dispositivo. No se puede deshacer.</p>
          {usedIn(modal.die) > 0 && <p className="sheet-text">Lo usan {usedIn(modal.die)} {usedIn(modal.die) === 1 ? 'tirada guardada' : 'tiradas guardadas'}. Esas tiradas se quedarán sin este dado.</p>}
          <div className="actions">
            <button className="btn2" onClick={close}>Cancelar</button>
            <button className="btn-danger" onClick={() => { setDice((ds) => ds.filter((d) => d.id !== modal.die.id)); close() }}>Borrar</button>
          </div>
        </Sheet>
      )}
      {modal?.kind === 'pack' && (
        <Sheet title="Packs" onClose={close}>
          <p className="sheet-text">Un pack es un archivo .json con dados y tiradas de un juego. Lo puedes compartir con tu grupo fuera de la app y cada persona lo importa en su biblioteca.</p>
          <p className="sheet-text">Para compartir lo tuyo, exporta cualquier dado o tirada desde su menú «···».</p>
          <button className="btn-primary wide" onClick={() => { close(); onImport() }}>Importar un pack</button>
          {!empty && <button className="btn2 wide" onClick={() => { download('mi-biblioteca.json', exportJson(rolls, dice)); close() }}>Exportar toda mi biblioteca</button>}
        </Sheet>
      )}
    </section>
  )
}
