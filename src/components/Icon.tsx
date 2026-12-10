// Iconos de línea (SVG, mismo trazo). Nada de emojis como iconos.
const PATHS = {
  tirar: <><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" /><polygon points="12,8 16,14.5 8,14.5" /></>,
  bib: <><rect x="4" y="4" width="6" height="16" rx="1" /><rect x="11" y="4" width="4" height="16" rx="1" /><path d="M16.5 5.5l3.2-.8 2.8 14.6-3.2.8z" /></>,
  aj: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />,
  reroll: <><path d="M4 12a8 8 0 1 0 2.5-5.8" /><path d="M4 4v4h4" /></>,
  burst: <polygon points="12,2 14.5,9 22,9 16,13.5 18.5,21 12,16.5 5.5,21 8,13.5 2,9 9.5,9" />,
  play: <polygon points="8,5 19,12 8,19" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  more: <><circle cx="5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="19" cy="12" r="1.3" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></>,
  down: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  up: <path d="M12 15V4M7 9l5-5 5 5M5 20h14" />,
  back: <path d="M15 5l-7 7 7 7" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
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
