// Guardado en el dispositivo. En la V1 todo vive aquí: no hay servidor.
import type { RollResult } from './dice'

const KEY_HISTORY = 'dice-rooms:history:v1'
export const HISTORY_LIMIT = 50

export function loadHistory(): RollResult[] {
  try {
    const raw = localStorage.getItem(KEY_HISTORY)
    const data = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function saveHistory(items: RollResult[]): void {
  try {
    localStorage.setItem(KEY_HISTORY, JSON.stringify(items.slice(0, HISTORY_LIMIT)))
  } catch {
    // Sin espacio o modo privado: la tirada sigue funcionando sin guardar.
  }
}
