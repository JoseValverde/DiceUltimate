// P01 · Tirada rápida. La app abre aquí, sin introducción.
import { Fragment, useEffect, useRef, useState } from 'react'
import { DIE_TYPES, diceCount, type Pool } from '../lib/dice'
import { addsBonus, bonusText, onlySuccesses, onlySymbols, rerollOne, type Bonuses, rollSpec, selectionToSpec, specFormula, specToSelection, type DiceMap, type GroupType, type MyPick, type Spec } from '../lib/advanced'
import { faceLabel, faceText, type CustomDie } from '../lib/customDice'
import { FaceView, SymbolIcon } from '../components/FaceView'
import { Sheet } from '../components/Sheet'
import { Stepper } from '../components/DicePicker'
import { loadHistory, saveHistory, HISTORY_LIMIT, type RollRecord } from '../lib/storage'
import { newId } from '../lib/library'
import { playDiceSound, vibrate } from '../lib/feedback'
import type { Settings } from '../lib/settings'
import { DIE_COLOR, DieIcon } from '../components/DieIcon'
import { DicePicker, ModifierRow, addDie, signed } from '../components/DicePicker'
import { Icon } from '../components/Icon'
import { tr, trn } from '../i18n'

const ROLL_MS = 700

/** Tirada pedida desde otra pantalla (p. ej., Mi biblioteca). */
export interface RollRequest { key: number; spec: Spec; name?: string }
/** Dado recién creado desde Tirar: vuelve ya elegido. */
export interface PickRequest { key: number; dieId: string }


function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Hoja «Mi dado»: elegir uno de tus dados y cuántos. Se queda elegido, como un d6. */
function MyDiceSheet({ dice, current, onPick, onNew, onClose }: { dice: CustomDie[]; current: MyPick | null; onPick: (d: CustomDie, count: number) => void; onNew: () => void; onClose: () => void }) {
  const [count, setCount] = useState(current?.count ?? 1)
  return (
    <Sheet title={tr('picker.myDie')} onClose={onClose}>
      {dice.length === 0 ? (
        <>
          <p className="sheet-text">{tr('quick.noDice')}</p>
          <button className="btn-primary wide" onClick={onNew}>{tr('quick.createFirstDie')}</button>
        </>
      ) : (
        <>
          <Stepper label={tr('quick.howMany')} value={count} min={1} max={20} onChange={setCount} />
          <div className="dielist">
            {dice.map((d) => {
              const on = current?.dieId === d.id
              return (
                <button key={d.id} className={`dieopt ${on ? 'sel' : ''}`} aria-pressed={on} onClick={() => onPick(d, count)}>
                  <span className="dfaces">{d.faces.slice(0, 3).map((f, i) => <FaceView key={i} face={f} size={26} />)}</span>
                  <span className="dname">{d.name}</span>
                  <span className="dmeta">{on ? <Icon name="check" size={18} /> : tr('quick.choose')}</span>
                </button>
              )
            })}
          </div>
          <button className="btn wide" onClick={onNew}>{tr('lib.newDie')}</button>
        </>
      )}
    </Sheet>
  )
}

/** Símbolos contados, con su icono si lo hay. */
function SymbolTally({ symbols, dice, big }: { symbols: { label: string; count: number }[]; dice: DiceMap; big?: boolean }) {
  const iconFor = (label: string) => {
    for (const d of Object.values(dice)) for (const f of d.faces) if (faceLabel(f) === label) return f
    return null
  }
  if (!symbols.length) return <div className="succ">{tr('quick.noSymbol')}</div>
  return (
    <div className={`tally ${big ? 'big' : ''}`}>
      {symbols.map((s) => {
        const f = iconFor(s.label)
        return (
          <span key={s.label} className="tl">
            {f?.kind === 'symbol' && f.symbol ? <SymbolIcon id={f.symbol} size={big ? 34 : 20} /> : f?.kind === 'image' && f.image ? <img src={f.image} alt="" width={big ? 34 : 20} height={big ? 34 : 20} /> : null}
            <b>{s.count}</b><span>{s.label}</span>
          </span>
        )
      })}
    </div>
  )
}

