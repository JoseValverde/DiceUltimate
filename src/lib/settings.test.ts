import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings'

describe('ajustes', () => {
  it('usa valores por defecto con datos raros', () => {
    expect(sanitizeSettings(null, 'es')).toEqual(DEFAULT_SETTINGS)
    expect(sanitizeSettings({ mode: '3d', felt: 'oro', sound: 'no' }, 'es')).toEqual(DEFAULT_SETTINGS)
  })
  it('respeta valores válidos', () => {
    expect(sanitizeSettings({ mode: 'numbers', appearance: 'light', felt: 'madera', sound: false, vibration: false }, 'es'))
      .toEqual({ mode: 'numbers', appearance: 'light', felt: 'madera', sound: false, vibration: false, language: 'es' })
  })
  it('guarda el idioma elegido y, si no hay, usa el del dispositivo', () => {
    expect(sanitizeSettings({ language: 'de' }, 'es').language).toBe('de')
    expect(sanitizeSettings({ language: 'xx' }, 'fr').language).toBe('fr')
  })
})
