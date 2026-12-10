// P14 · Quitar anuncios: pago único dentro de la app.
import { canPurchase } from '../lib/ads'
import { Icon } from '../components/Icon'

export function RemoveAds({ adFree, onBack }: { adFree: boolean; onBack: () => void }) {
  const native = canPurchase()
  return (
    <section className="screen removeads">
      <header className="hd start">
        <button className="qb" onClick={onBack} aria-label="Volver"><Icon name="back" /></button>
        <h1>Quitar anuncios</h1>
      </header>

      {adFree ? (
        <div className="area"><div className="pick"><h2>¡Gracias!</h2><p>Tienes Dice! Rooms sin anuncios en este dispositivo.</p></div></div>
      ) : (
        <>
          <div className="area offer">
            <h2>Dice! Rooms sin anuncios</h2>
            <p className="price">Pago único</p>
            <ul>
              <li><Icon name="check" size={16} width={2.6} />Sin anuncios, para siempre</li>
              <li><Icon name="check" size={16} width={2.6} />Un solo pago: sin suscripción</li>
              <li><Icon name="check" size={16} width={2.6} />Ayudas a que la app siga creciendo</li>
            </ul>
          </div>
          <button className="cta" disabled={!native}>Comprar</button>
          <button className="btn2" disabled={!native}>Restaurar compra</button>
          {!native && <p className="note">La compra estará disponible en la app de iPhone y Android. El precio lo mostrará la tienda.</p>}
        </>
      )}
      <p className="hint">Los anuncios son pequeños y nunca tapan la tirada ni interrumpen una partida.</p>
    </section>
  )
}
