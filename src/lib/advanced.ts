// Tirada avanzada (P02): grupos de dados con reglas. Todo se calcula en el dispositivo.
import { DIE_TYPES, MAX_DICE_PER_TYPE, MAX_MODIFIER, READ_ORDER, SIDES, secureRandomInt, type DieType, type Pool } from './dice'
import { faceLabel, faceValue, type CustomDie } from './customDice'
import { tr, trn } from '../i18n'

/** Dados propios por id, para poder tirar y describir grupos de «Mi dado». */
export type DiceMap = Record<string, CustomDie>

export type Mode = 'sum' | 'high' | 'low' | 'successes' | 'symbols'
export type GroupType = DieType | 'custom'
const MODES: Mode[] = ['sum', 'high', 'low', 'successes', 'symbols']

export interface Group {
  type: GroupType
  /** Id del dado propio cuando type es 'custom'. */
  dieId?: string
  count: number
  mode: Mode
  /** Cuántos dados conservar (high/low) o valor mínimo de éxito (successes). */
  n: number
  /** Repetir una vez los dados con valor ≤ reroll. 0 = no repetir. */
  reroll: number
  /** El valor máximo explota: se tira otro dado y se suma. */
  explode: boolean
  /** Bono del grupo: se suma una vez a lo que dé el grupo (2d6+2). Solo en grupos que suman. */
  bonus?: number
}

export interface Spec { groups: Group[]; modifier: number }

export interface DieOutcome {
  type: GroupType
  dieId?: string
  /** Índice de la cara que salió (dados propios). */
  face?: number
  group: number
  /** Valor final del dado (con explosiones sumadas). */
  value: number
  /** Valores de cada tirada física: la primera, la repetida y las explosiones. */
  rolls: number[]
  rerolled: boolean
  dropped: boolean
  success: boolean
  /** Veces que la persona lo ha vuelto a tirar a mano tocándolo en el resultado. */
  manual?: number
}

export interface SpecResult {
  dice: DieOutcome[]
  /** Suma de los grupos de suma, mayores y menores, más el modificador. */
  total: number
  /** Éxitos contados, o null si ningún grupo cuenta éxitos. */
  successes: number | null
  /** Símbolos contados (grupos de contar símbolos), o null. */
  symbols: { label: string; count: number }[] | null
  /** Grupos que no se pudieron tirar porque su dado ya no existe. */
  missing: number
}

export const MAX_GROUPS = 12
export const MAX_EXPLOSIONS = 20

export function group(type: GroupType, count = 1, extra: Partial<Group> = {}): Group {
  return { type, count, mode: 'sum', n: 1, reroll: 0, explode: false, ...extra }
}

export function poolToSpec(pool: Pool, modifier = 0): Spec {
  return { groups: READ_ORDER.filter((t) => (pool[t] ?? 0) > 0).map((t) => group(t, pool[t])), modifier }
}

/** La tirada es simple si todos los grupos solo suman, sin repetir ni explotar, y no repiten tipo. */
export function isSimple(spec: Spec): boolean {
  const types = spec.groups.map((g) => g.type)
  return spec.groups.every((g) => g.type !== 'custom' && g.mode === 'sum' && !g.reroll && !g.explode) && new Set(types).size === types.length
}

export function specToPool(spec: Spec): Pool {
  const pool: Pool = {}
  for (const g of spec.groups) if (g.type !== 'custom') pool[g.type] = Math.min(MAX_DICE_PER_TYPE, (pool[g.type] ?? 0) + g.count)
  return pool
}

/** Tu dado elegido en Tirar: cuál y cuántos. */
export interface MyPick { dieId: string; count: number }

/** Grupo de un dado propio: cuenta símbolos si alguna cara tiene etiqueta; si no, suma. */
export function customGroup(dieId: string, count: number, dice: DiceMap = {}): Group {
  const counts = (dice[dieId]?.faces ?? []).some((f) => !!faceLabel(f))
  return group('custom', count, { dieId, mode: counts ? 'symbols' : 'sum' })
}

/** Tirada de Tirar: los dados normales, más tu dado si hay uno elegido. */
/** Bonos de Tirar por tipo de dado ('custom' = tu dado). */
export type Bonuses = Partial<Record<GroupType, number>>

export function selectionToSpec(pool: Pool, mine: MyPick | null, modifier = 0, dice: DiceMap = {}, bonus: Bonuses = {}): Spec {
  const spec = poolToSpec(pool, modifier)
  if (mine && mine.count > 0 && dice[mine.dieId]) spec.groups.push(customGroup(mine.dieId, mine.count, dice))
  spec.groups = spec.groups.map((g) => (bonus[g.type] && addsBonus(g) ? { ...g, bonus: cleanBonus(bonus[g.type]) } : g))
  return spec
}

