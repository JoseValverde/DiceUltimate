import { describe, expect, it } from 'vitest'
import { importPack, parsePack } from './pack'
import { exportJson, makeRoll } from './library'
import { group } from './advanced'

const png = 'data:image/png;base64,iVBORw0KGgo='
const base = {
  format: 'dice-rooms-pack', version: 1, name: 'Escaramuzas 28 mm', author: 'usuario_comunidad', packVersion: '1.2',
  dice: [{ id: 'dmg', name: 'Daño', faces: [{ kind: 'symbol', symbol: 'impacto' }, { kind: 'image', image: png, label: 'Crítico' }, { kind: 'blank' }] }],
  rolls: [
    { name: 'Disparo', groups: [{ type: 'd6', count: 10, mode: 'successes', n: 5 }], modifier: 0 },
    { name: 'Daño', groups: [{ type: 'custom', dieId: 'dmg', count: 3, mode: 'symbols' }] },
    { name: 'Iniciativa', pool: { d20: 1 }, modifier: 2 },
  ],
}
const parse = (x: unknown) => parsePack(JSON.stringify(x))

describe('parsePack', () => {
  it('lee un pack correcto', () => {
    const r = parse(base)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.pack.name).toBe('Escaramuzas 28 mm')
    expect(r.pack.dice).toHaveLength(1)
    expect(r.pack.rolls.map((x) => x.name)).toEqual(['Disparo', 'Daño', 'Iniciativa'])
    expect(r.pack.imageProblems).toEqual([])
  })
  it('explica los errores en lenguaje claro', () => {
    expect(parsePack('{ hola')).toMatchObject({ ok: false, error: expect.stringContaining('no es un JSON válido') })
    expect(parse({ ...base, format: 'otro' })).toMatchObject({ ok: false, error: expect.stringContaining('no parece un pack') })
    expect(parse({ ...base, version: 9 })).toMatchObject({ ok: false, error: expect.stringContaining('versión más nueva') })
    expect(parse({ ...base, dice: [{ id: 'x', name: 'Moral', faces: [{ kind: 'number' }, { kind: 'blank' }] }], rolls: [] }))
      .toEqual({ ok: false, error: 'La cara 1 del dado «Moral» es de número, pero no tiene valor.' })
    expect(parse({ ...base, rolls: [{ name: 'X', groups: [{ type: 'custom', dieId: 'nope' }] }] }))
      .toMatchObject({ ok: false, error: expect.stringContaining('no viene en el pack') })
    expect(parse({ format: 'dice-rooms-pack', version: 1 })).toMatchObject({ ok: false, error: expect.stringContaining('vacío') })
  })
  it('una imagen demasiado grande es un problema que se puede saltar', () => {
    const big = 'data:image/png;base64,' + 'A'.repeat(800 * 1024)
    const r = parse({ ...base, dice: [{ ...base.dice[0], faces: [{ kind: 'image', image: big, label: 'Éxito' }, { kind: 'blank' }] }] })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.pack.imageProblems[0].message).toMatch(/La cara 1 del dado «Daño» usa una imagen de 600 KB\. El máximo por imagen es 500 KB\./)
    expect(r.pack.dice[0].faces[0].kind).toBe('blank')
  })
})

describe('importPack', () => {
  it('da ids nuevos, enlaza las tiradas con sus dados y usa la colección elegida', () => {
    const r = parse(base)
    if (!r.ok) throw new Error(r.error)
    const out = importPack(r.pack, 'Wargame 28 mm')
    expect(out.dice[0].id).not.toBe('dmg')
    expect(out.rolls[1].spec.groups[0].dieId).toBe(out.dice[0].id)
    expect(out.rolls.every((x) => x.collection === 'Wargame 28 mm')).toBe(true)
    expect(out.rolls[2].spec.modifier).toBe(2)
  })
  it('lo exportado se vuelve a importar igual', () => {
    const d = { id: 'a', name: 'Destino', collection: '', createdAt: 0, updatedAt: 0, faces: [{ kind: 'symbol' as const, symbol: 'exito' }, { kind: 'blank' as const }] }
    const roll = makeRoll({ name: 'Destino ×4', collection: '', spec: { groups: [group('custom', 4, { dieId: 'a', mode: 'symbols' })], modifier: 0 } })
    const r = parsePack(exportJson([roll], [d]))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    const out = importPack(r.pack, 'Mi juego')
    expect(out.dice[0].faces).toEqual(d.faces)
    expect(out.rolls[0].spec.groups[0]).toMatchObject({ type: 'custom', count: 4, mode: 'symbols', dieId: out.dice[0].id })
  })
})
