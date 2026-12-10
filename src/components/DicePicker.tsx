// Rejilla de casillas de dado y fila de modificador (P01 y formularios).
import { DIE_TYPES, MAX_DICE_PER_TYPE, MAX_MODIFIER, clamp, type DieType, type Pool } from '../lib/dice'
import { DIE_COLOR, DieIcon } from './DieIcon'
import { Icon } from './Icon'
import type { ReactNode } from 'react'
import { tr } from '../i18n'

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

export function DicePicker({ pool, onChange, onCustom, mine, onMineMinus }: {
  pool: Pool; onChange: (p: Pool) => void; onCustom?: () => void
  /** Tu dado elegido (casilla «Mi dado»): nombre y cuántos. */
  mine?: { name: string; count: number } | null; onMineMinus?: () => void
}) {
  return (
    <div className="grid">
      {DIE_TYPES.map((t) => {
        const n = pool[t] ?? 0
        return (
          <div key={t} className={`tile ${n ? 'sel' : ''}`} style={{ ['--c' as string]: DIE_COLOR[t] }}>
            <button type="button" className="tile-add" onClick={() => onChange(addDie(pool, t))} aria-label={n ? tr('picker.addNow', { die: t, n }) : tr('picker.add', { die: t })}>
              <DieIcon kind={t} size={42} filled={n > 0} />
              <span className="tn">{t}</span>
            </button>
            {n > 0 && <span className="badge">×{n}</span>}
            {n > 0 && (
              <button type="button" className="minus" onClick={() => onChange(removeDie(pool, t))} aria-label={tr('picker.remove', { die: t })}>
                <Icon name="minus" size={16} width={3} />
              </button>
            )}
          </div>
        )
      })}
      {onCustom && (
        <div className={`tile ${mine ? 'sel' : ''}`} style={{ ['--c' as string]: DIE_COLOR.custom }}>
          <button type="button" className="tile-add" onClick={onCustom} aria-label={mine ? tr('picker.myDieChosen', { name: mine.name, n: mine.count }) : tr('picker.myDieAria')}>
            <DieIcon kind="custom" size={42} filled={!!mine} />
            <span className="tn tn-mine">{mine ? mine.name : tr('picker.myDie')}</span>
          </button>
          {mine && <span className="badge">×{mine.count}</span>}
          {mine && onMineMinus && (
            <button type="button" className="minus" onClick={onMineMinus} aria-label={tr('picker.remove', { die: mine.name })}>
              <Icon name="minus" size={16} width={3} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function Stepper({ label, value, min, max, onChange, format = String, icon, color, aria }: {
  label: string; value: number; min: number; max: number; onChange: (n: number) => void; format?: (n: number) => string
  /** Icono delante del texto y color de acento (filas de bono por dado). */
  icon?: ReactNode; color?: string
  /** Nombre para lectores de pantalla, si difiere del texto visible. */
  aria?: string
}) {
  return (
    <div className={`modrow ${color ? 'accent' : ''}`} style={color ? { ['--c' as string]: color } : undefined}>
      <span className="ml">{icon}{label}</span>
      <span className="qty">
        <button type="button" className="qb" disabled={value <= min} onClick={() => onChange(clamp(value - 1, min, max))} aria-label={tr('common.minus', { label: aria ?? label })}><Icon name="minus" /></button>
        <b aria-live="polite">{format(value)}</b>
        <button type="button" className="qb" disabled={value >= max} onClick={() => onChange(clamp(value + 1, min, max))} aria-label={tr('common.plus', { label: aria ?? label })}><Icon name="plus" /></button>
      </span>
    </div>
  )
}

export function ModifierRow({ value, onChange, label = tr('picker.modifier'), icon, color, aria }: {
  value: number; onChange: (n: number) => void; label?: string; icon?: ReactNode; color?: string; aria?: string
}) {
  return <Stepper label={label} value={value} min={-MAX_MODIFIER} max={MAX_MODIFIER} onChange={onChange} format={signed} icon={icon} color={color} aria={aria} />
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="switchrow" onClick={() => onChange(!checked)}>
      <span>{label}</span>
      <span className={`switch ${checked ? 'on' : ''}`} aria-hidden="true"><span /></span>
    </button>
  )
}
