// Muestra una cara de dado propio: número, símbolo, gráfico propio o en blanco.
import { SYMBOL_BY_ID } from '../lib/symbols'
import { faceText, type Face } from '../lib/customDice'

export function SymbolIcon({ id, size = 24 }: { id: string; size?: number }) {
  const s = SYMBOL_BY_ID[id]
  if (!s) return null
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={s.d} />
    </svg>
  )
}

export function FaceView({ face, size = 44, filled = false }: { face: Face; size?: number; filled?: boolean }) {
  const inner = Math.round(size * 0.62)
  return (
    <span className={`face ${filled ? 'filled' : ''}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }} role="img" aria-label={faceText(face)}>
      {face.kind === 'number' && <b>{face.value ?? 0}</b>}
      {face.kind === 'symbol' && face.symbol && <SymbolIcon id={face.symbol} size={inner} />}
      {face.kind === 'image' && face.image && <img src={face.image} alt="" width={inner} height={inner} />}
    </span>
  )
}