/** Si la tirada cabe en Tirar (dados normales que solo suman y como mucho un dado propio), la devuelve como selección. */
export function specToSelection(spec: Spec): { pool: Pool; mine: MyPick | null; bonus: Bonuses } | null {
  const custom = spec.groups.filter((g) => g.type === 'custom')
  const rest = { ...spec, groups: spec.groups.filter((g) => g.type !== 'custom') }
  if (custom.length > 1 || !isSimple(rest) || (custom[0] && !custom[0].dieId)) return null
  const bonus: Bonuses = {}
  for (const g of spec.groups) if (g.bonus) bonus[g.type] = g.bonus
  return { pool: specToPool(rest), mine: custom[0] ? { dieId: custom[0].dieId!, count: custom[0].count } : null, bonus }
}

/** Caras del grupo: las del tipo estándar o las del dado propio (0 si ya no existe). */
export function groupSides(g: Group, dice: DiceMap = {}): number {
  if (g.type === 'custom') return g.dieId ? dice[g.dieId]?.faces.length ?? 0 : 0
  return SIDES[g.type]
}

/** Corrige valores fuera de rango para que una regla nunca sea imposible. */
export function normalizeGroup(g: Group, _dice: DiceMap = {}): Group {
  const count = clampInt(g.count, 1, MAX_DICE_PER_TYPE)
  if (g.type === 'custom') {
    const mode: Mode = g.mode === 'symbols' ? 'symbols' : 'sum'
    return { type: 'custom', dieId: g.dieId, count, mode, n: 1, reroll: 0, explode: false, bonus: mode === 'sum' ? cleanBonus(g.bonus) : 0 }
  }
  const sides = SIDES[g.type]
  const mode: Mode = MODES.includes(g.mode) && g.mode !== 'symbols' ? g.mode : 'sum'
  const n = mode === 'successes' ? clampInt(g.n, 1, sides) : mode === 'sum' ? 1 : clampInt(g.n, 1, count)
  return { type: g.type, count, mode, n, reroll: clampInt(g.reroll, 0, sides - 1), explode: !!g.explode, bonus: mode === 'successes' ? 0 : cleanBonus(g.bonus) }
}

/** Bono válido: entero entre −999 y 999 (0 si falta). */
export function cleanBonus(b: unknown): number {
  return Number.isFinite(b) ? clampInt(b, -MAX_MODIFIER, MAX_MODIFIER) : 0
}

/** ¿El grupo suma su bono al total? */
export function addsBonus(g: Group): boolean {
  return g.mode === 'sum' || g.mode === 'high' || g.mode === 'low'
}

function clampInt(v: unknown, min: number, max: number): number {
  const n = Number.isFinite(v) ? Math.round(v as number) : min
  return Math.min(max, Math.max(min, n))
}

export function isGroup(x: unknown): x is Group {
  const g = x as Group
  return !!g && (DIE_TYPES.includes(g.type as DieType) || (g.type === 'custom' && typeof g.dieId === 'string'))
    && Number.isInteger(g.count) && g.count > 0 && MODES.includes(g.mode) && Number.isInteger(g.n) && Number.isInteger(g.reroll) && typeof g.explode === 'boolean'
    && (g.bonus === undefined || Number.isInteger(g.bonus))
}

export function isSpec(x: unknown): x is Spec {
  const s = x as Spec
  return !!s && Array.isArray(s.groups) && s.groups.every(isGroup) && Number.isInteger(s.modifier) && Math.abs(s.modifier) <= MAX_MODIFIER
}

