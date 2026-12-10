// Iconos de línea (SVG, mismo trazo). Nada de emojis como iconos.
const PATHS = {
  tirar: <><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" /><polygon points="12,8 16,14.5 8,14.5" /></>,
  bib: <><rect x="4" y="4" width="6" height="16" rx="1" /><rect x="11" y="4" width="4" height="16" rx="1" /><path d="M16.5 5.5l3.2-.8 2.8 14.6-3.2.8z" /></>,
  aj: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />,
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 22, width = 2 }: { name: IconName; size?: number; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}
