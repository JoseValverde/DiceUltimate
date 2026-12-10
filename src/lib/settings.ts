// Ajustes (P12), guardados en el dispositivo.
export type RollMode = 'flat' | 'numbers'
export type Appearance = 'auto' | 'dark' | 'light'
export type Felt = 'resina' | 'fieltro' | 'madera' | 'pizarra'

export interface Settings {
  mode: RollMode
  appearance: Appearance
  felt: Felt
  sound: boolean
  vibration: boolean
  language: 'es'
}

export const DEFAULT_SETTINGS: Settings = { mode: 'flat', appearance: 'auto', felt: 'resina', sound: true, vibration: true, language: 'es' }

export const FELTS: { id: Felt; label: string }[] = [
  { id: 'resina', label: 'Resina' },
  { id: 'fieltro', label: 'Fieltro' },
  { id: 'madera', label: 'Madera' },
  { id: 'pizarra', label: 'Pizarra' },
]

const KEY = 'dice-rooms:settings:v1'

export function sanitizeSettings(x: unknown): Settings {
  const s = (x && typeof x === 'object' ? x : {}) as Partial<Settings>
  return {
    mode: s.mode === 'numbers' ? 'numbers' : 'flat',
    appearance: s.appearance === 'dark' || s.appearance === 'light' ? s.appearance : 'auto',
    felt: FELTS.some((f) => f.id === s.felt) ? (s.felt as Felt) : 'resina',
    sound: s.sound !== false,
    vibration: s.vibration !== false,
    language: 'es',
  }
}

export function loadSettings(): Settings {
  try { return sanitizeSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { return DEFAULT_SETTINGS }
}

export function saveSettings(s: Settings): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* sin espacio: se usan los ajustes en memoria */ }
}
