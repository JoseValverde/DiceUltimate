// Dados propios (P04): cada cara lleva un número, un símbolo, un gráfico propio o va en blanco.
// El gráfico es lo que se ve; el valor o la etiqueta es lo que se cuenta.
import { SYMBOL_BY_ID, symbolLabel } from './symbols'
import { tr } from '../i18n'
import { newId } from './library'

export type FaceKind = 'number' | 'symbol' | 'image' | 'blank'

export interface Face {
  kind: FaceKind
  /** Valor numérico que suma (caras de número; opcional en las demás). */
  value?: number
  /** Símbolo del catálogo (caras de símbolo). */
  symbol?: string
  /** Imagen como data URL, ya reducida (caras de gráfico propio). */
  image?: string
  /** Lo que se cuenta al contar símbolos. Por defecto, el nombre del símbolo. */
  label?: string
}

export interface CustomDie {
  id: string
  name: string
  collection: string
  faces: Face[]
  createdAt: number
  updatedAt: number
}

export const MIN_FACES = 2
export const MAX_FACES = 30
export const FACE_LABEL_MAX = 24
export const DIE_NAME_MAX = 40
export const IMAGE_MAX_BYTES = 500 * 1024

const KEY = 'dice-rooms:library:dice:v1'

export function blankFace(): Face { return { kind: 'blank' } }
export function numberFace(value: number): Face { return { kind: 'number', value } }

/** Dado nuevo: seis caras numeradas del 1 al 6. */
export function newDie(now = Date.now()): CustomDie {
  return { id: newId(), name: '', collection: '', faces: Array.from({ length: 6 }, (_, i) => numberFace(i + 1)), createdAt: now, updatedAt: now }
}

/** Cambia el número de caras conservando las que ya había. */
export function resizeFaces(faces: Face[], n: number): Face[] {
  const size = Math.min(MAX_FACES, Math.max(MIN_FACES, n))
  return Array.from({ length: size }, (_, i) => faces[i] ?? numberFace(i + 1))
}

/** Etiqueta que se cuenta al contar símbolos, o null si la cara no cuenta. */
export function faceLabel(f: Face): string | null {
  const l = f.label?.trim()
  if (l) return l
  if (f.kind === 'symbol' && f.symbol) return SYMBOL_BY_ID[f.symbol] ? symbolLabel(f.symbol) : null
  return null
}

/** Valor que suma la cara (0 si no tiene número). */
export function faceValue(f: Face): number {
  return Number.isFinite(f.value) ? (f.value as number) : 0
}

/** Texto breve de una cara, para listas y lectores de pantalla. */
export function faceText(f: Face): string {
  if (f.kind === 'blank') return tr('face.blank')
  if (f.kind === 'number') return f.label ? `${f.value ?? 0} (${f.label})` : String(f.value ?? 0)
  return faceLabel(f) ?? (f.kind === 'image' ? tr('face.image') : tr('face.symbol'))
}

export function isFace(x: unknown): x is Face {
  const f = x as Face
  if (!f || !['number', 'symbol', 'image', 'blank'].includes(f.kind)) return false
  if (f.value !== undefined && !Number.isFinite(f.value)) return false
  if (f.kind === 'symbol' && !(f.symbol && SYMBOL_BY_ID[f.symbol])) return false
  if (f.kind === 'image' && !(typeof f.image === 'string' && /^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(f.image))) return false
  return f.label === undefined || typeof f.label === 'string'
}

export function isCustomDie(x: unknown): x is CustomDie {
  const d = x as CustomDie
  return !!d && typeof d.id === 'string' && typeof d.name === 'string' && typeof d.collection === 'string'
    && Array.isArray(d.faces) && d.faces.length >= MIN_FACES && d.faces.length <= MAX_FACES && d.faces.every(isFace)
}

/** Problemas que impiden guardar el dado, en lenguaje claro. */
export function dieErrors(d: CustomDie): string[] {
  const errs: string[] = []
  if (!d.name.trim()) errs.push(tr('die.errName'))
  d.faces.forEach((f, i) => {
    if (f.kind === 'image' && !f.image) errs.push(tr('die.errImage', { n: i + 1 }))
    if (f.kind === 'symbol' && !f.symbol) errs.push(tr('die.errSymbol', { n: i + 1 }))
  })
  return errs
}

export function cleanDie(d: CustomDie, now = Date.now()): CustomDie {
  return {
    ...d,
    name: d.name.trim().slice(0, DIE_NAME_MAX),
    collection: d.collection.trim().slice(0, 40),
    faces: d.faces.map((f) => {
      const out: Face = { kind: f.kind }
      if (f.kind === 'number') out.value = faceValue(f)
      else if (Number.isFinite(f.value)) out.value = f.value
      if (f.kind === 'symbol') out.symbol = f.symbol
      if (f.kind === 'image') out.image = f.image
      const l = f.label?.trim().slice(0, FACE_LABEL_MAX)
      if (l && f.kind !== 'blank') out.label = l
      return out
    }),
    updatedAt: now,
  }
}

export function duplicateDie(d: CustomDie, now = Date.now()): CustomDie {
  return { ...d, id: newId(), name: tr('common.copy', { name: d.name }).slice(0, DIE_NAME_MAX), faces: d.faces.map((f) => ({ ...f })), createdAt: now, updatedAt: now }
}

export function loadDice(): CustomDie[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data.filter(isCustomDie) : []
  } catch {
    return []
  }
}

export function saveDice(dice: CustomDie[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(dice))
    return true
  } catch {
    return false
  }
}

export function filterDice(dice: CustomDie[], query: string, collection: string | null): CustomDie[] {
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const q = norm(query.trim())
  return dice
    .filter((d) => collection === null || d.collection === collection)
    .filter((d) => !q || norm(`${d.name} ${d.collection} ${d.faces.map(faceText).join(' ')}`).includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}
