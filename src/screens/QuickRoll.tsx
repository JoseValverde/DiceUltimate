// P01 · Tirada rápida. La app abre aquí, sin introducción.
import { useEffect, useRef, useState } from 'react'
import { DIE_TYPES, diceCount, formula, type DieType, type Pool } from '../lib/dice'
import { isSimple, onlySuccesses, poolToSpec, rollSpec, specFormula, specToPool, type Spec } from '../lib/advanced'
import { loadHistory, saveHistory, HISTORY_LIMIT, type RollRecord } from '../lib/storage'
import { newId } from '../lib/library'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { DicePicker, ModifierRow, addDie, signed } from '../components/DicePicker'
import { Icon } from '../components/Icon'

const ROLL_MS = 700

/** Tirada pedida desde otra pantalla (p. ej., Mi biblioteca). */
export interface RollRequest { key: number; spec: Spec; name?: string }

function vibrate() {
  try { navigator.vibrate?.(30) } catch { /* sin vibración */ }
}

function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function QuickRoll({ request, onAdvanced }: { request?: RollRequest | null; onAdvanced: (spec: Spec) => void }) {
  const [pool, setPool] = useState<Pool>({})
  const [modifier, setModifier] = useState(0)
  const [history, setHistory] = useState<RollRecord[]>(() => loadHistory())
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const handled = useRef<number | null>(null)
  const [rollingTypes, setRollingTypes] = useState<DieType[]>([])
  const last = history[0]
  const count = diceCount(pool)

  useEffect(() => saveHistory(history), [history])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const doRoll = (spec: Spec = poolToSpec(pool, modifier), name?: string) => {
    if (spec.groups.length === 0) return
    window.clearTimeout(timer.current)
    const result: RollRecord = { id: newId(), at: Date.now(), name, spec, ...rollSpec(spec) }
    const finish = () => {
      setHistory((h) => [result, ...h].slice(0, HISTORY_LIMIT))
      setRolling(false)
      vibrate()
    }
    if (prefersReducedMotion()) { finish(); return }
    setRolling(true)
    timer.current = window.setTimeout(finish, ROLL_MS)
  }

  /** Repite una tirada; si es simple, la carga también en el selector. */
  const rollSpecNow = (spec: Spec, name?: string) => {
    setRollingTypes(spec.groups.map((g) => g.type))
    if (isSimple(spec)) { setPool(specToPool(spec)); setModifier(spec.modifier) }
    doRoll(spec, name)
  }

  useEffect(() => {
    if (!request || handled.current === request.key) return
    handled.current = request.key
    rollSpecNow(request.spec, request.name)
  })

  // Atajos de teclado (escritorio): Espacio tira, 1–7 añaden, Supr vacía.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, button, [role=dialog]')) return
      if (e.code === 'Space') { e.preventDefault(); if (!rolling) rollSpecNow(poolToSpec(pool, modifier)) }
      const i = Number(e.key) - 1
      if (i >= 0 && i < DIE_TYPES.length) setPool((p) => addDie(p, DIE_TYPES[i]))
      if (e.key === 'Delete' || e.key === 'Backspace') { setPool({}); setModifier(0) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const rollingPool = rolling ? [...new Set(rollingTypes)] : []
  const succOnly = last ? onlySuccesses(last.spec) : false

  return (
    <section className="screen quick">
      <header className="hd">
        <h1>Tirar</h1>
        <button className="pill" onClick={() => onAdvanced(poolToSpec(pool, modifier))}>Avanzada</button>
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
            <div className="total">{succOnly ? last.successes : last.total}</div>
            {succOnly && <div className="succ">{last.successes === 1 ? 'éxito' : 'éxitos'}</div>}
            {!succOnly && last.successes !== null && <div className="succ">{last.successes} {last.successes === 1 ? 'éxito' : 'éxitos'}</div>}
            <div className="break">
              {last.dice.slice(0, 12).map((d, i) => (
                <span key={i} className={`dres ${d.dropped ? 'dropped' : ''} ${d.success ? 'success' : ''}`} style={{ ['--c' as string]: DIE_COLOR[d.type] }}
                  title={`${d.type}: ${d.rolls.join(' → ')}${d.dropped ? ' (descartado)' : ''}`}>
                  <DieIcon kind={d.type} size={44} filled label={d.value} />
                  {(d.rerolled || d.rolls.length > 1) && <span className="dmark" aria-hidden="true"><Icon name={d.rolls.length > (d.rerolled ? 2 : 1) ? 'burst' : 'reroll'} size={12} width={2.6} /></span>}
                </span>
              ))}
              {last.dice.length > 12 && <span className="more">+{last.dice.length - 12}</span>}
              {!succOnly && last.spec.modifier !== 0 && <span className="modr">{signed(last.spec.modifier)}</span>}
            </div>
            <div className="formula">{specFormula(last.spec)}</div>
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

      <button className={`cta ${rolling ? 'busy' : ''}`} onClick={() => rollSpecNow(poolToSpec(pool, modifier))} disabled={count === 0 || rolling}>
        {rolling ? 'Tirando…' : 'Tirar'}
      </button>

      {history.length > 0 && (
        <div className="hist" aria-label="Últimas tiradas">
          {history.slice(0, 6).map((r) => (
            <button key={r.id} className="hchip" onClick={() => rollSpecNow(r.spec, r.name)} aria-label={`Repetir ${r.name ?? specFormula(r.spec)}, salió ${onlySuccesses(r.spec) ? `${r.successes} éxitos` : r.total}`}>
              {[...new Set(r.spec.groups.map((g) => g.type))].slice(0, 3).map((t) => <DieIcon key={t} kind={t} size={18} filled />)}
              <span>{onlySuccesses(r.spec) ? `${r.successes} éx.` : `${r.spec.modifier ? `${signed(r.spec.modifier)} · ` : ''}${r.total}`}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
