// P03 · Mi biblioteca. Todo se guarda en este dispositivo.
import { useEffect, useMemo, useState } from 'react'
import { collections as listCollections, duplicateRoll, exportJson, filterRolls, loadRolls, makeRoll, saveRolls, thumb, type SavedRoll } from '../lib/library'
import { formula } from '../lib/dice'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { RollForm, type RollDraft } from './RollForm'

type Tab = 'rolls' | 'dice'
type Modal = { kind: 'new' } | { kind: 'edit'; roll: SavedRoll } | { kind: 'menu'; roll: SavedRoll } | { kind: 'delete'; roll: SavedRoll } | { kind: 'pack' }

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function fileName(s: string) {
  return (s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tirada') + '.json'
}

export function Library({ onPlay }: { onPlay: (r: SavedRoll) => void }) {
  const [rolls, setRolls] = useState<SavedRoll[]>(() => loadRolls())
  const [query, setQuery] = useState('')
  const [col, setCol] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('rolls')
  const [modal, setModal] = useState<Modal | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => { setSaveFailed(!saveRolls(rolls)) }, [rolls])

  const cols = useMemo(() => listCollections(rolls), [rolls])
  useEffect(() => { if (col !== null && !cols.includes(col)) setCol(null) }, [cols, col])
  const shown = useMemo(() => filterRolls(rolls, query, col), [rolls, query, col])
  const close = () => setModal(null)

  const create = (d: RollDraft) => { setRolls((rs) => [makeRoll(d), ...rs]); close() }
  const update = (id: string, d: RollDraft) => {
    setRolls((rs) => rs.map((r) => r.id === id ? { ...r, ...makeRoll(d), id: r.id, createdAt: r.createdAt } : r))
    close()
  }

  const empty = rolls.length === 0

  return (
    <section className="screen library">
      <header className="hd">
        <h1>Mi biblioteca</h1>
        <button className="pill icon-pill" onClick={() => setModal({ kind: 'pack' })}><Icon name="down" size={18} />Importar</button>
      </header>

      {saveFailed && <div className="error" role="alert">No se ha podido guardar en este dispositivo. Libera espacio o exporta tus tiradas para no perderlas.</div>}

      {tab === 'rolls' && empty ? (
        <div className="empty-lib">
          <div className="ill" aria-hidden="true">
            <DieIcon kind="d20" size={64} filled /><DieIcon kind="d6" size={52} filled /><DieIcon kind="d8" size={56} filled /><DieIcon kind="custom" size={48} filled />
          </div>
          <h2>Tu biblioteca está vacía</h2>
          <p>Guarda aquí las tiradas y los dados de tus juegos. Todo se queda en este dispositivo.</p>
          <button className="btn-primary wide" onClick={() => setModal({ kind: 'new' })}>Crear mi primera tirada</button>
          <button className="btn2 wide" onClick={() => setModal({ kind: 'pack' })}>Importar un pack (.json)</button>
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
                      {t && <DieIcon kind={t.type} size={38} filled label={t.type === 'd10' || t.type === 'd100' ? undefined : t.type.slice(1)} />}
                      {t && <span className="tbadge">×{t.count}</span>}
                    </span>
                    <button className="card-main" onClick={() => setModal({ kind: 'edit', roll: r })}>
                      <b>{r.name}</b>
                      <span>{formula(r.pool, r.modifier)}{r.collection && ` · ${r.collection}`}</span>
                    </button>
                    <button className="ib" onClick={() => onPlay(r)} aria-label={`Tirar ${r.name}`}><Icon name="play" /></button>
                    <button className="ib" onClick={() => setModal({ kind: 'menu', roll: r })} aria-label={`Más opciones de ${r.name}`}><Icon name="more" /></button>
                  </li>
                )
              })}
              {shown.length === 0 && <li className="none">No hay tiradas que coincidan con «{query}».</li>}
            </ul>
          ) : (
            <p className="none">Aquí aparecerán los dados con símbolos o imágenes que crees. Llegan con el editor de dados.</p>
          )}

          <div className="foot">
            <button className="btn2" onClick={() => setModal({ kind: 'new' })}>Nueva tirada</button>
            <button className="btn2" disabled title="Llega con el editor de dados">Nuevo dado</button>
          </div>
        </>
      )}

      {modal?.kind === 'new' && <RollForm collections={cols} onSave={create} onClose={close} />}
      {modal?.kind === 'edit' && <RollForm initial={modal.roll} collections={cols} onSave={(d) => update(modal.roll.id, d)} onClose={close} />}
      {modal?.kind === 'menu' && (
        <Sheet title={modal.roll.name} onClose={close}>
          <div className="menu">
            <button onClick={() => { onPlay(modal.roll); close() }}><Icon name="play" />Usar</button>
            <button onClick={() => setModal({ kind: 'edit', roll: modal.roll })}><Icon name="edit" />Editar o mover de colección</button>
            <button onClick={() => { setRolls((rs) => [duplicateRoll(modal.roll), ...rs]); close() }}><Icon name="copy" />Duplicar</button>
            <button onClick={() => { download(fileName(modal.roll.name), exportJson([modal.roll])); close() }}><Icon name="up" />Exportar a JSON</button>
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
      {modal?.kind === 'pack' && (
        <Sheet title="Packs" onClose={close}>
          <p className="sheet-text">Un pack es un archivo .json con dados y tiradas de un juego. Lo puedes compartir con tu grupo fuera de la app y cada persona lo importa en su biblioteca.</p>
          <p className="sheet-text">Importar packs llega en el siguiente paso. Ya puedes exportar cualquier tirada desde su menú «···».</p>
          {rolls.length > 0 && <button className="btn2 wide" onClick={() => { download('mi-biblioteca.json', exportJson(rolls)); close() }}>Exportar toda mi biblioteca</button>}
        </Sheet>
      )}
    </section>
  )
}
