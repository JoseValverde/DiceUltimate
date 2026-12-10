// P02 · Tirada avanzada: grupos de dados con reglas, vista previa en lenguaje claro.
import { useState } from 'react'
import { DIE_TYPES, MAX_DICE_PER_TYPE, type DieType } from '../lib/dice'
import { MAX_GROUPS, describe, group, groupSides, normalizeGroup, ruleText, type DiceMap, type Group, type Mode, type Spec } from '../lib/advanced'
import { FaceView } from '../components/FaceView'
import { COLLECTION_MAX, NAME_MAX, type SavedRoll } from '../lib/library'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { ModifierRow, Stepper, Switch } from '../components/DicePicker'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'

export interface SaveDraft { name: string; collection: string; spec: Spec }

const CUSTOM_MODES: { id: Mode; label: string }[] = [
  { id: 'symbols', label: 'Contar símbolos' },
  { id: 'sum', label: 'Sumar valores' },
]

const MODES: { id: Mode; label: string }[] = [
  { id: 'sum', label: 'Sumar' },
  { id: 'high', label: 'Mayores' },
  { id: 'low', label: 'Menores' },
  { id: 'successes', label: 'Éxitos' },
]

function groupTitle(g: Group, dice: DiceMap): string {
  if (g.type !== 'custom') return `${g.count}${g.type}`
  return `${g.count} × ${(g.dieId && dice[g.dieId]?.name) || 'dado borrado'}`
}

function GroupIcons({ g, size }: { g: Group; size: number }) {
  return (
    <span className="gicons">
      {Array.from({ length: Math.min(g.count, 2) }, (_, i) => <DieIcon key={i} kind={g.type} size={size} filled />)}
    </span>
  )
}

function GroupSheet({ initial, isNew, dice, onDone, onClose }: { initial: Group; isNew: boolean; dice: DiceMap; onDone: (g: Group) => void; onClose: () => void }) {
  const [g, setG] = useState<Group>(initial)
  const set = (patch: Partial<Group>) => setG((cur) => normalizeGroup({ ...cur, ...patch }, dice))
  const myDice = Object.values(dice).sort((a, b) => a.name.localeCompare(b.name))
  const custom = g.type === 'custom'
  const sides = groupSides(g, dice)
  const setMode = (mode: Mode) => set({ mode, n: mode === 'successes' ? Math.ceil(sides / 2) + (sides > 2 ? 1 : 0) : 1 })
  const pickCustom = () => set({ type: 'custom', dieId: g.dieId ?? myDice[0]?.id, mode: 'symbols' })
  const ready = !custom || (g.dieId !== undefined && !!dice[g.dieId])
  return (
    <Sheet title={isNew ? 'Añadir grupo de dados' : 'Editar grupo'} onClose={onClose}>
      <div className="field">
        <span>Tipo de dado</span>
        <div className="typerow" role="radiogroup" aria-label="Tipo de dado">
          {DIE_TYPES.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={g.type === t} className={`typebtn ${g.type === t ? 'sel' : ''}`}
              style={{ ['--c' as string]: DIE_COLOR[t] }} onClick={() => set({ type: t as DieType, dieId: undefined, mode: 'sum' })}>
              <DieIcon kind={t} size={28} filled={g.type === t} />
              <span>{t}</span>
            </button>
          ))}
          <button type="button" role="radio" aria-checked={custom} className={`typebtn ${custom ? 'sel' : ''}`} style={{ ['--c' as string]: DIE_COLOR.custom }}
            onClick={pickCustom} disabled={myDice.length === 0} title={myDice.length ? undefined : 'Crea antes un dado en Mi biblioteca'}>
            <DieIcon kind="custom" size={28} filled={custom} />
            <span>Mi dado</span>
          </button>
        </div>
        {myDice.length === 0 && <em className="hint">Para usar «Mi dado», crea antes un dado en Mi biblioteca.</em>}
      </div>
      {custom && (
        <div className="field">
          <span>¿Qué dado?</span>
          <div className="dielist" role="radiogroup" aria-label="Mis dados">
            {myDice.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={g.dieId === d.id} className={`dieopt ${g.dieId === d.id ? 'sel' : ''}`} onClick={() => set({ dieId: d.id })}>
                <span className="dfaces">{d.faces.slice(0, 3).map((f, i) => <FaceView key={i} face={f} size={26} />)}</span>
                <span className="dname">{d.name}</span>
                <span className="dmeta">{d.faces.length} caras</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <Stepper label="Cantidad" value={g.count} min={1} max={MAX_DICE_PER_TYPE} onChange={(count) => set({ count })} />
      <div className="field">
        <span>Regla</span>
        <div className="chips wrap" role="radiogroup" aria-label="Regla">
          {(custom ? CUSTOM_MODES : MODES).map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={g.mode === m.id} className={`chip ${g.mode === m.id ? 'on' : ''}`} onClick={() => setMode(m.id)}>{m.label}</button>
          ))}
        </div>
      </div>
      {(g.mode === 'high' || g.mode === 'low') && (
        <Stepper label={g.mode === 'high' ? 'Quedarse con los mayores' : 'Quedarse con los menores'} value={g.n} min={1} max={g.count} onChange={(n) => set({ n })} />
      )}
      {g.mode === 'successes' && <Stepper label="Éxito con" value={g.n} min={1} max={sides} onChange={(n) => set({ n })} format={(n) => `≥ ${n}`} />}
      {!custom && sides > 2 && (
        <Switch label={`Repetir los dados bajos (una vez)`} checked={g.reroll > 0} onChange={(on) => set({ reroll: on ? 1 : 0 })} />
      )}
      {!custom && g.reroll > 0 && <Stepper label="Repetir los" value={g.reroll} min={1} max={sides - 1} onChange={(reroll) => set({ reroll })} format={(n) => `≤ ${n}`} />}
      {!custom && <Switch label={`Explotan: con ${sides} se tira otro y se suma`} checked={g.explode} onChange={(explode) => set({ explode })} />}
      <p className="sheet-text small">{ruleText(g)}</p>
      <div className="actions">
        <button type="button" className="btn2" onClick={onClose}>Cancelar</button>
        <button type="button" className="btn-primary" disabled={!ready} onClick={() => onDone(g)}>{isNew ? 'Añadir' : 'Listo'}</button>
      </div>
    </Sheet>
  )
}

