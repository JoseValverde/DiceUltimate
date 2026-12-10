import { describe as d, expect, it } from 'vitest'
import { describe, group, isSimple, isSpec, normalizeGroup, poolToSpec, rollSpec, specFormula, specToPool } from './advanced'

/** Generador que devuelve una secuencia fija de valores (1..caras). */
const seq = (...vals: number[]) => { let i = 0; return () => vals[i++ % vals.length] - 1 }

d('rollSpec', () => {
  it('ventaja: se queda con el mayor de 2d20', () => {
    const r = rollSpec({ groups: [group('d20', 2, { mode: 'high', n: 1 })], modifier: 3 }, seq(7, 15))
    expect(r.total).toBe(18)
    expect(r.dice.map((x) => x.dropped)).toEqual([true, false])
  })
  it('desventaja: se queda con el menor', () => {
    const r = rollSpec({ groups: [group('d20', 2, { mode: 'low', n: 1 })], modifier: 0 }, seq(7, 15))
    expect(r.total).toBe(7)
  })
  it('cuenta éxitos ≥5 y repite los 1 una vez', () => {
    // 1→repite→6 (éxito), 5 (éxito), 3, 1→repite→1 (sigue 1, no se repite otra vez)
    const r = rollSpec({ groups: [group('d6', 4, { mode: 'successes', n: 5, reroll: 1 })], modifier: 0 }, seq(1, 6, 5, 3, 1, 1))
    expect(r.successes).toBe(2)
    expect(r.dice.map((x) => x.value)).toEqual([6, 5, 3, 1])
    expect(r.dice[0].rerolled).toBe(true)
    expect(r.total).toBe(0)
  })
  it('los dados explotan con el máximo y suman', () => {
    const r = rollSpec({ groups: [group('d6', 1, { explode: true })], modifier: 0 }, seq(6, 6, 2))
    expect(r.total).toBe(14)
    expect(r.dice[0].rolls).toEqual([6, 6, 2])
  })
  it('las explosiones tienen límite', () => {
    const r = rollSpec({ groups: [group('d4', 1, { explode: true })], modifier: 0 }, seq(4))
    expect(r.dice[0].rolls.length).toBe(21)
  })
  it('mezcla grupos de suma y de éxitos', () => {
    const r = rollSpec({ groups: [group('d20', 1), group('d6', 2, { mode: 'successes', n: 4 })], modifier: 2 }, seq(10, 4, 2))
    expect(r.total).toBe(12)
    expect(r.successes).toBe(1)
  })
  it('valores siempre dentro de rango con aleatoriedad real', () => {
    const r = rollSpec({ groups: [group('d100', 50, { reroll: 10 })], modifier: 0 })
    for (const x of r.dice) { expect(x.value).toBeGreaterThanOrEqual(1); expect(x.value).toBeLessThanOrEqual(100) }
  })
})

d('normalizeGroup', () => {
  it('no deja quedarse con más dados de los que hay ni pedir éxitos imposibles', () => {
    expect(normalizeGroup(group('d20', 2, { mode: 'high', n: 5 })).n).toBe(2)
    expect(normalizeGroup(group('d6', 3, { mode: 'successes', n: 9 })).n).toBe(6)
    expect(normalizeGroup(group('d6', 3, { reroll: 6 })).reroll).toBe(5)
  })
})

d('textos', () => {
  const spec = { groups: [group('d20', 2, { mode: 'high', n: 1 }), group('d6', 10, { mode: 'successes', n: 5, reroll: 1 })], modifier: 3 }
  it('describe en lenguaje claro', () => {
    expect(describe(spec)).toBe('Tira 2d20 y quédate con el mayor. Tira 10d6, repite los 1 y cuenta los ≥5, +3.')
  })
  it('fórmula corta', () => {
    expect(specFormula(spec)).toBe('2d20 mayor + 10d6 éxitos ≥5 · repite ≤1 + 3')
  })
})

d('conversión', () => {
  it('pool ↔ spec', () => {
    const s = poolToSpec({ d6: 2, d20: 1 }, 1)
    expect(isSimple(s)).toBe(true)
    expect(specToPool(s)).toEqual({ d6: 2, d20: 1 })
    expect(isSimple({ groups: [group('d6', 1, { explode: true })], modifier: 0 })).toBe(false)
  })
  it('valida', () => {
    expect(isSpec(poolToSpec({ d6: 1 }))).toBe(true)
    expect(isSpec({ groups: [{ type: 'd7' }], modifier: 0 })).toBe(false)
  })
})
