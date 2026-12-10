// Iconos de dado de la identidad «Set de resina»: forma + número + color.
import type { DieType } from '../lib/dice'

export type DieKind = DieType | 'custom'

export const DIE_COLOR: Record<DieKind, string> = {
  d4: 'var(--d4)', d6: 'var(--d6)', d8: 'var(--d8)', d10: 'var(--d10)',
  d12: 'var(--d12)', d20: 'var(--d20)', d100: 'var(--d100)', custom: 'var(--dcustom)',
}

const POLY: Record<Exclude<DieKind, 'd10' | 'd100'>, string> = {
  d4: '50,8 94,90 6,90',
  d6: '12,12 88,12 88,88 12,88',
  d8: '50,3 95,50 50,97 5,50',
  d12: '50,4 96,37 78,94 22,94 4,37',
  d20: '50,2 94,26 94,74 50,98 6,74 6,26',
  custom: '50,4 61,37 96,37 68,58 78,93 50,72 22,93 32,58 4,37 39,37',
}

const INK = 'var(--ink-on-die)'
type Pt = [number, number]

// d10 real: cometa inclinada con cara central (de d10_geo.py).
const D10_OUT: Pt[] = [[50, 4], [97, 46], [52, 97], [3, 46]]
const D10_FACE: Pt[] = [[50, 4], [71, 46], [51, 60], [29, 47]]
const D10_LINES: [Pt, Pt][] = [[[71, 46], [97, 46]], [[29, 47], [3, 46]], [[51, 60], [52, 97]]]

function xf([px, py]: Pt, ox: number, oy: number, sc: number, rot: number): Pt {
  const a = (rot * Math.PI) / 180
  const x = px - 50, y = py - 50
  return [ox + (x * Math.cos(a) - y * Math.sin(a) + 50) * sc, oy + (x * Math.sin(a) + y * Math.cos(a) + 50) * sc]
}
const pts = (p: Pt[], ox: number, oy: number, sc: number, rot: number) =>
  p.map((q) => xf(q, ox, oy, sc, rot).map((n) => n.toFixed(2)).join(',')).join(' ')

function D10({ c, filled, ox, oy, sc, rot, mark, small }: {
  c: string; filled: boolean; ox: number; oy: number; sc: number; rot: number; mark?: '0' | '00'; small?: boolean
}) {
  const sw = Math.max((filled ? 3 : 6) * sc, 1.2)
  const lw = Math.max((filled ? 3 : 3.6) * sc, 1)
  const lc = filled ? INK : c
  const lo = filled ? 0.55 : 1
  const [cx, cy] = xf([50, 34], ox, oy, sc, rot)
  const r = 4.2 * sc
  const mw = Math.max(1, 2.4 * sc)
  return (
    <g>
      <polygon points={pts(D10_OUT, ox, oy, sc, rot)} fill={filled ? c : 'none'} stroke={c} strokeWidth={sw} strokeLinejoin="round" />
      {!small && (
        <>
          <polygon points={pts(D10_FACE, ox, oy, sc, rot)} fill={filled ? '#fff' : 'none'} fillOpacity={filled ? 0.2 : 0}
            stroke={lc} strokeOpacity={lo} strokeWidth={lw} strokeLinejoin="round" />
          {D10_LINES.map(([a, b], i) => {
            const [x1, y1] = xf(a, ox, oy, sc, rot), [x2, y2] = xf(b, ox, oy, sc, rot)
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={lc} strokeOpacity={lo} strokeWidth={lw} strokeLinecap="round" />
          })}
          {mark === '0' && <ellipse cx={cx} cy={cy} rx={r * 0.75} ry={r} fill="none" stroke={lc} strokeOpacity={filled ? 0.75 : 1} strokeWidth={mw} />}
          {mark === '00' && [-1, 1].map((dx) => (
            <ellipse key={dx} cx={cx + dx * r * 0.95} cy={cy} rx={r * 0.62} ry={r * 0.85} fill="none" stroke={lc} strokeOpacity={filled ? 0.75 : 1} strokeWidth={mw} />
          ))}
        </>
      )}
    </g>
  )
}

interface Props {
  kind: DieKind
  size: number
  /** Relleno (seleccionado o resultado) o solo contorno. */
  filled?: boolean
  /** Número que se pinta dentro (resultado). */
  label?: string | number
  title?: string
}

export function DieIcon({ kind, size, filled = false, label, title }: Props) {
  const c = DIE_COLOR[kind]
  const small = size < 20
  const text = label === undefined ? null : String(label)
  let body
  if (kind === 'd10') {
    body = <D10 c={c} filled={filled} ox={2} oy={3} sc={0.96} rot={8} small={small} />
  } else if (kind === 'd100') {
    body = (
      <>
        <D10 c={c} filled={filled} ox={-1} oy={22} sc={0.5} rot={12} mark="0" small={small} />
        <D10 c={c} filled={filled} ox={51} oy={22} sc={0.5} rot={-12} mark="00" small={small} />
      </>
    )
  } else {
    body = (
      <>
        <polygon points={POLY[kind]} fill={filled ? c : 'none'} stroke={c} strokeWidth={filled ? 3 : 6} strokeLinejoin="round" />
        {filled && <polygon points={POLY[kind]} transform="translate(50,50) scale(.55) translate(-50,-50)" fill="rgba(255,255,255,.28)" />}
      </>
    )
  }
  const textOnShape = text !== null && kind !== 'd10' && kind !== 'd100'
  return (
    <span className="die-icon" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
        {body}
        {textOnShape && (
          <text x="50" y={kind === 'd4' ? 66 : 58} textAnchor="middle" dominantBaseline="middle"
            fontSize={text!.length < 3 ? 30 : 24} fontWeight={800} fill={filled ? INK : c} fontFamily="var(--font-display)">
            {text}
          </text>
        )}
      </svg>
      {text !== null && !textOnShape && <span className="die-icon-num">{text}</span>}
    </span>
  )
}
