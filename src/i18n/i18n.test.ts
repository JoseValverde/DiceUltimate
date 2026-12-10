import { afterEach, describe, expect, it } from 'vitest'
import { DICTS, LANGS, setLang, tr, trn } from '.'
import { es } from './es'

const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')

describe('idiomas', () => {
  afterEach(() => setLang('es'))

  it('los cinco idiomas tienen todos los textos, sin huecos', () => {
    expect(LANGS.map((l) => l.id)).toEqual(['es', 'en', 'fr', 'de', 'pt'])
    for (const { id } of LANGS) {
      const d = DICTS[id]
      expect(Object.keys(d).sort()).toEqual(Object.keys(es).sort())
      for (const [k, v] of Object.entries(d)) expect(v.trim(), `${id} ${k}`).not.toBe('')
    }
  })

  it('cada traducción conserva los mismos huecos {n}, {name}…', () => {
    for (const { id } of LANGS) {
      for (const k of Object.keys(es) as (keyof typeof es)[]) expect(ph(DICTS[id][k]), `${id} ${k}`).toBe(ph(es[k]))
    }
  })

  it('cambia de idioma y rellena huecos y plurales', () => {
    setLang('en')
    expect(trn('dice', 1)).toBe('1 die')
    expect(trn('dice', 3)).toBe('3 dice')
    setLang('de')
    expect(tr('nav.settings')).toBe('Einstellungen')
    setLang('pt')
    expect(tr('picker.addNow', { die: 'd6', n: 2 })).toBe('Adicionar d6, agora 2')
  })
})
