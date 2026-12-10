// Traducciones: ningún texto va fijo en la pantalla. Idiomas: es, en, fr, de, pt.
import { es, type Messages } from './es'
import { en } from './en'
import { fr } from './fr'
import { de } from './de'
import { pt } from './pt'

export type Lang = 'es' | 'en' | 'fr' | 'de' | 'pt'
export type MsgKey = keyof Messages

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'es', label: 'Español' },
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'de', label: 'Deutsch' },
  { id: 'pt', label: 'Português' },
]

export const DICTS: Record<Lang, Messages> = { es, en, fr, de, pt }

let current: Lang = 'es'

export function setLang(l: Lang) {
  current = l
  if (typeof document !== 'undefined') document.documentElement.lang = l
}

export function getLang(): Lang { return current }

/** Idioma del dispositivo, si es uno de los cinco; si no, inglés. */
export function deviceLang(): Lang {
  const nav = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : []
  for (const l of nav) {
    const code = l?.slice(0, 2).toLowerCase()
    if (LANGS.some((x) => x.id === code)) return code as Lang
  }
  return 'en'
}

/** Texto traducido. {nombre} se sustituye por vars.nombre. */
export function tr(key: MsgKey, vars?: Record<string, string | number>): string {
  const s = DICTS[current][key] ?? es[key] ?? key
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : s
}

/** Plural sencillo: usa key_one cuando n es 1 y key_other en el resto. */
export function trn(base: string, n: number, vars?: Record<string, string | number>): string {
  return tr(`${base}_${n === 1 ? 'one' : 'other'}` as MsgKey, { n, ...vars })
}
