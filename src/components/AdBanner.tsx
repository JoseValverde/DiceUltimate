// Hueco de anuncio: pequeño, fijo abajo, nunca tapa el área de tirada ni los botones.
import { Icon } from './Icon'

export function AdBanner({ onRemoveAds }: { onRemoveAds: () => void }) {
  return (
    <aside className="adbar" aria-label="Anuncio">
      <span className="adtag">Anuncio</span>
      <button className="adhouse" onClick={onRemoveAds}>
        <span><b>Dice! Rooms sin anuncios</b><em>Un solo pago, para siempre</em></span>
        <Icon name="play" size={16} />
      </button>
    </aside>
  )
}
