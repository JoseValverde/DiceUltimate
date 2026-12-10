import { describe as d, expect, it } from 'vitest'
import { describe, group, onlySymbols, rerollOne, summarize, selectionToSpec, specToSelection, isSimple, isSpec, normalizeGroup, poolToSpec, rollSpec, specFormula, specToPool } from './advanced'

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

d('dados propios', () => {
  const destino = { id: 'dst', name: 'Destino', collection: '', createdAt: 0, updatedAt: 0, faces: [
    { kind: 'symbol' as const, symbol: 'exito' }, { kind: 'symbol' as const, symbol: 'critico' }, { kind: 'number' as const, value: 2 }, { kind: 'blank' as const },
  ] }
  const dice = { dst: destino }
  it('cuenta símbolos', () => {
    const spec = { groups: [group('custom', 4, { dieId: 'dst', mode: 'symbols' })], modifier: 0 }
    const r = rollSpec(spec, seq(1, 1, 2, 4), dice)
    expect(r.symbols).toEqual([{ label: 'Éxito', count: 2 }, { label: 'Crítico', count: 1 }])
    expect(r.dice.map((x) => x.face)).toEqual([0, 0, 1, 3])
    expect(onlySymbols(spec)).toBe(true)
    expect(describe(spec, dice)).toBe('Tira 4 × Destino y cuenta cada símbolo.')
  })
  it('suma los valores de las caras', () => {
    const r = rollSpec({ groups: [group('custom', 2, { dieId: 'dst' })], modifier: 1 }, seq(3, 3), dice)
    expect(r.total).toBe(5)
  })
  it('un dado borrado no rompe la tirada', () => {
    const r = rollSpec({ groups: [group('custom', 2, { dieId: 'otro' }), group('d6', 1)], modifier: 0 }, seq(4), dice)
    expect(r.missing).toBe(1)
    expect(r.total).toBe(4)
  })
  it('no permite reglas de dados estándar en dados propios', () => {
    expect(normalizeGroup(group('custom', 2, { dieId: 'dst', mode: 'high', explode: true, reroll: 2 }), dice)).toMatchObject({ mode: 'sum', explode: false, reroll: 0 })
  })
})

d('Mi dado en Tirar', () => {
  const dice = { m1: { id: 'm1', name: 'Destino', collection: '', faces: [{ kind: 'symbol' as const, symbol: 'exito' }, { kind: 'blank' as const }], createdAt: 0, updatedAt: 0 } }
  it('tu dado elegido entra en la tirada junto a los normales', () => {
    const s = selectionToSpec({ d6: 2 }, { dieId: 'm1', count: 3 }, 1, dice)
    expect(s.groups.map((g) => [g.type, g.count, g.mode])).toEqual([['d6', 2, 'sum'], ['custom', 3, 'symbols']])
    expect(s.modifier).toBe(1)
  })
  it('un dado borrado no entra', () => {
    expect(selectionToSpec({}, { dieId: 'nada', count: 1 }, 0, dice).groups).toEqual([])
  })
  it('repetir una tirada con tu dado lo deja elegido', () => {
    expect(specToSelection({ groups: [group('d20', 1), group('custom', 2, { dieId: 'm1', mode: 'symbols' })], modifier: 0 }))
      .toEqual({ pool: { d20: 1 }, mine: { dieId: 'm1', count: 2 }, bonus: {} })
    expect(specToSelection({ groups: [group('d6', 3, { mode: 'high', n: 1 })], modifier: 0 })).toBeNull()
  })
})

d('volver a tirar un dado', () => {
  const seq = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length] - 1 }
  it('solo cambia ese dado y recalcula el total', () => {
    const spec = { groups: [group('d6', 2), group('d20', 1)], modifier: 1 }
    const r = rollSpec(spec, seq([2, 3, 10]))
    expect(r.total).toBe(16)
    const r2 = rerollOne(spec, r, 2, seq([18]))
    expect(r2.dice.map((x) => x.value)).toEqual([2, 3, 18])
    expect(r2.total).toBe(24)
    expect(r2.dice[2].manual).toBe(1)
    expect(r2.dice[0].manual).toBeUndefined()
  })
  it('respeta mayores y éxitos del grupo', () => {
    const adv = { groups: [group('d20', 2, { mode: 'high', n: 1 })], modifier: 0 }
    const r = rollSpec(adv, seq([5, 12]))
    expect(r.total).toBe(12)
    const r2 = rerollOne(adv, r, 0, seq([17]))
    expect(r2.total).toBe(17)
    expect(r2.dice.map((x) => x.dropped)).toEqual([false, true])
    const pool = { groups: [group('d6', 3, { mode: 'successes', n: 5 })], modifier: 0 }
    const p = rollSpec(pool, seq([1, 5, 6]))
    expect(p.successes).toBe(2)
    expect(rerollOne(pool, p, 0, seq([6])).successes).toBe(3)
  })
  it('summarize da lo mismo que la tirada original', () => {
    const spec = { groups: [group('d8', 3, { mode: 'low', n: 2 }), group('d4', 2)], modifier: -2 }
    const r = rollSpec(spec)
    expect(summarize(spec, r.dice).total).toBe(r.total)
  })
})

d('bonos', () => {
  const seq = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length] - 1 }
  it('el bono de un grupo se suma una vez, y el de la tirada aparte', () => {
    const spec = selectionToSpec({ d6: 2, d20: 1 }, null, 3, {}, { d6: 2, d20: 5 })
    expect(specFormula(spec)).toBe('1d20+5 + 2d6+2 + 3')
    const r = rollSpec(spec, seq([13, 4, 3]))
    expect(r.total).toBe(13 + 5 + 4 + 3 + 2 + 3)
    expect(rerollOne(spec, r, 0, seq([1])).total).toBe(1 + 5 + 4 + 3 + 2 + 3)
  })
  it('no se suma en grupos de éxitos y se limita a ±999', () => {
    expect(normalizeGroup(group('d6', 3, { mode: 'successes', n: 5, bonus: 4 })).bonus).toBe(0)
    expect(normalizeGroup(group('d6', 1, { bonus: 5000 })).bonus).toBe(999)
    expect(normalizeGroup(group('d6', 1, { mode: 'high', n: 1, bonus: -2 })).bonus).toBe(-2)
  })
  it('repetir una tirada con bonos los recupera en Tirar', () => {
    expect(specToSelection(selectionToSpec({ d8: 1 }, null, 0, {}, { d8: -1 }))?.bonus).toEqual({ d8: -1 })
  })
})
