// Hoja inferior (móvil) o diálogo centrado (pantallas grandes). Sin diálogos del navegador.
import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'
import { tr } from '../i18n'

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [onClose])
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-hd">
          <h2>{title}</h2>
          <button type="button" className="qb" onClick={onClose} aria-label={tr('common.close')}><Icon name="x" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
