import { describe, expect, it } from 'vitest'
import { cleanDie, dieErrors, faceLabel, faceText, faceValue, isCustomDie, newDie, resizeFaces, filterDice } from './customDice'

describe('dados propios', () => {
  it('un dado nuevo tiene 6 caras numeradas', () => {
    const d = newDie()
    expect(d.faces.map(faceValue)).toEqual([1, 2, 3, 4, 5, 6])
    expect(isCustomDie(d)).toBe(true)
  })
  it('cambiar el número de caras conserva las existentes', () => {
    const faces = resizeFaces([{ kind: 'symbol', symbol: 'exito' }, { kind: 'blank' }], 4)
    expect(faces).toHaveLength(4)
    expect(faces[0].kind).toBe('symbol')
    expect(resizeFaces(faces, 1)).toHaveLength(2)
    expect(resizeFaces(faces, 99)).toHaveLength(30)
  })
  it('la etiqueta manda; si no hay, cuenta el nombre del símbolo', () => {
    expect(faceLabel({ kind: 'symbol', symbol: 'exito' })).toBe('Éxito')
    expect(faceLabel({ kind: 'image', image: 'data:image/png;base64,AA', label: 'Éxito' })).toBe('Éxito')
    expect(faceLabel({ kind: 'number', value: 3 })).toBeNull()
    expect(faceLabel({ kind: 'blank' })).toBeNull()
  })
  it('texto de cara', () => {
    expect(faceText({ kind: 'blank' })).toBe('En blanco')
    expect(faceText({ kind: 'number', value: 2 })).toBe('2')
  })
  it('valida y explica errores', () => {
    const d = { ...newDie(), faces: [{ kind: 'image' as const }, { kind: 'blank' as const }] }
    expect(dieErrors(d)).toEqual(['Ponle un nombre al dado, por ejemplo «Dado de destino».', 'La cara 1 es un gráfico propio, pero falta la imagen.'])
    expect(isCustomDie(d)).toBe(false)
    expect(isCustomDie({ ...newDie(), faces: [{ kind: 'symbol', symbol: 'no-existe' }, { kind: 'blank' }] })).toBe(false)
  })
  it('limpia datos sobrantes al guardar', () => {
    const d = cleanDie({ ...newDie(), name: '  Destino ', faces: [{ kind: 'blank', label: 'x', symbol: 'exito' }, { kind: 'symbol', symbol: 'exito', image: 'data:' }] })
    expect(d.name).toBe('Destino')
    expect(d.faces).toEqual([{ kind: 'blank' }, { kind: 'symbol', symbol: 'exito' }])
  })
  it('busca por nombre y por caras', () => {
    const a = { ...newDie(1), name: 'Destino', faces: [{ kind: 'symbol' as const, symbol: 'critico' }, { kind: 'blank' as const }] }
    const b = { ...newDie(2), name: 'Moral' }
    expect(filterDice([a, b], 'critico', null).map((d) => d.name)).toEqual(['Destino'])
  })
})
