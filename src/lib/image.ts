// Prepara una imagen para una cara: la reduce a 256 px como máximo para que quepa en el dispositivo.
import { IMAGE_MAX_BYTES } from './customDice'

const MAX_SIDE = 256
const MAX_INPUT = 10 * 1024 * 1024

export async function prepareFaceImage(file: File): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) return { ok: false, error: 'Usa una imagen PNG, JPG, WebP o SVG.' }
  if (file.size > MAX_INPUT) return { ok: false, error: `La imagen pesa ${(file.size / 1048576).toFixed(1)} MB. El máximo es 10 MB.` }
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('load'))
      i.src = url
    })
    const w = img.naturalWidth || MAX_SIDE, h = img.naturalHeight || MAX_SIDE
    const k = Math.min(1, MAX_SIDE / Math.max(w, h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * k))
    canvas.height = Math.max(1, Math.round(h * k))
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    let dataUrl = canvas.toDataURL('image/webp', 0.85)
    if (!dataUrl.startsWith('data:image/webp')) dataUrl = canvas.toDataURL('image/png')
    if (dataUrl.length * 0.75 > IMAGE_MAX_BYTES) return { ok: false, error: 'La imagen sigue siendo demasiado grande. Prueba con otra más sencilla.' }
    return { ok: true, dataUrl }
  } catch {
    return { ok: false, error: 'No se ha podido abrir la imagen. Prueba con otro archivo.' }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Vuelve a dibujar una imagen (también SVG) como mapa de bits reducido: así se limpia y se ajusta al tamaño. */
export async function reencodeDataUrl(dataUrl: string): Promise<string | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('load'))
      i.src = dataUrl
    })
    const w = img.naturalWidth || MAX_SIDE, h = img.naturalHeight || MAX_SIDE
    const k = Math.min(1, MAX_SIDE / Math.max(w, h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * k))
    canvas.height = Math.max(1, Math.round(h * k))
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    const out = canvas.toDataURL('image/webp', 0.85)
    return out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png')
  } catch {
    return null
  }
}
