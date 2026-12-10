// Guardado en el dispositivo. En la V1 todo vive aquí: no hay servidor.
import { isSpec, type DieOutcome, type Spec } from './advanced'

/** Una tirada ya hecha, para el resultado y el historial de P01. */
export interface RollRecord {
  id: string
  at: number
  name?: string
  spec: Spec
  dice: DieOutcome[]
  total: number
  successes: number | null
}

const KEY_HISTORY = 'dice-rooms:history:v2'
export const HISTORY_LIMIT = 50

function isRecord(x: unknown): x is RollRecord {
  const r = x as RollRecord
  return !!r && typeof r.id === 'string' && isSpec(r.spec) && Array.isArray(r.dice) && Number.isFinite(r.total)
}

export function loadHistory(): RollRecord[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY_HISTORY) ?? '[]')
    return Array.isArray(data) ? data.filter(isRecord) : []
  } catch {
    return []
  }
}

export function saveHistory(items: RollRecord[]): void {
  try {
    localStorage.setItem(KEY_HISTORY, JSON.stringify(items.slice(0, HISTORY_LIMIT)))
  } catch {
    // Sin espacio o modo privado: la tirada sigue funcionando sin guardar.
  }
}
