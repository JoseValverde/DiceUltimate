// Crear o editar una tirada guardada. Versión sencilla hasta que llegue P02 Tirada avanzada.
import { useState } from 'react'
import { COLLECTION_MAX, NAME_MAX, type SavedRoll } from '../lib/library'
import { diceCount, formula, type Pool } from '../lib/dice'
import { DicePicker, ModifierRow } from '../components/DicePicker'
import { Sheet } from '../components/Sheet'

export interface RollDraft { name: string; collection: string; pool: Pool; modifier: number }

export function RollForm({ initial, collections, onSave, onClose }: {
  initial?: SavedRoll
  collections: string[]
  onSave: (d: RollDraft) => void
  onClose: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [collection, setCollection] = useState(initial?.collection ?? '')
  const [pool, setPool] = useState<Pool>(initial?.pool ?? {})
  const [modifier, setModifier] = useState(initial?.modifier ?? 0)
  const [tried, setTried] = useState(false)

  const nameErr = !name.trim() ? 'Ponle un nombre, por ejemplo «Ataque con espada».' : ''
  const diceErr = diceCount(pool) === 0 ? 'Añade al menos un dado.' : ''

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (nameErr || diceErr) return
    onSave({ name, collection, pool, modifier })
  }

  return (
    <Sheet title={initial ? 'Editar tirada' : 'Nueva tirada'} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          <span>Nombre</span>
          <input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Ataque con espada"
            aria-invalid={tried && !!nameErr} autoFocus />
          {tried && nameErr && <em className="ferr">{nameErr}</em>}
        </label>
        <label className="field">
          <span>Colección <i>(opcional)</i></span>
          <input value={collection} maxLength={COLLECTION_MAX} onChange={(e) => setCollection(e.target.value)} placeholder="Mi campaña" list="collections" />
          <datalist id="collections">{collections.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <div className="field">
          <span>Dados {diceCount(pool) > 0 && <i>· {formula(pool, modifier)}</i>}</span>
          <DicePicker pool={pool} onChange={setPool} showCustom={false} />
          {tried && diceErr && <em className="ferr">{diceErr}</em>}
        </div>
        <ModifierRow value={modifier} onChange={setModifier} />
        <div className="actions">
          <button type="button" className="btn2" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary">Guardar</button>
        </div>
      </form>
    </Sheet>
  )
}