export function rollSpec(spec: Spec, rand: (max: number) => number = secureRandomInt, dice: DiceMap = {}): SpecResult {
  const outDice: DieOutcome[] = []
  let total = spec.modifier
  let successes: number | null = null
  let symbols: Map<string, number> | null = null
  let missing = 0

  spec.groups.forEach((raw, gi) => {
    const g = normalizeGroup(raw, dice)
    const sides = groupSides(g, dice)
    if (sides === 0) { missing++; return }
    const one = () => rand(sides) + 1

    if (g.type === 'custom') {
      const die = dice[g.dieId!]
      if (g.mode === 'symbols' && !symbols) symbols = new Map()
      for (let i = 0; i < g.count; i++) {
        const face = one() - 1
        const f = die.faces[face]
        const value = faceValue(f)
        outDice.push({ type: 'custom', dieId: die.id, face, group: gi, value, rolls: [value], rerolled: false, dropped: false, success: false })
        if (g.mode === 'symbols') {
          const label = faceLabel(f)
          if (label) symbols!.set(label, (symbols!.get(label) ?? 0) + 1)
        } else total += value
      }
      if (g.mode === 'sum') total += g.bonus ?? 0
      return
    }

    const out: DieOutcome[] = []
    for (let i = 0; i < g.count; i++) {
      let first = one()
      const rolls = [first]
      let rerolled = false
      if (g.reroll && first <= g.reroll) { first = one(); rolls.push(first); rerolled = true }
      let value = first
      if (g.explode && sides > 1) {
        let last = first
        for (let k = 0; last === sides && k < MAX_EXPLOSIONS; k++) { last = one(); rolls.push(last); value += last }
      }
      out.push({ type: g.type, group: gi, value, rolls, rerolled, dropped: false, success: false })
    }
    if (g.mode === 'high' || g.mode === 'low') {
      const order = out.map((_, i) => i).sort((a, b) => g.mode === 'high' ? out[b].value - out[a].value : out[a].value - out[b].value)
      order.slice(g.n).forEach((i) => { out[i].dropped = true })
    }
    if (g.mode === 'successes') {
      out.forEach((d) => { d.success = d.value >= g.n })
      successes = (successes ?? 0) + out.filter((d) => d.success).length
    } else {
      total += out.filter((d) => !d.dropped).reduce((s, d) => s + d.value, 0) + (g.bonus ?? 0)
    }
    outDice.push(...out)
  })

  const sym = symbols as Map<string, number> | null
  return {
    dice: outDice,
    total,
    successes,
    symbols: sym ? [...sym.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count) : null,
    missing,
  }
}

/** Recalcula descartes, éxitos, total y símbolos a partir de los dados ya tirados. */
export function summarize(spec: Spec, outDice: DieOutcome[], dice: DiceMap = {}, missing = 0): SpecResult {
  let total = spec.modifier
  let successes: number | null = null
  let symbols: Map<string, number> | null = null
  const next = outDice.map((d) => ({ ...d }))
  spec.groups.forEach((raw, gi) => {
    const g = normalizeGroup(raw, dice)
    const out = next.filter((d) => d.group === gi)
    if (!out.length) return
    if (g.type === 'custom') {
      if (g.mode === 'symbols') {
        if (!symbols) symbols = new Map()
        for (const d of out) {
          const f = dice[d.dieId ?? '']?.faces[d.face ?? 0]
          const label = f ? faceLabel(f) : null
          if (label) symbols.set(label, (symbols.get(label) ?? 0) + 1)
        }
      } else total += out.reduce((s, d) => s + d.value, 0) + (g.bonus ?? 0)
      return
    }
    out.forEach((d) => { d.dropped = false; d.success = false })
    if (g.mode === 'high' || g.mode === 'low') {
      const order = out.map((_, i) => i).sort((a, b) => g.mode === 'high' ? out[b].value - out[a].value : out[a].value - out[b].value)
      order.slice(g.n).forEach((i) => { out[i].dropped = true })
    }
    if (g.mode === 'successes') {
      out.forEach((d) => { d.success = d.value >= g.n })
      successes = (successes ?? 0) + out.filter((d) => d.success).length
    } else total += out.filter((d) => !d.dropped).reduce((s, d) => s + d.value, 0) + (g.bonus ?? 0)
  })
  const sym = symbols as Map<string, number> | null
  return {
    dice: next, total, successes, missing,
    symbols: sym ? [...sym.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count) : null,
  }
}

/** Vuelve a tirar solo el dado número `index` del resultado, con las reglas de su grupo, y recalcula todo. */
export function rerollOne(spec: Spec, result: SpecResult, index: number, rand: (max: number) => number = secureRandomInt, dice: DiceMap = {}): SpecResult {
  const old = result.dice[index]
  const raw = spec.groups[old?.group ?? -1]
  if (!old || !raw) return result
  const g = normalizeGroup(raw, dice)
  const sides = groupSides(g, dice)
  if (sides === 0) return result
  const one = () => rand(sides) + 1
  let fresh: DieOutcome
  if (g.type === 'custom') {
    const face = one() - 1
    const value = faceValue(dice[g.dieId!].faces[face])
    fresh = { ...old, face, value, rolls: [value] }
  } else {
    let first = one()
    const rolls = [first]
    let rerolled = false
    if (g.reroll && first <= g.reroll) { first = one(); rolls.push(first); rerolled = true }
    let value = first
    if (g.explode && sides > 1) {
      let last = first
      for (let k = 0; last === sides && k < MAX_EXPLOSIONS; k++) { last = one(); rolls.push(last); value += last }
    }
    fresh = { ...old, value, rolls, rerolled }
  }
  fresh.manual = (old.manual ?? 0) + 1
  const outDice = result.dice.map((d, i) => (i === index ? fresh : d))
  return summarize(spec, outDice, dice, result.missing)
}

