// Catálogo de 36 símbolos para caras de dado. Todos son SVG de línea (24×24, mismo trazo), sin emojis.
import { tr, type MsgKey } from '../i18n'

export interface SymbolDef { id: string; label: string; d: string }

export const SYMBOLS: SymbolDef[] = [
  // Resultados
  { id: 'exito', label: 'Éxito', d: 'M5 12.5l4.5 4.5L19 7' },
  { id: 'fallo', label: 'Fallo', d: 'M6 6l12 12M18 6L6 18' },
  { id: 'critico', label: 'Crítico', d: 'M12 2l2.4 6.6L21 9l-5.2 4.3L17.6 21 12 17l-5.6 4 1.8-7.7L3 9l6.6-.4z' },
  { id: 'blanco', label: 'En blanco', d: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16' },
  { id: 'doble', label: 'Doble', d: 'M6 12.5l3 3L15 9M10 15.5l1 1L18 9' },
  { id: 'ventaja', label: 'Ventaja', d: 'M12 19V5M6 11l6-6 6 6' },
  { id: 'amenaza', label: 'Amenaza', d: 'M12 3L2 20h20zM12 9v5M12 17h.01' },
  { id: 'escudo-roto', label: 'Desventaja', d: 'M12 5v14M6 13l6 6 6-6' },
  // Combate
  { id: 'espada', label: 'Espada', d: 'M20 4l-10 10M20 4h-4M20 4v4M7 13l4 4M5 19l3-3' },
  { id: 'escudo', label: 'Escudo', d: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z' },
  { id: 'hacha', label: 'Hacha', d: 'M5 20L15 10M13 4c4 0 7 3 7 7l-5-1-1-5z' },
  { id: 'arco', label: 'Arco', d: 'M6 3c8 3 12 9 15 15M6 3v15h15M4 20l8-8' },
  { id: 'flecha', label: 'Flecha', d: 'M4 20L20 4M20 4h-6M20 4v6M4 20h3M4 20v-3' },
  { id: 'punal', label: 'Puñal', d: 'M12 2v13M9 15h6M12 15v6M10 21h4M10 6l2-4 2 4' },
  { id: 'impacto', label: 'Impacto', d: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3' },
  { id: 'calavera', label: 'Calavera', d: 'M12 3a7 7 0 0 0-7 7c0 2.5 1 4 3 5v3h8v-3c2-1 3-2.5 3-5a7 7 0 0 0-7-7zM9.5 10h.01M14.5 10h.01M10 18v2M14 18v2' },
  // Magia y elementos
  { id: 'fuego', label: 'Fuego', d: 'M12 21c-4 0-6-3-6-6 0-4 4-6 4-11 3 2 5 5 5 8 1-1 1.5-2 1.5-3 1.5 1.5 1.5 4 1.5 6 0 3-2 6-6 6z' },
  { id: 'hielo', label: 'Hielo', d: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2' },
  { id: 'rayo', label: 'Rayo', d: 'M13 2L4 14h7l-1 8 9-12h-7z' },
  { id: 'agua', label: 'Agua', d: 'M12 3c3.5 4.5 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2.5-6.5 6-11z' },
  { id: 'tierra', label: 'Tierra', d: 'M3 20l6-10 4 6 3-4 5 8z' },
  { id: 'viento', label: 'Viento', d: 'M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3' },
  { id: 'magia', label: 'Magia', d: 'M5 19L15 9M14 3v3M18 6h3M17 3l-1.5 1.5M12 6l2 2M18 10l2 2' },
  { id: 'veneno', label: 'Veneno', d: 'M9 3h6M10 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3M8 14h8' },
  // Estados y varios
  { id: 'corazon', label: 'Corazón', d: 'M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10z' },
  { id: 'estrella', label: 'Estrella', d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
  { id: 'luna', label: 'Luna', d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z' },
  { id: 'sol', label: 'Sol', d: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5' },
  { id: 'ojo', label: 'Ojo', d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6' },
  { id: 'llave', label: 'Llave', d: 'M8 11a4 4 0 1 0 0 .01M11.5 13L20 4.5M17 7.5l2 2M15 9.5l1.5 1.5' },
  { id: 'moneda', label: 'Moneda', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.8 2.5 1.8-1 1.5-2.5 2-2.5 1-2.5 2 1 1.8 2.5 1.8 2.5-.8 2.5-1.8' },
  { id: 'gema', label: 'Gema', d: 'M6 4h12l4 5-10 12L2 9zM2 9h20M9 4l3 17M15 4l-3 17' },
  { id: 'corona', label: 'Corona', d: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z' },
  { id: 'bandera', label: 'Bandera', d: 'M5 21V4M5 4h12l-2.5 4L17 12H5' },
  { id: 'diana', label: 'Diana', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2' },
  { id: 'reloj', label: 'Tiempo', d: 'M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9' },
]

export const SYMBOL_BY_ID: Record<string, SymbolDef> = Object.fromEntries(SYMBOLS.map((s) => [s.id, s]))

/** Nombre del símbolo en el idioma actual (es lo que se cuenta). */
export function symbolLabel(id: string): string {
  return tr(`sym.${id}` as MsgKey)
}
