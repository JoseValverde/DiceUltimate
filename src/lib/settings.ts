// Ajustes (P12), guardados en el dispositivo.
import { LANGS, deviceLang, type Lang } from '../i18n'

export type RollMode = 'flat' | 'numbers'
export type Appearance = 'auto' | 'dark' | 'light'
export type Felt = 'resina' | 'fieltro' | 'madera' | 'pizarra'

export interface Settings {
  mode: RollMode
  appearance: Appearance
  felt: Felt
  sound: boolean
  vibration: boolean
  language: Lang
}

export const DEFAULT_SETTINGS: Settings = { mode: 'flat', appearance: 'auto', felt: 'resina', sound: true, vibration: true, language: 'es' }

export const FELTS: { id: Felt; label: string }[] = [
  { id: 'resina', label: 'Resina' },
  { id: 'fieltro', label: 'Fieltro' },
  { id: 'madera', label: 'Madera' },
  { id: 'pizarra', label: 'Pizarra' },
]

const KEY = 'dice-rooms:settings:v1'

/** Limpia ajustes leídos del dispositivo. Sin idioma guardado, usa el del dispositivo. */
export function sanitizeSettings(x: unknown, fallbackLang: Lang = deviceLang()): Settings {
  const s = (x && typeof x === 'object' ? x : {}) as Partial<Settings>
  return {
    mode: s.mode === 'numbers' ? 'numbers' : 'flat',
    appearance: s.appearance === 'dark' || s.appearance === 'light' ? s.appearance : 'auto',
    felt: FELTS.some((f) => f.id === s.felt) ? (s.felt as Felt) : 'resina',
    sound: s.sound !== false,
    vibration: s.vibration !== false,
    language: LANGS.some((l) => l.id === s.language) ? (s.language as Lang) : fallbackLang,
  }
}

export function loadSettings(): Settings {
  try { return sanitizeSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { return sanitizeSettings(null) }
}

export function saveSettings(s: Settings): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* sin espacio: se usan los ajustes en memoria */ }
}
