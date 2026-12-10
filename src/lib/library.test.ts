import { describe, expect, it } from 'vitest'
import { poolToSpec } from './advanced'
import { collections, duplicateRoll, exportJson, filterRolls, isSavedRoll, makeRoll, thumb } from './library'

const a = makeRoll({ name: 'Ataque con espada', collection: 'Mi campaña', spec: poolToSpec({ d20: 2 }, 3) }, 1)
const b = makeRoll({ name: 'Disparo de escuadra', collection: 'Wargame 40 mm', spec: poolToSpec({ d6: 10 }, 0) }, 2)
const c = makeRoll({ name: 'Iniciativa', collection: 'Mi campaña', spec: poolToSpec({ d20: 1 }, 2) }, 3)

describe('biblioteca', () => {
  it('lista colecciones sin repetir', () => {
    expect(collections([a, b, c])).toEqual(['Mi campaña', 'Wargame 40 mm'])
  })
  it('filtra por colección y ordena por fecha', () => {
    expect(filterRolls([a, b, c], '', 'Mi campaña').map((r) => r.name)).toEqual(['Iniciativa', 'Ataque con espada'])
  })
  it('busca sin acentos ni mayúsculas, también por fórmula', () => {
    expect(filterRolls([a, b, c], 'CAMPANA', null)).toHaveLength(2)
    expect(filterRolls([a, b, c], '10d6', null).map((r) => r.name)).toEqual(['Disparo de escuadra'])
  })
  it('duplica con id nuevo', () => {
    const d = duplicateRoll(a)
    expect(d.id).not.toBe(a.id)
    expect(d.name).toBe('Ataque con espada (copia)')
    expect(d.spec).toEqual(a.spec)
  })
  it('miniatura con el dado mayor', () => {
    expect(thumb(makeRoll({ name: 'x', collection: '', spec: poolToSpec({ d6: 1, d20: 1 }, 0) }))).toEqual({ type: 'd20', count: 2 })
  })
  it('valida datos guardados', () => {
    expect(isSavedRoll(a)).toBe(true)
    expect(isSavedRoll({ ...a, spec: { groups: [{ type: 'd7' }], modifier: 0 } })).toBe(false)
  })
  it('exporta JSON sin ids internos', () => {
    const j = JSON.parse(exportJson([a]))
    expect(j.format).toBe('dice-rooms-pack')
    expect(j.dice).toEqual([])
    expect(j.rolls[0]).toEqual({ name: 'Ataque con espada', collection: 'Mi campaña', groups: poolToSpec({ d20: 2 }).groups, modifier: 3 })
  })
})
