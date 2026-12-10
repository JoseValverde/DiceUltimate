// Mi biblioteca: tiradas guardadas en el dispositivo (V1, sin servidor).
import { READ_ORDER, type DieType, type Pool } from './dice'
import { isSpec, poolToSpec, specFormula, type DiceMap, type GroupType, type Spec } from './advanced'
import type { CustomDie } from './customDice'
import { tr } from '../i18n'

export interface SavedRoll {
  id: string
  name: string
  collection: string
  spec: Spec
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
    && isSpec(r.spec)
}

/** Convierte datos antiguos (pool + modifier) al formato con grupos. */
function migrate(x: unknown): unknown {
  const r = x as { pool?: unknown; modifier?: unknown; spec?: unknown }
  if (r && !r.spec && isPool(r.pool) && Number.isInteger(r.modifier)) {
    const { pool, modifier, ...rest } = r as { pool: Pool; modifier: number }
    return { ...rest, spec: poolToSpec(pool, modifier) }
  }
  return x
}

export function loadRolls(): SavedRoll[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data.map(migrate).filter(isSavedRoll) : []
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

export function makeRoll(input: { name: string; collection: string; spec: Spec }, now = Date.now()): SavedRoll {
  return {
    id: newId(),
    name: input.name.trim().slice(0, NAME_MAX),
    collection: input.collection.trim().slice(0, COLLECTION_MAX),
    spec: { groups: input.spec.groups.map((g) => ({ ...g })), modifier: input.spec.modifier },
    createdAt: now,
    updatedAt: now,
  }
}

export function duplicateRoll(r: SavedRoll, now = Date.now()): SavedRoll {
  return { ...makeRoll({ ...r, name: tr('common.copy', { name: r.name }).slice(0, NAME_MAX) }, now) }
}

/** Colecciones existentes, en orden alfabético. */
export function collections(rolls: SavedRoll[]): string[] {
  return [...new Set(rolls.map((r) => r.collection).filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

function norm(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** Busca por nombre, colección o fórmula, sin distinguir mayúsculas ni acentos. */
export function filterRolls(rolls: SavedRoll[], query: string, collection: string | null, dice: DiceMap = {}): SavedRoll[] {
  const q = norm(query.trim())
  return rolls
    .filter((r) => collection === null || r.collection === collection)
    .filter((r) => !q || norm(`${r.name} ${r.collection} ${specFormula(r.spec, dice)}`).includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

/** Dado principal (el de más caras) para la miniatura, y cuántos dados hay. */
export function thumb(r: SavedRoll): { type: GroupType; count: number } | null {
  const types = new Set<GroupType>(r.spec.groups.map((g) => g.type))
  const type: GroupType | undefined = READ_ORDER.find((t) => types.has(t)) ?? (types.has('custom') ? 'custom' : undefined)
  return type ? { type, count: r.spec.groups.reduce((n, g) => n + g.count, 0) } : null
}

/** JSON de una tirada, en el formato de pack que usará P16. */
export function exportJson(rolls: SavedRoll[], dice: CustomDie[] = []): string {
  return JSON.stringify({
    format: 'dice-rooms-pack',
    version: 1,
    dice: dice.map(({ id, name, collection, faces }) => ({ id, name, collection, faces })),
    rolls: rolls.map(({ name, collection, spec }) => ({ name, collection, groups: spec.groups, modifier: spec.modifier })),
  }, null, 2)
}
