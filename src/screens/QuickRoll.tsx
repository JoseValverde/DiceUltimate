// P01 · Tirada rápida. La app abre aquí, sin introducción.
import { useEffect, useRef, useState } from 'react'
import { DIE_TYPES, MAX_DICE_PER_TYPE, MAX_MODIFIER, clamp, diceCount, formula, roll, type DieType, type Pool, type RollResult } from '../lib/dice'
import { loadHistory, saveHistory, HISTORY_LIMIT } from '../lib/storage'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { Icon } from '../components/Icon'

const ROLL_MS = 700

function vibrate() {
  try { navigator.vibrate?.(30) } catch { /* sin vibración */ }
}

function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function QuickRoll() {
  const [pool, setPool] = useState<Pool>({})
  const [modifier, setModifier] = useState(0)
  const [history, setHistory] = useState<RollResult[]>(() => loadHistory())
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const last = history[0]
  const count = diceCount(pool)

  useEffect(() => saveHistory(history), [history])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const add = (t: DieType) => setPool((p) => ({ ...p, [t]: clamp((p[t] ?? 0) + 1, 0, MAX_DICE_PER_TYPE) }))
  const remove = (t: DieType) => setPool((p) => {
    const n = (p[t] ?? 0) - 1
    const next = { ...p }
    if (n <= 0) delete next[t]; else next[t] = n
    return next
  })

  const doRoll = (p: Pool = pool, m: number = modifier) => {
    if (diceCount(p) === 0 || rolling) return
    const result = roll(p, m)
    const finish = () => {
      setHistory((h) => [result, ...h].slice(0, HISTORY_LIMIT))
      setRolling(false)
      vibrate()
    }
    if (prefersReducedMotion()) { finish(); return }
    setRolling(true)
    timer.current = window.setTimeout(finish, ROLL_MS)
  }

  const reuse = (r: RollResult) => {
    setPool(r.pool)
    setModifier(r.modifier)
    doRoll(r.pool, r.modifier)
  }

  // Atajos de teclado (escritorio): Espacio tira, 1–7 añaden, Supr vacía.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, button')) return
      if (e.code === 'Space') { e.preventDefault(); doRoll() }
      const i = Number(e.key) - 1
      if (i >= 0 && i < DIE_TYPES.length) add(DIE_TYPES[i])
      if (e.key === 'Delete' || e.key === 'Backspace') { setPool({}); setModifier(0) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <section className="screen quick">
      <header className="hd">
        <h1>Tirar</h1>
        <button className="pill" disabled title="Llega en el siguiente paso">Avanzada</button>
      </header>

      <div className={`area ${rolling ? 'is-rolling' : ''}`} aria-live="polite">
        {rolling ? (
          <div className="tumble" aria-label="Tirando">
            {Object.entries(pool).slice(0, 4).map(([t], i) => (
              <span key={t} className="tb" style={{ animationDelay: `${i * 60}ms`, color: DIE_COLOR[t as DieType] }}>
                <DieIcon kind={t as DieType} size={56} filled />
              </span>
            ))}
          </div>
        ) : last ? (
          <>
            <div className="total">{last.total}</div>
            <div className="break">
              {last.dice.slice(0, 12).map((d, i) => <DieIcon key={i} kind={d.type} size={44} filled label={d.value} title={`${d.type}: ${d.value}`} />)}
              {last.dice.length > 12 && <span className="more">+{last.dice.length - 12}</span>}
              {last.modifier !== 0 && <span className="modr">{last.modifier > 0 ? `+${last.modifier}` : `−${Math.abs(last.modifier)}`}</span>}
            </div>
            <div className="formula">{formula(last.pool, last.modifier)}</div>
          </>
        ) : (
          <p className="empty">Elige tus dados y pulsa Tirar</p>
        )}
      </div>

      <p className="hint">{count ? formula(pool, modifier) : 'Toca un dado para añadirlo'}</p>

      <div className="grid">
        {DIE_TYPES.map((t) => {
          const n = pool[t] ?? 0
          return (
            <div key={t} className={`tile ${n ? 'sel' : ''}`} style={{ ['--c' as string]: DIE_COLOR[t] }}>
              <button className="tile-add" onClick={() => add(t)} aria-label={`Añadir ${t}${n ? `, ahora ${n}` : ''}`}>
                <DieIcon kind={t} size={42} filled={n > 0} />
                <span className="tn">{t}</span>
              </button>
              {n > 0 && <span className="badge">×{n}</span>}
              {n > 0 && (
                <button className="minus" onClick={() => remove(t)} aria-label={`Quitar un ${t}`}>
                  <Icon name="minus" size={16} width={3} />
                </button>
              )}
            </div>
          )
        })}
        <div className="tile" style={{ ['--c' as string]: DIE_COLOR.custom }}>
          <button className="tile-add" disabled title="Tus dados llegarán con Mi biblioteca">
            <DieIcon kind="custom" size={42} />
            <span className="tn">Mi dado</span>
          </button>
        </div>
      </div>

      <div className="modrow">
        <span>Modificador</span>
        <span className="qty">
          <button className="qb" onClick={() => setModifier((m) => clamp(m - 1, -MAX_MODIFIER, MAX_MODIFIER))} aria-label="Restar 1"><Icon name="minus" /></button>
          <b>{modifier > 0 ? `+${modifier}` : modifier < 0 ? `−${Math.abs(modifier)}` : '0'}</b>
          <button className="qb" onClick={() => setModifier((m) => clamp(m + 1, -MAX_MODIFIER, MAX_MODIFIER))} aria-label="Sumar 1"><Icon name="plus" /></button>
        </span>
      </div>

      <button className="cta" onClick={() => doRoll()} disabled={count === 0 || rolling}>Tirar</button>

      {history.length > 0 && (
        <div className="hist" aria-label="Últimas tiradas">
          {history.slice(0, 6).map((r) => (
            <button key={r.id} className="hchip" onClick={() => reuse(r)} aria-label={`Repetir ${formula(r.pool, r.modifier)}, salió ${r.total}`}>
              {Object.keys(r.pool).slice(0, 3).map((t) => <DieIcon key={t} kind={t as DieType} size={18} filled />)}
              <span>{r.modifier ? `${r.modifier > 0 ? '+' : '−'}${Math.abs(r.modifier)} · ` : ''}{r.total}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
