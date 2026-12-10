// P04 · Editor de dado: caras con número, símbolo, gráfico propio o en blanco.
import { useRef, useState } from 'react'
import { DIE_NAME_MAX, FACE_LABEL_MAX, MAX_FACES, MIN_FACES, cleanDie, dieErrors, faceText, resizeFaces, type CustomDie, type Face, type FaceKind } from '../lib/customDice'
import { secureRandomInt } from '../lib/dice'
import { SYMBOLS } from '../lib/symbols'
import { prepareFaceImage } from '../lib/image'
import { FaceView, SymbolIcon } from '../components/FaceView'
import { Stepper } from '../components/DicePicker'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'

const KINDS: { id: FaceKind; label: string }[] = [
  { id: 'number', label: 'Número' },
  { id: 'symbol', label: 'Símbolo' },
  { id: 'image', label: 'Gráfico propio' },
  { id: 'blank', label: 'En blanco' },
]

function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

function SymbolSheet({ current, onPick, onClose }: { current?: string; onPick: (id: string) => void; onClose: () => void }) {
  return (
    <Sheet title="Elige un símbolo" onClose={onClose}>
      <div className="symgrid" role="radiogroup" aria-label="Símbolos">
        {SYMBOLS.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={current === s.id} className={`symbtn ${current === s.id ? 'sel' : ''}`} onClick={() => onPick(s.id)}>
            <SymbolIcon id={s.id} size={26} />
            <span>{s.label}</span>
          </button>
        ))}
      </div>
    </Sheet>
  )
}

