// Anuncios y compra para quitarlos (decidido el 10/12/2026).
//
// En la web y mientras no haya cuenta de AdMob, el hueco muestra un anuncio propio
// que lleva a «Quitar anuncios». En iOS y Android se conectará AdMob (banner pequeño,
// nunca a pantalla completa ni durante una tirada) y la compra única de la tienda.
import { Capacitor } from '@capacitor/core'

const KEY = 'dice-rooms:purchase:v1'

export interface Purchase { adFree: boolean; at?: number }

export function loadPurchase(): Purchase {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { adFree: p?.adFree === true, at: typeof p?.at === 'number' ? p.at : undefined }
  } catch {
    return { adFree: false }
  }
}

export function savePurchase(p: Purchase): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* sin espacio */ }
}

/** Las compras dentro de la app solo existen en iOS y Android. */
export function canPurchase(): boolean {
  return Capacitor.isNativePlatform()
}
