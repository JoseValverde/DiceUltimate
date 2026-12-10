// Rejilla de casillas de dado y fila de modificador (P01 y formularios).
import { DIE_TYPES, MAX_DICE_PER_TYPE, MAX_MODIFIER, clamp, type DieType, type Pool } from '../lib/dice'
import { DIE_COLOR, DieIcon } from './DieIcon'
import { Icon } from './Icon'

export function addDie(p: Pool, t: DieType): Pool {
  return { ...p, [t]: clamp((p[t] ?? 0) + 1, 0, MAX_DICE_PER_TYPE) }
}

export function removeDie(p: Pool, t: DieType): Pool {
  const n = (p[t] ?? 0) - 1
  const next = { ...p }
  if (n <= 0) delete next[t]; else next[t] = n
  return next
}

export function signed(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0'
}

export function DicePicker({ pool, onChange, showCustom = true }: { pool: Pool; onChange: (p: Pool) => void; showCustom?: boolean }) {
  return (
    <div className="grid">
      {DIE_TYPES.map((t) => {
        const n = pool[t] ?? 0
        return (
          <div key={t} className={`tile ${n ? 'sel' : ''}`} style={{ ['--c' as string]: DIE_COLOR[t] }}>
            <button type="button" className="tile-add" onClick={() => onChange(addDie(pool, t))} aria-label={`Añadir ${t}${n ? `, ahora ${n}` : ''}`}>
              <DieIcon kind={t} size={42} filled={n > 0} />
              <span className="tn">{t}</span>
            </button>
            {n > 0 && <span className="badge">×{n}</span>}
            {n > 0 && (
              <button type="button" className="minus" onClick={() => onChange(removeDie(pool, t))} aria-label={`Quitar un ${t}`}>
                <Icon name="minus" size={16} width={3} />
              </button>
            )}
          </div>
        )
      })}
      {showCustom && (
        <div className="tile" style={{ ['--c' as string]: DIE_COLOR.custom }}>
          <button type="button" className="tile-add" disabled title="Tus dados llegarán con el editor de dados">
            <DieIcon kind="custom" size={42} />
            <span className="tn">Mi dado</span>
          </button>
        </div>
      )}
    </div>
  )
}

export function ModifierRow({ value, onChange, label = 'Modificador' }: { value: number; onChange: (n: number) => void; label?: string }) {
  return (
    <div className="modrow">
      <span>{label}</span>
      <span className="qty">
        <button type="button" className="qb" onClick={() => onChange(clamp(value - 1, -MAX_MODIFIER, MAX_MODIFIER))} aria-label="Restar 1"><Icon name="minus" /></button>
        <b>{signed(value)}</b>
        <button type="button" className="qb" onClick={() => onChange(clamp(value + 1, -MAX_MODIFIER, MAX_MODIFIER))} aria-label="Sumar 1"><Icon name="plus" /></button>
      </span>
    </div>
  )
}