/** Solo cuenta símbolos: el resultado principal son los símbolos. */
export function onlySymbols(spec: Spec): boolean {
  return spec.groups.length > 0 && spec.groups.every((g) => g.mode === 'symbols')
}

/** Solo hay grupos de éxitos: el resultado principal son los éxitos. */
export function onlySuccesses(spec: Spec): boolean {
  return spec.groups.length > 0 && spec.groups.every((g) => g.mode === 'successes')
}

const signed = (n: number) => (n > 0 ? `+ ${n}` : `− ${Math.abs(n)}`)

/** Texto corto de un grupo: «2d20 mayor», «10d6 éxitos ≥5 · repite ≤1». */
/** «+2» o «−1», pegado a los dados: 2d6+2. */
export function bonusText(b: number): string {
  return b > 0 ? `+${b}` : `−${Math.abs(b)}`
}

function dieLabel(g: Group, dice: DiceMap): string {
  if (g.type !== 'custom') return `${g.count}${g.type}`
  const name = (g.dieId && dice[g.dieId]?.name) || tr('adv.deletedDie')
  return `${g.count} × ${name}`
}

export function groupShort(g: Group, dice: DiceMap = {}): string {
  const parts = [dieLabel(g, dice) + (g.bonus ? bonusText(g.bonus) : '')]
  if (g.mode === 'symbols') parts.push(tr('f.symbols'))
  if (g.mode === 'high') parts.push(trn('f.high', g.n))
  if (g.mode === 'low') parts.push(trn('f.low', g.n))
  if (g.mode === 'successes') parts.push(tr('f.successes', { n: g.n }))
  let s = parts.join(' ')
  if (g.reroll) s += ` · ${tr('f.reroll', { n: g.reroll })}`
  if (g.explode) s += ` · ${tr('f.explode')}`
  return s
}

/** Fórmula corta de toda la tirada. */
export function specFormula(spec: Spec, dice: DiceMap = {}): string {
  if (spec.groups.length === 0) return String(spec.modifier)
  const s = spec.groups.map((g) => groupShort(g, dice)).join(' + ')
  return spec.modifier ? `${s} ${signed(spec.modifier)}` : s
}

/** Regla de un grupo en lenguaje claro, para la casilla del grupo. */
export function ruleText(g: Group): string {
  const parts: string[] = []
  if (g.mode === 'sum') parts.push(g.type === 'custom' ? tr('rule.sumValues') : tr('rule.sum'))
  if (g.mode === 'symbols') parts.push(tr('adv.countSymbols'))
  if (g.mode === 'high') parts.push(trn('rule.high', g.n))
  if (g.mode === 'low') parts.push(trn('rule.low', g.n))
  if (g.mode === 'successes') parts.push(tr('rule.successes', { n: g.n }))
  if (g.reroll) parts.push(trn('rule.reroll', g.reroll))
  if (g.explode) parts.push(tr('rule.explode'))
  return parts.join(' · ')
}

/** Vista previa en lenguaje claro: «Tira 2d20 y quédate con el mayor, +3.» */
export function describe(spec: Spec, dice: DiceMap = {}): string {
  if (spec.groups.length === 0) return tr('d.empty')
  const sentences = spec.groups.map((g) => {
    const name = dieLabel(g, dice) + (g.bonus ? bonusText(g.bonus) : '')
    if (g.type === 'custom') return g.mode === 'symbols' ? tr('d.customSymbols', { dice: name }) : tr('d.customSum', { dice: name })
    const bits: string[] = []
    if (g.reroll) bits.push(trn('d.reroll', g.reroll))
    if (g.explode) bits.push(tr('d.explode', { n: SIDES[g.type] }))
    if (g.mode === 'high') bits.push(trn('d.high', g.n))
    if (g.mode === 'low') bits.push(trn('d.low', g.n))
    if (g.mode === 'successes') bits.push(tr('d.successes', { n: g.n }))
    if (!bits.length) return tr('d.sum', { dice: name })
    const last = bits.pop()!
    return tr('d.roll', { dice: name, rest: bits.length ? ', ' + bits.join(', ') : '', last })
  })
  const mod = spec.modifier ? `, ${spec.modifier > 0 ? '+' : '−'}${Math.abs(spec.modifier)}` : ''
  return sentences.map((s, i) => (i === sentences.length - 1 ? s + mod : s)).join('. ') + '.'
}
