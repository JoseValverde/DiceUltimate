// Mi biblioteca: tiradas guardadas en el dispositivo (V1, sin servidor).
import { READ_ORDER, diceCount, formula, type DieType, type Pool } from './dice'

export interface SavedRoll {
  id: string
  name: string
  collection: string
  pool: Pool
  modifier: number
  createdAt: number
  updatedAt: number
}

const KEY = 'dice-rooms:library:rolls:v1'
export const NAME_MAX = 60
export const COLLECTION_MAX = 40

export function newId(): string {
  return typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function isPool(p: unknown): p is Pool {
  return !!p && typeof p === 'object' && Object.entries(p).every(([k, v]) => READ_ORDER.includes(k as DieType) && Number.isInteger(v) && (v as number) > 0)
}

export function isSavedRoll(x: unknown): x is SavedRoll {
  const r = x as SavedRoll
  return !!r && typeof r.id === 'string' && typeof r.name === 'string' && typeof r.collection === 'string'
    && isPool(r.pool) && Number.isInteger(r.modifier)
}

export function loadRolls(): SavedRoll[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data.filter(isSavedRoll) : []
  } catch {
    return []
  }
}

export function saveRolls(rolls: SavedRoll[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(rolls))
    return true
  } catch {
    return false
  }
}

export function makeRoll(input: { name: string; collection: string; pool: Pool; modifier: number }, now = Date.now()): SavedRoll {
  return {
    id: newId(),
    name: input.name.trim().slice(0, NAME_MAX),
    collection: input.collection.trim().slice(0, COLLECTION_MAX),
    pool: { ...input.pool },
    modifier: input.modifier,
    createdAt: now,
    updatedAt: now,
  }
}

export function duplicateRoll(r: SavedRoll, now = Date.now()): SavedRoll {
  return { ...makeRoll({ ...r, name: `${r.name} (copia)`.slice(0, NAME_MAX) }, now) }
}

/** Colecciones existentes, en orden alfabético. */
export function collections(rolls: SavedRoll[]): string[] {
  return [...new Set(rolls.map((r) => r.collection).filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

function norm(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** Busca por nombre, colección o fórmula, sin distinguir mayúsculas ni acentos. */
export function filterRolls(rolls: SavedRoll[], query: string, collection: string | null): SavedRoll[] {
  const q = norm(query.trim())
  return rolls
    .filter((r) => collection === null || r.collection === collection)
    .filter((r) => !q || norm(`${r.name} ${r.collection} ${formula(r.pool, r.modifier)}`).includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

/** Dado principal (el de más caras) para la miniatura, y cuántos dados hay. */
export function thumb(r: SavedRoll): { type: DieType; count: number } | null {
  const type = READ_ORDER.find((t) => (r.pool[t] ?? 0) > 0)
  return type ? { type, count: diceCount(r.pool) } : null
}

/** JSON de una tirada, en el formato de pack que usará P16. */
export function exportJson(rolls: SavedRoll[]): string {
  return JSON.stringify({
    format: 'dice-rooms-pack',
    version: 1,
    rolls: rolls.map(({ name, collection, pool, modifier }) => ({ name, collection, pool, modifier })),
  }, null, 2)
}
