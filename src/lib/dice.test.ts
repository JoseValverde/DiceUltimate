import { describe, expect, it } from 'vitest'
import { diceCount, formula, roll, secureRandomInt, SIDES, DIE_TYPES } from './dice'

describe('secureRandomInt', () => {
  it('se queda dentro del rango', () => {
    for (let i = 0; i < 5000; i++) {
      const v = secureRandomInt(6)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(6)
    }
  })
  it('reparte de forma aproximadamente uniforme', () => {
    const counts = new Array(20).fill(0)
    const N = 200000
    for (let i = 0; i < N; i++) counts[secureRandomInt(20)]++
    for (const c of counts) expect(Math.abs(c - N / 20)).toBeLessThan(N / 20 * 0.06)
  })
  it('rechaza valores no válidos', () => {
    expect(() => secureRandomInt(0)).toThrow()
  })
})

describe('roll', () => {
  it('suma dados y modificador', () => {
    const r = roll({ d20: 1, d6: 1 }, 2, (max) => max - 1)
    expect(r.dice).toEqual([{ type: 'd20', value: 20 }, { type: 'd6', value: 6 }])
    expect(r.total).toBe(28)
  })
  it('cada tipo respeta sus caras', () => {
    for (const t of DIE_TYPES) {
      const r = roll({ [t]: 50 }, 0)
      for (const d of r.dice) {
        expect(d.value).toBeGreaterThanOrEqual(1)
        expect(d.value).toBeLessThanOrEqual(SIDES[t])
      }
    }
  })
  it('sin dados devuelve el modificador', () => {
    expect(roll({}, 3).total).toBe(3)
  })
})

describe('formula y conteo', () => {
  it('escribe la fórmula', () => {
    expect(formula({ d20: 1, d6: 1 }, 2)).toBe('1d20 + 1d6 + 2')
    expect(formula({ d6: 2 }, -1)).toBe('2d6 − 1')
    expect(formula({ d8: 3 }, 0)).toBe('3d8')
  })
  it('cuenta dados', () => {
    expect(diceCount({ d6: 2, d100: 1 })).toBe(3)
  })
})
