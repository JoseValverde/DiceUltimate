// Motor de tiradas de Dice! Rooms (V1, todo en el dispositivo).

export const DIE_TYPES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'] as const
export type DieType = (typeof DIE_TYPES)[number]

export const SIDES: Record<DieType, number> = {
  d4: 4, d6: 6, d8: 8, d10: 10, d12: 12, d20: 20, d100: 100,
}

export type Pool = Partial<Record<DieType, number>>

export interface DieResult { type: DieType; value: number }

export interface RollResult {
  id: string
  at: number
  pool: Pool
  modifier: number
  dice: DieResult[]
  total: number
  /** Nombre, si viene de una tirada guardada. */
  name?: string
}

export const MAX_DICE_PER_TYPE = 99
export const MAX_MODIFIER = 999

/** Entero aleatorio uniforme en [1, sides], sin sesgo de módulo. */
export function rollDie(sides: number, rand: (max: number) => number = secureRandomInt): number {
  return rand(sides) + 1
}

/** Entero uniforme en [0, max) con crypto.getRandomValues y rechazo. */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) throw new RangeError('max debe ser un entero positivo')
  const limit = Math.floor(0x1_0000_0000 / max) * max
  const buf = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) return buf[0] % max
  }
}

export function diceCount(pool: Pool): number {
  return DIE_TYPES.reduce((n, t) => n + (pool[t] ?? 0), 0)
}

/** Orden de lectura: de mayor a menor, como en «1d20 + 1d6 + 2». */
export const READ_ORDER: DieType[] = [...DIE_TYPES].reverse()

/** Fórmula legible: «1d20 + 1d6 + 2». */
export function formula(pool: Pool, modifier: number): string {
  const dice = READ_ORDER.filter((t) => (pool[t] ?? 0) > 0).map((t) => `${pool[t]}${t}`).join(' + ')
  if (!dice) return String(modifier)
  if (modifier === 0) return dice
  return `${dice} ${modifier > 0 ? '+' : '−'} ${Math.abs(modifier)}`
}

export function roll(
  pool: Pool,
  modifier = 0,
  rand: (max: number) => number = secureRandomInt,
  now: number = Date.now(),
): RollResult {
  const dice: DieResult[] = []
  for (const type of READ_ORDER) {
    const n = pool[type] ?? 0
    for (let i = 0; i < n; i++) dice.push({ type, value: rollDie(SIDES[type], rand) })
  }
  const total = dice.reduce((s, d) => s + d.value, 0) + modifier
  return { id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: now, pool: { ...pool }, modifier, dice, total }
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}
