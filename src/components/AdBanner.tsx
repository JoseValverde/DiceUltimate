// Hueco de anuncio: pequeño, fijo abajo, nunca tapa el área de tirada ni los botones.
import { Icon } from './Icon'
import { tr } from '../i18n'

export function AdBanner({ onRemoveAds }: { onRemoveAds: () => void }) {
  return (
    <aside className="adbar" aria-label={tr('ads.ad')}>
      <span className="adtag">{tr('ads.ad')}</span>
      <button className="adhouse" onClick={onRemoveAds}>
        <span><b>{tr('ads.product')}</b><em>{tr('ads.forever')}</em></span>
        <Icon name="play" size={16} />
      </button>
    </aside>
  )
}
