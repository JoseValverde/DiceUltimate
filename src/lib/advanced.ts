// Tirada avanzada (P02): grupos de dados con reglas. Todo se calcula en el dispositivo.
import { DIE_TYPES, MAX_DICE_PER_TYPE, MAX_MODIFIER, READ_ORDER, SIDES, secureRandomInt, type DieType, type Pool } from './dice'
import { faceLabel, faceValue, type CustomDie } from './customDice'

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
    return { type: 'custom', dieId: g.dieId, count, mode, n: 1, reroll: 0, explode: false }
  }
  const sides = SIDES[g.type]
  const mode: Mode = MODES.includes(g.mode) && g.mode !== 'symbols' ? g.mode : 'sum'
  const n = mode === 'successes' ? clampInt(g.n, 1, sides) : mode === 'sum' ? 1 : clampInt(g.n, 1, count)
  return { type: g.type, count, mode, n, reroll: clampInt(g.reroll, 0, sides - 1), explode: !!g.explode }
}

function clampInt(v: unknown, min: number, max: number): number {
  const n = Number.isFinite(v) ? Math.round(v as number) : min
  return Math.min(max, Math.max(min, n))
}

export function isGroup(x: unknown): x is Group {
  const g = x as Group
  return !!g && (DIE_TYPES.includes(g.type as DieType) || (g.type === 'custom' && typeof g.dieId === 'string'))
    && Number.isInteger(g.count) && g.count > 0 && MODES.includes(g.mode) && Number.isInteger(g.n) && Number.isInteger(g.reroll) && typeof g.explode === 'boolean'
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
      total += out.filter((d) => !d.dropped).reduce((s, d) => s + d.value, 0)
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
function dieLabel(g: Group, dice: DiceMap): string {
  if (g.type !== 'custom') return `${g.count}${g.type}`
  const name = (g.dieId && dice[g.dieId]?.name) || 'dado borrado'
  return `${g.count} × ${name}`
}

export function groupShort(g: Group, dice: DiceMap = {}): string {
  const parts = [dieLabel(g, dice)]
  if (g.mode === 'symbols') parts.push('· símbolos')
  if (g.mode === 'high') parts.push(g.n === 1 ? 'mayor' : `${g.n} mayores`)
  if (g.mode === 'low') parts.push(g.n === 1 ? 'menor' : `${g.n} menores`)
  if (g.mode === 'successes') parts.push(`éxitos ≥${g.n}`)
  let s = parts.join(' ')
  if (g.reroll) s += ` · repite ≤${g.reroll}`
  if (g.explode) s += ' · explotan'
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
  if (g.mode === 'sum') parts.push(g.type === 'custom' ? 'Sumar los valores' : 'Sumar')
  if (g.mode === 'symbols') parts.push('Contar símbolos')
  if (g.mode === 'high') parts.push(g.n === 1 ? 'Quedarse con el mayor (ventaja)' : `Quedarse con los ${g.n} mayores`)
  if (g.mode === 'low') parts.push(g.n === 1 ? 'Quedarse con el menor (desventaja)' : `Quedarse con los ${g.n} menores`)
  if (g.mode === 'successes') parts.push(`Éxitos con ${g.n} o más`)
  if (g.reroll) parts.push(g.reroll === 1 ? 'repetir los 1' : `repetir los ${g.reroll} o menos`)
  if (g.explode) parts.push('explotan con el máximo')
  return parts.join(' · ')
}

/** Vista previa en lenguaje claro: «Tira 2d20 y quédate con el mayor, +3.» */
export function describe(spec: Spec, dice: DiceMap = {}): string {
  if (spec.groups.length === 0) return 'Añade un grupo de dados para empezar.'
  const sentences = spec.groups.map((g) => {
    const name = dieLabel(g, dice)
    if (g.type === 'custom') return g.mode === 'symbols' ? `Tira ${name} y cuenta cada símbolo` : `Tira ${name} y suma sus valores`
    const bits: string[] = []
    if (g.reroll) bits.push(g.reroll === 1 ? 'repite los 1' : `repite los ${g.reroll} o menos`)
    if (g.explode) bits.push(`los ${SIDES[g.type]} explotan`)
    if (g.mode === 'high') bits.push(g.n === 1 ? 'quédate con el mayor' : `quédate con los ${g.n} mayores`)
    if (g.mode === 'low') bits.push(g.n === 1 ? 'quédate con el menor' : `quédate con los ${g.n} menores`)
    if (g.mode === 'successes') bits.push(`cuenta los ≥${g.n}`)
    if (!bits.length) return `Tira ${name} y suma`
    const last = bits.pop()!
    return `Tira ${name}${bits.length ? ', ' + bits.join(', ') : ''} y ${last}`
  })
  const mod = spec.modifier ? `, ${spec.modifier > 0 ? '+' : '−'}${Math.abs(spec.modifier)}` : ''
  return sentences.map((s, i) => (i === sentences.length - 1 ? s + mod : s)).join('. ') + '.'
}
