// P14 · Quitar anuncios: pago único dentro de la app.
import { canPurchase } from '../lib/ads'
import { Icon } from '../components/Icon'
import { tr } from '../i18n'

export function RemoveAds({ adFree, onBack }: { adFree: boolean; onBack: () => void }) {
  const native = canPurchase()
  return (
    <section className="screen removeads">
      <header className="hd start">
        <button className="qb" onClick={onBack} aria-label={tr('common.back')}><Icon name="back" /></button>
        <h1>{tr('ads.title')}</h1>
      </header>

      {adFree ? (
        <div className="area"><div className="pick"><h2>{tr('ads.thanks')}</h2><p>{tr('ads.thanksText')}</p></div></div>
      ) : (
        <>
          <div className="area offer">
            <h2>{tr('ads.product')}</h2>
            <p className="price">{tr('ads.oneTime')}</p>
            <ul>
              <li><Icon name="check" size={16} width={2.6} />{tr('ads.b1')}</li>
              <li><Icon name="check" size={16} width={2.6} />{tr('ads.b2')}</li>
              <li><Icon name="check" size={16} width={2.6} />{tr('ads.b3')}</li>
            </ul>
          </div>
          <button className="cta" disabled={!native}>{tr('ads.buy')}</button>
          <button className="btn2" disabled={!native}>{tr('ads.restore')}</button>
          {!native && <p className="note">{tr('ads.nativeOnly')}</p>}
        </>
      )}
      <p className="hint">{tr('ads.promise')}</p>
    </section>
  )
}