function SaveSheet({ name: initialName, collection: initialCol, collections, onSave, onClose }: {
  name: string; collection: string; collections: string[]; onSave: (name: string, collection: string) => void; onClose: () => void
}) {
  const [name, setName] = useState(initialName)
  const [collection, setCollection] = useState(initialCol)
  const [tried, setTried] = useState(false)
  const err = !name.trim()
  return (
    <Sheet title="Guardar en Mi biblioteca" onClose={onClose}>
      <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); setTried(true); if (!err) onSave(name, collection) }}>
        <label className="field">
          <span>Nombre</span>
          <input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Ataque con espada" aria-invalid={tried && err} autoFocus />
          {tried && err && <em className="ferr">Ponle un nombre, por ejemplo «Ataque con espada».</em>}
        </label>
        <label className="field">
          <span>Colección <i>(opcional)</i></span>
          <input value={collection} maxLength={COLLECTION_MAX} onChange={(e) => setCollection(e.target.value)} placeholder="Mi campaña" list="collections" />
          <datalist id="collections">{collections.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <div className="actions">
          <button type="button" className="btn2" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary">Guardar</button>
        </div>
      </form>
    </Sheet>
  )
}

export function AdvancedRoll({ initial, editing, collections, dice, onBack, onRoll, onSave }: {
  initial: Spec
  dice: DiceMap
  editing?: SavedRoll | null
  collections: string[]
  onBack: () => void
  onRoll: (spec: Spec, name?: string) => void
  onSave: (draft: SaveDraft) => void
}) {
  const [name, setName] = useState(editing?.name ?? '')
  const [groups, setGroups] = useState<Group[]>(initial.groups)
  const [modifier, setModifier] = useState(initial.modifier)
  const [sheet, setSheet] = useState<{ kind: 'group'; index: number | null } | { kind: 'save' } | null>(null)
  const spec: Spec = { groups, modifier }
  const empty = groups.length === 0

  const putGroup = (g: Group, index: number | null) => {
    setGroups((gs) => (index === null ? [...gs, g] : gs.map((x, i) => (i === index ? g : x))))
    setSheet(null)
  }

  return (
    <section className="screen advanced">
      <header className="hd start">
        <button className="qb" onClick={onBack} aria-label="Volver"><Icon name="back" /></button>
        <h1>{editing ? 'Editar tirada' : 'Tirada avanzada'}</h1>
      </header>

      <label className="search plain">
        <input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Nombre (opcional), p. ej. Ataque con espada" aria-label="Nombre de la tirada" />
      </label>

      <ul className="groups">
        {groups.map((g, i) => (
          <li key={i} className="grp" style={{ ['--c' as string]: DIE_COLOR[g.type] }}>
            <div className="gh">
              <GroupIcons g={g} size={34} />
              <b>{groupTitle(g, dice)}</b>
              <span className="ga">
                <button className="ib" onClick={() => setSheet({ kind: 'group', index: i })} aria-label={`Editar grupo ${groupTitle(g, dice)}`}><Icon name="edit" size={20} /></button>
                <button className="ib" onClick={() => setGroups((gs) => gs.filter((_, j) => j !== i))} aria-label={`Quitar grupo ${groupTitle(g, dice)}`}><Icon name="x" size={20} /></button>
              </span>
            </div>
            <button className="rulebtn" onClick={() => setSheet({ kind: 'group', index: i })}>
              <span>{ruleText(g)}</span><Icon name="edit" size={16} />
            </button>
          </li>
        ))}
      </ul>

      {groups.length < MAX_GROUPS && (
        <button className="addgrp" onClick={() => setSheet({ kind: 'group', index: null })}><Icon name="plus" size={20} />Añadir grupo de dados</button>
      )}

      <ModifierRow label="Modificador total" value={modifier} onChange={setModifier} />

      <div className="preview" aria-live="polite">
        <span className="plabel">Vista previa</span>
        <p>{describe(spec, dice)}</p>
      </div>

      <div className="actions sticky">
        <button className="btn2" disabled={empty} onClick={() => setSheet({ kind: 'save' })}>Guardar</button>
        <button className="btn-primary" disabled={empty} onClick={() => onRoll(spec, name.trim() || undefined)}>Tirar ahora</button>
      </div>

      {sheet?.kind === 'group' && (
        <GroupSheet
          initial={sheet.index === null ? group('d6') : groups[sheet.index]}
          isNew={sheet.index === null}
          dice={dice}
          onDone={(g) => putGroup(g, sheet.index)}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet?.kind === 'save' && (
        <SaveSheet name={name} collection={editing?.collection ?? ''} collections={collections}
          onClose={() => setSheet(null)}
          onSave={(n, c) => { setSheet(null); onSave({ name: n, collection: c, spec }) }} />
      )}
    </section>
  )
}
