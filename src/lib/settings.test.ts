import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings'

describe('ajustes', () => {
  it('usa valores por defecto con datos raros', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(sanitizeSettings({ mode: '3d', felt: 'oro', sound: 'no' })).toEqual(DEFAULT_SETTINGS)
  })
  it('respeta valores válidos', () => {
    expect(sanitizeSettings({ mode: 'numbers', appearance: 'light', felt: 'madera', sound: false, vibration: false }))
      .toEqual({ mode: 'numbers', appearance: 'light', felt: 'madera', sound: false, vibration: false, language: 'es' })
  })
})
