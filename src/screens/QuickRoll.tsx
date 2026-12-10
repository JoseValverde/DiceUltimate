// P01 · Tirada rápida. La app abre aquí, sin introducción.
import { useEffect, useRef, useState } from 'react'
import { DIE_TYPES, diceCount, formula, roll, type DieType, type Pool, type RollResult } from '../lib/dice'
import { loadHistory, saveHistory, HISTORY_LIMIT } from '../lib/storage'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { DicePicker, ModifierRow, addDie, signed } from '../components/DicePicker'

const ROLL_MS = 700

/** Tirada pedida desde otra pantalla (p. ej., Mi biblioteca). */
export interface RollRequest { key: number; pool: Pool; modifier: number; name?: string }

function vibrate() {
  try { navigator.vibrate?.(30) } catch { /* sin vibración */ }
}

function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function QuickRoll({ request }: { request?: RollRequest | null }) {
  const [pool, setPool] = useState<Pool>({})
  const [modifier, setModifier] = useState(0)
  const [history, setHistory] = useState<RollResult[]>(() => loadHistory())
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const handled = useRef<number | null>(null)
  const last = history[0]
  const count = diceCount(pool)

  useEffect(() => saveHistory(history), [history])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const doRoll = (p: Pool = pool, m: number = modifier, name?: string) => {
    if (diceCount(p) === 0) return
    window.clearTimeout(timer.current)
    const result = { ...roll(p, m), name }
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
    doRoll(r.pool, r.modifier, r.name)
  }

  useEffect(() => {
    if (!request || handled.current === request.key) return
    handled.current = request.key
    setPool(request.pool)
    setModifier(request.modifier)
    doRoll(request.pool, request.modifier, request.name)
  })

  // Atajos de teclado (escritorio): Espacio tira, 1–7 añaden, Supr vacía.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, button, [role=dialog]')) return
      if (e.code === 'Space') { e.preventDefault(); if (!rolling) doRoll() }
      const i = Number(e.key) - 1
      if (i >= 0 && i < DIE_TYPES.length) setPool((p) => addDie(p, DIE_TYPES[i]))
      if (e.key === 'Delete' || e.key === 'Backspace') { setPool({}); setModifier(0) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const rollingPool = rolling ? Object.keys(pool) : []

  return (
    <section className="screen quick">
      <header className="hd">
        <h1>Tirar</h1>
        <button className="pill" disabled title="Llega en el siguiente paso">Avanzada</button>
      </header>

      <div className={`area ${rolling ? 'is-rolling' : ''}`} aria-live="polite">
        {rolling ? (
          <div className="tumble" aria-label="Tirando">
            {rollingPool.slice(0, 4).map((t, i) => (
              <span key={t} className="tb" style={{ animationDelay: `${i * 60}ms`, color: DIE_COLOR[t as DieType] }}>
                <DieIcon kind={t as DieType} size={56} filled />
              </span>
            ))}
          </div>
        ) : last ? (
          <>
            {last.name && <div className="rname">{last.name}</div>}
            <div className="total">{last.total}</div>
            <div className="break">
              {last.dice.slice(0, 12).map((d, i) => <DieIcon key={i} kind={d.type} size={44} filled label={d.value} title={`${d.type}: ${d.value}`} />)}
              {last.dice.length > 12 && <span className="more">+{last.dice.length - 12}</span>}
              {last.modifier !== 0 && <span className="modr">{signed(last.modifier)}</span>}
            </div>
            <div className="formula">{formula(last.pool, last.modifier)}</div>
          </>
        ) : (
          <div className="pick">
            <h2>Elige tus dados</h2>
            <p>Toca un dado de abajo para añadirlo a la tirada</p>
          </div>
        )}
      </div>

      <p className="hint">{count ? formula(pool, modifier) : 'Toca un dado para añadirlo'}</p>
      <DicePicker pool={pool} onChange={setPool} />
      <ModifierRow value={modifier} onChange={setModifier} />

      <button className={`cta ${rolling ? 'busy' : ''}`} onClick={() => doRoll()} disabled={count === 0 || rolling}>
        {rolling ? 'Tirando…' : 'Tirar'}
      </button>

      {history.length > 0 && (
        <div className="hist" aria-label="Últimas tiradas">
          {history.slice(0, 6).map((r) => (
            <button key={r.id} className="hchip" onClick={() => reuse(r)} aria-label={`Repetir ${r.name ?? formula(r.pool, r.modifier)}, salió ${r.total}`}>
              {Object.keys(r.pool).slice(0, 3).map((t) => <DieIcon key={t} kind={t as DieType} size={18} filled />)}
              <span>{r.modifier ? `${signed(r.modifier)} · ` : ''}{r.total}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
