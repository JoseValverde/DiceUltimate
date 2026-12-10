// Packs JSON (P16): formato abierto para compartir dados y tiradas fuera de la app.
//
// {
//   "format": "dice-rooms-pack", "version": 1,
//   "name": "Escaramuzas 28 mm", "author": "…", "packVersion": "1.2",
//   "dice":  [{ "id": "dmg", "name": "Daño", "faces": [{ "kind": "symbol", "symbol": "impacto" }, …] }],
//   "rolls": [{ "name": "Disparo", "groups": [{ "type": "d6", "count": 10, "mode": "successes", "n": 5 }], "modifier": 0 }]
// }
import { group, isSpec, normalizeGroup, type Group, type Spec } from './advanced'
import { DIE_TYPES, type DieType } from './dice'
import { IMAGE_MAX_BYTES, MAX_FACES, MIN_FACES, cleanDie, isFace, type CustomDie, type Face } from './customDice'
import { SYMBOL_BY_ID } from './symbols'
import { makeRoll, newId, type SavedRoll } from './library'

export const PACK_FORMAT = 'dice-rooms-pack'
export const PACK_VERSION = 1
export const PACK_MAX_BYTES = 20 * 1024 * 1024

/** Un problema que se puede saltar: la imagen de una cara no vale. */
export interface ImageProblem { die: number; face: number; message: string }

export interface ParsedPack {
  name: string
  author: string
  packVersion: string
  dice: { id: string; name: string; faces: Face[] }[]
  rolls: { name: string; spec: Spec }[]
  imageProblems: ImageProblem[]
}

export type ParseResult = { ok: true; pack: ParsedPack } | { ok: false; error: string }

