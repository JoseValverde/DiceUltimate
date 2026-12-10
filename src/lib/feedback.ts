// Sonido y vibración de la tirada. El sonido se genera al momento (sin archivos de audio).
let ctx: AudioContext | null = null

export function vibrate(on: boolean, ms = 30) {
  if (!on) return
  try { navigator.vibrate?.(ms) } catch { /* sin vibración */ }
}

/** Golpes cortos de dados sobre la mesa. */
export function playDiceSound(on: boolean, hits = 3) {
  if (!on) return
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx ??= new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    for (let i = 0; i < Math.min(hits, 6); i++) {
      const t = now + i * 0.07 + Math.random() * 0.03
      const len = 0.05
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let j = 0; j < data.length; j++) data[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / data.length, 3)
      const src = ctx.createBufferSource()
      src.buffer = buf
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 1800 + Math.random() * 1400
      filter.Q.value = 2.5
      const gain = ctx.createGain()
      gain.gain.value = 0.5 * (1 - i * 0.12)
      src.connect(filter).connect(gain).connect(ctx.destination)
      src.start(t)
    }
  } catch { /* sin audio */ }
}