export function DieEditor({ initial, isNew, collections, onBack, onSave }: {
  initial: CustomDie
  isNew: boolean
  collections: string[]
  onBack: () => void
  onSave: (d: CustomDie) => void
}) {
  const [die, setDie] = useState<CustomDie>(initial)
  const [preview, setPreview] = useState(0)
  const [testing, setTesting] = useState(false)
  const [symbolFor, setSymbolFor] = useState<number | null>(null)
  const [imgError, setImgError] = useState<{ face: number; msg: string } | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const fileInput = useRef<HTMLInputElement>(null)
  const fileFor = useRef<number>(0)

  const setFace = (i: number, patch: Partial<Face>) =>
    setDie((d) => ({ ...d, faces: d.faces.map((f, j) => (j === i ? { ...f, ...patch } : f)) }))

  const setKind = (i: number, kind: FaceKind) => {
    const f = die.faces[i]
    setFace(i, { kind, value: kind === 'number' ? f.value ?? i + 1 : f.value, symbol: kind === 'symbol' ? f.symbol ?? 'exito' : f.symbol })
    if (kind === 'image' && !f.image) pickImage(i)
  }

  const pickImage = (i: number) => { fileFor.current = i; fileInput.current?.click() }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const i = fileFor.current
    const r = await prepareFaceImage(file)
    if (r.ok) { setFace(i, { kind: 'image', image: r.dataUrl }); setImgError(null); setPreview(i) }
    else setImgError({ face: i, msg: r.error })
  }

  const testRoll = () => {
    const face = secureRandomInt(die.faces.length)
    if (prefersReducedMotion()) { setPreview(face); return }
    setTesting(true)
    window.setTimeout(() => { setPreview(face); setTesting(false); try { navigator.vibrate?.(20) } catch { /* sin vibración */ } }, 450)
  }

  const save = () => {
    const errs = dieErrors(die)
    setErrors(errs)
    if (!errs.length) onSave(cleanDie(die))
  }

  const shown = die.faces[Math.min(preview, die.faces.length - 1)]

  return (
    <section className="screen editor">
      <header className="hd start">
        <button className="qb" onClick={onBack} aria-label="Volver"><Icon name="back" /></button>
        <h1>{isNew ? 'Nuevo dado' : 'Editar dado'}</h1>
      </header>

      <label className="search plain">
        <input value={die.name} maxLength={DIE_NAME_MAX} onChange={(e) => setDie({ ...die, name: e.target.value })} placeholder="Nombre, p. ej. Dado de destino" aria-label="Nombre del dado" />
      </label>
      <label className="search plain">
        <input value={die.collection} maxLength={40} onChange={(e) => setDie({ ...die, collection: e.target.value })} placeholder="Colección (opcional), p. ej. Mi campaña" aria-label="Colección" list="die-collections" />
        <datalist id="die-collections">{collections.map((c) => <option key={c} value={c} />)}</datalist>
      </label>

      <Stepper label="Número de caras" value={die.faces.length} min={MIN_FACES} max={MAX_FACES} onChange={(n) => setDie({ ...die, faces: resizeFaces(die.faces, n) })} />

      <div className="area editor-preview" aria-live="polite">
        <span className={testing ? 'shake' : ''}><FaceView face={shown} size={96} filled /></span>
        <p className="formula">{testing ? 'Tirando…' : `Cara ${Math.min(preview, die.faces.length - 1) + 1}: ${faceText(shown)}`}</p>
        <button className="pill" onClick={testRoll} disabled={testing}>Tirar de prueba</button>
      </div>

      <h2 className="sub">Caras</h2>
      <ol className="faces">
        {die.faces.map((f, i) => (
          <li key={i} className={`facerow ${preview === i ? 'on' : ''}`}>
            <button className="fnum" onClick={() => setPreview(i)} aria-label={`Ver cara ${i + 1}`}>{i + 1}</button>
            <select value={f.kind} onChange={(e) => setKind(i, e.target.value as FaceKind)} aria-label={`Tipo de la cara ${i + 1}`}>
              {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>
            <div className="fval">
              {f.kind === 'number' && (
                <input type="number" inputMode="numeric" value={f.value ?? 0} onChange={(e) => setFace(i, { value: Math.max(-999, Math.min(999, Math.round(Number(e.target.value) || 0))) })}
                  aria-label={`Valor de la cara ${i + 1}`} />
              )}
              {f.kind === 'symbol' && (
                <button className="fpick" onClick={() => setSymbolFor(i)} aria-label={`Cambiar símbolo de la cara ${i + 1}: ${faceText(f)}`}>
                  {f.symbol && <SymbolIcon id={f.symbol} size={22} />}<span>{faceText(f)}</span>
                </button>
              )}
              {f.kind === 'image' && (
                <>
                  <button className="fpick img" onClick={() => pickImage(i)} aria-label={f.image ? `Cambiar imagen de la cara ${i + 1}` : `Elegir imagen para la cara ${i + 1}`}>
                    {f.image ? <img src={f.image} alt="" width={28} height={28} /> : <Icon name="up" size={18} />}
                  </button>
                  <input value={f.label ?? ''} maxLength={FACE_LABEL_MAX} onChange={(e) => setFace(i, { label: e.target.value })} placeholder="Cuenta como…" aria-label={`Qué cuenta la cara ${i + 1}`} />
                </>
              )}
              {f.kind === 'blank' && <span className="dash">—</span>}
            </div>
            {imgError?.face === i && <em className="ferr full">{imgError.msg}</em>}
          </li>
        ))}
      </ol>
      <p className="hint">El gráfico es lo que se ve; el número o la etiqueta es lo que se cuenta al tirar.</p>

      {errors.length > 0 && (
        <div className="error" role="alert">
          <b>Falta algo para guardar el dado</b>
          <ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      <div className="actions sticky">
        <button className="btn2" onClick={onBack}>Cancelar</button>
        <button className="btn-primary" onClick={save}>Guardar dado</button>
      </div>

      <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={onFile} />
      {symbolFor !== null && (
        <SymbolSheet current={die.faces[symbolFor]?.symbol} onClose={() => setSymbolFor(null)}
          onPick={(id) => { setFace(symbolFor, { kind: 'symbol', symbol: id }); setPreview(symbolFor); setSymbolFor(null) }} />
      )}
    </section>
  )
}