const str = (v: unknown, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

function imageBytes(dataUrl: string): number {
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  return Math.floor((b64.length * 3) / 4)
}

const fmtSize = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.round(n / 1024)} KB`)

function parseFace(raw: unknown, where: string): { face: Face; problem?: string } | { error: string } {
  const f = raw as Record<string, unknown>
  if (!f || typeof f !== 'object') return { error: `${where} no es válida.` }
  const kind = f.kind
  if (kind !== 'number' && kind !== 'symbol' && kind !== 'image' && kind !== 'blank') {
    return { error: `${where} tiene un tipo desconocido («${String(kind)}»). Usa number, symbol, image o blank.` }
  }
  const face: Face = { kind }
  if (f.value !== undefined) {
    if (typeof f.value !== 'number' || !Number.isFinite(f.value)) return { error: `${where} tiene un valor que no es un número.` }
    face.value = Math.round(f.value)
  }
  if (kind === 'number' && face.value === undefined) return { error: `${where} es de número, pero no tiene valor.` }
  const label = str(f.label, 24)
  if (label) face.label = label
  if (kind === 'symbol') {
    if (typeof f.symbol !== 'string' || !SYMBOL_BY_ID[f.symbol]) return { error: `${where} usa un símbolo que no existe («${String(f.symbol)}»).` }
    face.symbol = f.symbol
  }
  if (kind === 'image') {
    const img = f.image
    if (typeof img !== 'string' || !/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(img)) {
      return { face: { kind: 'blank' }, problem: `${where} no trae una imagen válida (PNG, JPG, WebP o SVG).` }
    }
    const bytes = imageBytes(img)
    if (bytes > IMAGE_MAX_BYTES) return { face: { kind: 'blank' }, problem: `${where} usa una imagen de ${fmtSize(bytes)}. El máximo por imagen es ${fmtSize(IMAGE_MAX_BYTES)}.` }
    face.image = img
  }
  return { face }
}

function parseGroup(raw: unknown, dieIds: Set<string>, where: string): Group | string {
  const g = raw as Record<string, unknown>
  if (!g || typeof g !== 'object') return `${where} no es válido.`
  const type = g.type
  const count = typeof g.count === 'number' ? g.count : 1
  if (type === 'custom') {
    if (typeof g.dieId !== 'string' || !dieIds.has(g.dieId)) return `${where} usa un dado propio que no viene en el pack.`
    return normalizeGroup(group('custom', count, { dieId: g.dieId, mode: g.mode === 'symbols' ? 'symbols' : 'sum' }))
  }
  if (!DIE_TYPES.includes(type as DieType)) return `${where} usa un tipo de dado desconocido («${String(type)}»).`
  return normalizeGroup(group(type as DieType, count, {
    mode: (['sum', 'high', 'low', 'successes'] as const).find((m) => m === g.mode) ?? 'sum',
    n: typeof g.n === 'number' ? g.n : 1,
    reroll: typeof g.reroll === 'number' ? g.reroll : 0,
    explode: g.explode === true,
  }))
}

export function parsePack(text: string): ParseResult {
  if (text.length > PACK_MAX_BYTES) return { ok: false, error: `El archivo pesa ${fmtSize(text.length)}. El máximo es ${fmtSize(PACK_MAX_BYTES)}.` }
  let data: Record<string, unknown>
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: 'El texto no es un JSON válido. Comprueba que lo has copiado entero, desde la primera «{» hasta la última «}».' }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, error: 'Esto no parece un pack de Dice! Rooms.' }
  if (data.format !== PACK_FORMAT) return { ok: false, error: `Esto no parece un pack de Dice! Rooms: falta «"format": "${PACK_FORMAT}"».` }
  if (typeof data.version !== 'number' || data.version > PACK_VERSION) {
    return { ok: false, error: 'Este pack se hizo con una versión más nueva de Dice! Rooms. Actualiza la app para importarlo.' }
  }

  const rawDice = Array.isArray(data.dice) ? data.dice : []
  const rawRolls = Array.isArray(data.rolls) ? data.rolls : []
  if (!rawDice.length && !rawRolls.length) return { ok: false, error: 'El pack está vacío: no trae dados ni tiradas.' }

  const dice: ParsedPack['dice'] = []
  const imageProblems: ImageProblem[] = []
  const ids = new Set<string>()
  for (const [di, raw] of rawDice.entries()) {
    const d = raw as Record<string, unknown>
    const name = str(d?.name, 40) || `Dado ${di + 1}`
    const where = `el dado «${name}»`
    if (!Array.isArray(d?.faces) || d.faces.length < MIN_FACES || d.faces.length > MAX_FACES) {
      return { ok: false, error: `En ${where}, el número de caras debe estar entre ${MIN_FACES} y ${MAX_FACES}.` }
    }
    const faces: Face[] = []
    for (const [fi, rf] of (d.faces as unknown[]).entries()) {
      const r = parseFace(rf, `La cara ${fi + 1} del dado «${name}»`)
      if ('error' in r) return { ok: false, error: r.error }
      if (r.problem) imageProblems.push({ die: di, face: fi, message: r.problem })
      faces.push(r.face)
    }
    const id = str(d.id, 80) || `dado-${di}`
    if (ids.has(id)) return { ok: false, error: `Hay dos dados con el mismo id («${id}»).` }
    ids.add(id)
    dice.push({ id, name, faces })
  }

  const rolls: ParsedPack['rolls'] = []
  for (const [ri, raw] of rawRolls.entries()) {
    const r = raw as Record<string, unknown>
    const name = str(r?.name) || `Tirada ${ri + 1}`
    let groups: Group[]
    if (Array.isArray(r?.groups)) {
      groups = []
      for (const [gi, rg] of (r.groups as unknown[]).entries()) {
        const g = parseGroup(rg, ids, `El grupo ${gi + 1} de la tirada «${name}»`)
        if (typeof g === 'string') return { ok: false, error: g }
        groups.push(g)
      }
    } else if (r?.pool && typeof r.pool === 'object') {
      groups = Object.entries(r.pool as Record<string, unknown>).flatMap(([t, n]) =>
        DIE_TYPES.includes(t as DieType) && typeof n === 'number' && n > 0 ? [normalizeGroup(group(t as DieType, n))] : [])
    } else {
      return { ok: false, error: `La tirada «${name}» no tiene dados.` }
    }
    if (!groups.length) return { ok: false, error: `La tirada «${name}» no tiene dados.` }
    const modifier = typeof r.modifier === 'number' && Number.isFinite(r.modifier) ? Math.max(-999, Math.min(999, Math.round(r.modifier))) : 0
    const spec = { groups, modifier }
    if (!isSpec(spec)) return { ok: false, error: `La tirada «${name}» no es válida.` }
    rolls.push({ name, spec })
  }

  return {
    ok: true,
    pack: { name: str(data.name) || 'Pack sin nombre', author: str(data.author), packVersion: str(data.packVersion, 20), dice, rolls, imageProblems },
  }
}

/** Convierte el pack en dados y tiradas de Mi biblioteca, con ids nuevos y en la colección elegida. */
export function importPack(pack: ParsedPack, collection: string, now = Date.now()): { dice: CustomDie[]; rolls: SavedRoll[] } {
  const idMap = new Map<string, string>()
  const dice = pack.dice.map((d) => {
    const id = newId()
    idMap.set(d.id, id)
    return cleanDie({ id, name: d.name, collection, faces: d.faces, createdAt: now, updatedAt: now }, now)
  })
  const rolls = pack.rolls.map((r) => makeRoll({
    name: r.name,
    collection,
    spec: { ...r.spec, groups: r.spec.groups.map((g) => (g.dieId ? { ...g, dieId: idMap.get(g.dieId) } : g)) },
  }, now))
  return { dice: dice.filter((d) => d.faces.every(isFace)), rolls }
}