export function QuickRoll({ request, pick, onAdvanced, dice, diceList, onNewDie, settings }: {
  settings: Settings
  request?: RollRequest | null
  pick?: PickRequest | null
  onAdvanced: (spec: Spec) => void
  dice: DiceMap
  diceList: CustomDie[]
  onNewDie: () => void
}) {
  const [pool, setPool] = useState<Pool>({})
  const [modifier, setModifier] = useState(0)
  const [history, setHistory] = useState<RollRecord[]>(() => loadHistory())
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const handled = useRef<number | null>(null)
  const [rollingTypes, setRollingTypes] = useState<GroupType[]>([])
  const [mySheet, setMySheet] = useState(false)
  const [picked, setMine] = useState<MyPick | null>(null)
  const [bonus, setBonus] = useState<Bonuses>({})
  const handledPick = useRef<number | null>(null)
  // Si el dado elegido se borra, deja de estar elegido.
  const mine = picked && dice[picked.dieId] ? picked : null
  const last = history[0]
  const count = diceCount(pool) + (mine?.count ?? 0)
  const current = () => selectionToSpec(pool, mine, modifier, dice, bonus)

  useEffect(() => saveHistory(history), [history])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const doRoll = (spec: Spec, name?: string) => {
    if (spec.groups.length === 0) return
    window.clearTimeout(timer.current)
    const result: RollRecord = { id: newId(), at: Date.now(), name, spec, ...rollSpec(spec, undefined, dice) }
    const finish = () => {
      setHistory((h) => [result, ...h].slice(0, HISTORY_LIMIT))
      setRolling(false)
      vibrate(settings.vibration)
    }
    playDiceSound(settings.sound, Math.min(6, result.dice.length || 1))
    if (prefersReducedMotion() || settings.mode === 'numbers') { finish(); return }
    setRolling(true)
    timer.current = window.setTimeout(finish, ROLL_MS)
  }

  /** Vuelve a tirar solo un dado del último resultado y actualiza esa tirada. */
  const rerollAt = (i: number) => {
    if (!last || rolling) return
    const next: RollRecord = { ...last, ...rerollOne(last.spec, last, i, undefined, dice) }
    setHistory((h) => [next, ...h.slice(1)])
    playDiceSound(settings.sound, 1)
    vibrate(settings.vibration)
  }

  /** Tira; si la tirada cabe en Tirar, la deja también elegida para repetirla con el botón. */
  const rollSpecNow = (spec: Spec, name?: string) => {
    setRollingTypes(spec.groups.map((g) => g.type))
    const sel = specToSelection(spec)
    if (sel) { setPool(sel.pool); setMine(sel.mine); setBonus(sel.bonus); setModifier(spec.modifier) }
    doRoll(spec, name)
  }

  useEffect(() => {
    if (!pick || handledPick.current === pick.key) return
    handledPick.current = pick.key
    setMine({ dieId: pick.dieId, count: 1 })
  })

  useEffect(() => {
    if (!request || handled.current === request.key) return
    handled.current = request.key
    rollSpecNow(request.spec, request.name)
  })

  // Atajos de teclado (escritorio): Espacio tira, 1–7 añaden, Supr vacía.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, button, [role=dialog]')) return
      if (e.code === 'Space') { e.preventDefault(); if (!rolling && count) rollSpecNow(current()) }
      const i = Number(e.key) - 1
      if (i >= 0 && i < DIE_TYPES.length) setPool((p) => addDie(p, DIE_TYPES[i]))
      if (e.key === 'Delete' || e.key === 'Backspace') { setPool({}); setMine(null); setBonus({}); setModifier(0) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const rollingPool = rolling ? [...new Set(rollingTypes)] : []
  const succOnly = last ? onlySuccesses(last.spec) : false
  const symOnly = last ? onlySymbols(last.spec) : false

  return (
    <section className="screen quick">
      {/* Móvil: una columna. Tableta y escritorio: resultado a la izquierda, controles a la derecha. */}
      <div className="qleft">
      <header className="hd">
        <h1>{tr('quick.title')}</h1>
        <button className="pill" onClick={() => onAdvanced(current())}>{tr('quick.advanced')}</button>
      </header>

      <div className={`area ${rolling ? 'is-rolling' : ''}`} aria-live="polite">
        {rolling && (
          <div className="tumble-layer">
          <div className="tumble" aria-label={tr('quick.rolling')}>
            {rollingPool.slice(0, 4).map((t, i) => (
              <span key={t} className="tb" style={{ animationDelay: `${i * 60}ms`, color: DIE_COLOR[t] }}>
                <DieIcon kind={t} size={56} filled />
              </span>
            ))}
          </div>
          </div>
        )}
        <div className={`area-body ${rolling ? 'hidden' : ''}`}>
        {last ? (
          <>
            {last.name && <div className="rname">{last.name}</div>}
            {symOnly && last.symbols ? <SymbolTally symbols={last.symbols} dice={dice} big /> : <div className="total">{succOnly ? last.successes : last.total}</div>}
            {!symOnly && last.symbols && <SymbolTally symbols={last.symbols} dice={dice} />}
            {succOnly && <div className="succ">{trn('successWord', last.successes ?? 0)}</div>}
            {!succOnly && last.successes !== null && <div className="succ">{trn('success', last.successes)}</div>}
            <div className="break">
              {last.dice.slice(0, 12).map((d, i) => {
                const name = d.type === 'custom' ? dice[d.dieId ?? '']?.name ?? tr('picker.myDie') : d.type
                const face = d.type === 'custom' ? (d.dieId && dice[d.dieId]?.faces[d.face ?? 0]) || null : null
                const chip = (
                  <button key={`${i}-${d.manual ?? 0}`} type="button" className={`dres ${d.dropped ? 'dropped' : ''} ${d.success ? 'success' : ''} ${d.manual ? 'again' : ''}`}
                    style={{ ['--c' as string]: DIE_COLOR[d.type] }} onClick={() => rerollAt(i)}
                    aria-label={tr('quick.rerollOne', { die: name, value: face ? faceText(face) : d.value })}
                    title={d.type === 'custom' ? undefined : `${d.type}: ${d.rolls.join(' → ')}${d.dropped ? ` (${tr('quick.dropped')})` : ''}`}>
                    {d.type === 'custom'
                      ? <FaceView face={face || { kind: 'blank' }} size={56} filled />
                      : <span className="rchip">{d.value}</span>}
                    {settings.mode !== 'numbers' && (
                      <span className="rlab">{d.type !== 'custom' && <DieIcon kind={d.type} size={13} filled />}<span>{name}</span></span>
                    )}
                    {(d.manual || d.rerolled || d.rolls.length > 1) && <span className="dmark" aria-hidden="true"><Icon name={!d.manual && d.rolls.length > (d.rerolled ? 2 : 1) ? 'burst' : 'reroll'} size={12} width={2.6} /></span>}
                  </button>
                )
                const gb = last.spec.groups[d.group]?.bonus ?? 0
                const endOfGroup = last.dice[i + 1]?.group !== d.group
                return gb && endOfGroup && !succOnly
                  ? <Fragment key={`${i}-${d.manual ?? 0}`}>{chip}<span className="rbonus" style={{ ['--c' as string]: DIE_COLOR[d.type] }}>{bonusText(gb)}</span></Fragment>
                  : chip
              })}
              {last.dice.length > 12 && <span className="more">+{last.dice.length - 12}</span>}
              {!succOnly && !symOnly && last.spec.modifier !== 0 && <span className="rbonus all">{bonusText(last.spec.modifier)}</span>}
            </div>
            {last.missing > 0 && <div className="succ">{tr('quick.missing')}</div>}
            <div className="formula">{specFormula(last.spec, dice)}</div>
            <div className="tip">{tr('quick.tapToReroll')}</div>
          </>
        ) : (
          <div className="pick">
            <h2>{tr('quick.pickTitle')}</h2>
            <p>{tr('quick.pickText')}</p>
          </div>
        )}
        </div>
      </div>

      </div>

      <div className="qright">
      <button className={`cta ${rolling ? 'busy' : ''}`} onClick={() => rollSpecNow(current())} disabled={count === 0 || rolling}>
        {rolling ? tr('quick.rollingBtn') : tr('quick.roll')}
      </button>

      <p className="hint">{count ? specFormula(current(), dice) : tr('quick.hint')}</p>
      {history.length > 0 && (
        <div className="hist" aria-label={tr('quick.history')}>
          {history.slice(0, 6).map((r) => (
            <button key={r.id} className="hchip" onClick={() => rollSpecNow(r.spec, r.name)} aria-label={tr('quick.repeat', { name: r.name ?? specFormula(r.spec, dice) })}>
              {[...new Set(r.spec.groups.map((g) => g.type))].slice(0, 3).map((t) => <DieIcon key={t} kind={t} size={18} filled />)}
              <span>{onlySymbols(r.spec) ? (r.symbols?.[0] ? `${r.symbols[0].count} ${r.symbols[0].label}` : '—') : onlySuccesses(r.spec) ? tr('quick.succShort', { n: r.successes ?? 0 }) : `${r.spec.modifier ? `${signed(r.spec.modifier)} · ` : ''}${r.total}`}</span>
            </button>
          ))}
        </div>
      )}
      <DicePicker pool={pool} onChange={setPool} onCustom={() => setMySheet(true)}
        mine={mine ? { name: dice[mine.dieId].name, count: mine.count } : null}
        onMineMinus={() => setMine(mine && mine.count > 1 ? { ...mine, count: mine.count - 1 } : null)} />
      {count > 0 && (
        <div className="bonuses">
          {current().groups.map((g) => {
            const name = g.type === 'custom' ? `${g.count} × ${dice[g.dieId ?? '']?.name ?? ''}` : `${g.count}${g.type}`
            return addsBonus(g) ? (
              <ModifierRow key={g.type} label={name} value={bonus[g.type] ?? 0} color={DIE_COLOR[g.type]} aria={tr('quick.bonusOf', { die: name })}
                icon={<DieIcon kind={g.type} size={18} filled />} onChange={(b) => setBonus((x) => ({ ...x, [g.type]: b }))} />
            ) : null
          })}
        </div>
      )}
      <div className="qmod"><ModifierRow label={tr('quick.bonusAll')} value={modifier} onChange={setModifier} /></div>
      </div>


      {mySheet && (
        <MyDiceSheet dice={diceList} current={mine} onClose={() => setMySheet(false)} onNew={() => { setMySheet(false); onNewDie() }}
          onPick={(d, n) => { setMySheet(false); setMine({ dieId: d.id, count: n }) }} />
      )}
    </section>
  )
}
