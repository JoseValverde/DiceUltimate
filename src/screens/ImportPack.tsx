// P16 · Importar pack: archivo .json, texto pegado o enlace. Vista previa y errores en lenguaje claro.
import { useRef, useState } from 'react'
import { importPack, parsePack, type ParsedPack } from '../lib/pack'
import { reencodeDataUrl } from '../lib/image'
import type { CustomDie } from '../lib/customDice'
import type { SavedRoll } from '../lib/library'
import { FaceView } from '../components/FaceView'
import { Icon } from '../components/Icon'

type Source = 'file' | 'text' | 'url'

export function ImportPack({ collections, onBack, onImported }: {
  collections: string[]
  onBack: () => void
  onImported: (dice: CustomDie[], rolls: SavedRoll[]) => void
}) {
  const [source, setSource] = useState<Source | null>(null)
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [fileName, setFileName] = useState('')
  const [pack, setPack] = useState<ParsedPack | null>(null)
  const [error, setError] = useState('')
  const [collection, setCollection] = useState('')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const read = (raw: string, label: string) => {
    setFileName(label)
    const r = parsePack(raw)
    if (r.ok) { setPack(r.pack); setError(''); setCollection(r.pack.name) }
    else { setPack(null); setError(r.error) }
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setSource('file')
    read(await f.text(), f.name)
  }

  const fromUrl = async () => {
    let u: URL
    try { u = new URL(url.trim()) } catch { setPack(null); setError('El enlace no es válido. Debe empezar por https://'); return }
    if (u.protocol !== 'https:') { setPack(null); setError('Por seguridad, el enlace debe empezar por https://'); return }
    setBusy(true)
    try {
      const res = await fetch(u.toString())
      if (!res.ok) throw new Error(String(res.status))
      read(await res.text(), u.pathname.split('/').pop() || u.hostname)
    } catch {
      setPack(null)
      setError('No se ha podido descargar el pack desde ese enlace. Puede que la web no lo permita: descarga el archivo y ábrelo con «Abrir archivo .json».')
    } finally {
      setBusy(false)
    }
  }

  const reset = () => { setPack(null); setError(''); setFileName(''); setSource(null); setText('') }

  const doImport = async () => {
    if (!pack) return
    setBusy(true)
    // Las imágenes se vuelven a dibujar: así se limpian los SVG y todas quedan pequeñas.
    const dice = await Promise.all(pack.dice.map(async (d) => ({
      ...d,
      faces: await Promise.all(d.faces.map(async (f) => {
        if (f.kind !== 'image' || !f.image) return f
        const img = await reencodeDataUrl(f.image)
        return img ? { ...f, image: img } : { kind: 'blank' as const }
      })),
    })))
    const out = importPack({ ...pack, dice }, collection.trim() || pack.name)
    setBusy(false)
    onImported(out.dice, out.rolls)
  }

  const counts = pack ? `${pack.dice.length} ${pack.dice.length === 1 ? 'dado' : 'dados'} · ${pack.rolls.length} ${pack.rolls.length === 1 ? 'tirada' : 'tiradas'}` : ''

  return (
    <section className="screen importer">
      <header className="hd start">
        <button className="qb" onClick={onBack} aria-label="Volver"><Icon name="back" /></button>
        <h1>Importar pack</h1>
      </header>

      {!pack && !error && (
        <>
          <h2 className="sub small">Elige cómo importar</h2>
          <button className="srcbtn" onClick={() => fileInput.current?.click()}><Icon name="down" />Abrir archivo .json</button>
          <button className={`srcbtn ${source === 'text' ? 'on' : ''}`} onClick={() => setSource('text')}><Icon name="copy" />Pegar texto</button>
          {source === 'text' && (
            <div className="field">
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder='{ "format": "dice-rooms-pack", … }' rows={6} aria-label="Texto del pack" />
              <button className="btn2" disabled={!text.trim()} onClick={() => read(text, 'Texto pegado')}>Leer el pack</button>
            </div>
          )}
          <button className={`srcbtn ${source === 'url' ? 'on' : ''}`} onClick={() => setSource('url')}><Icon name="search" />Desde un enlace (URL)</button>
          {source === 'url' && (
            <div className="field">
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/mi-pack.json" aria-label="Enlace del pack" />
              <button className="btn2" disabled={!url.trim() || busy} onClick={fromUrl}>{busy ? 'Descargando…' : 'Descargar'}</button>
            </div>
          )}
          <p className="note">Lo importado es privado y se guarda en este dispositivo. Los packs se comparten fuera de la app (Discord, foros…). Las imágenes se limpian y se reducen al importar.</p>
        </>
      )}

      {(pack || error) && fileName && (
        <div className="filecard">
          <span className="jsonbadge">JSON</span>
          <span><b>{fileName}</b>{pack && <em>{counts}</em>}</span>
        </div>
      )}

      {error && (
        <div className="error" role="alert">
          <b className="ehead"><span className="eicon"><Icon name="x" size={14} width={3} /></span>No se puede importar este pack</b>
          <p>{error}</p>
        </div>
      )}

      {pack && (
        <>
          {pack.imageProblems.length > 0 && (
            <div className="error" role="alert">
              <b className="ehead"><span className="eicon"><Icon name="x" size={14} width={3} /></span>Hay {pack.imageProblems.length === 1 ? 'una imagen' : `${pack.imageProblems.length} imágenes`} que no se puede{pack.imageProblems.length === 1 ? '' : 'n'} importar</b>
              <ul>{pack.imageProblems.map((p) => <li key={`${p.die}-${p.face}`}>{p.message}</li>)}</ul>
              <p>El resto del pack es correcto: {counts}. Esas caras quedarán en blanco.</p>
            </div>
          )}
          <div className="preview-card">
            <h2>Pack «{pack.name}»</h2>
            <p className="meta">{[pack.author && `Autor: ${pack.author}`, pack.packVersion && `versión ${pack.packVersion}`, 'formato v1'].filter(Boolean).join(' · ')}</p>
            {pack.dice.length > 0 && (
              <>
                <h3>Dados ({pack.dice.length})</h3>
                <ul className="plist">
                  {pack.dice.map((d, i) => {
                    const bad = pack.imageProblems.filter((p) => p.die === i).length
                    return (
                      <li key={d.id}>
                        <span className="dfaces">{d.faces.slice(0, 3).map((f, j) => <FaceView key={j} face={f} size={26} />)}</span>
                        <span className="dname">{d.name}</span>
                        <em className={bad ? 'warn' : ''}>{bad ? `${bad} ${bad === 1 ? 'imagen' : 'imágenes'} sin cargar` : `${d.faces.length} caras`}</em>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
            {pack.rolls.length > 0 && (
              <>
                <h3>Tiradas ({pack.rolls.length})</h3>
                <p className="rlist">{pack.rolls.map((r) => r.name).join(' · ')}</p>
              </>
            )}
            <label className="field">
              <span>Guardar en la colección</span>
              <input value={collection} maxLength={40} onChange={(e) => setCollection(e.target.value)} list="pack-collections" />
              <datalist id="pack-collections">{collections.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
          </div>
        </>
      )}

      {(pack || error) && (
        <div className="actions sticky stack">
          {pack && (
            <button className="btn-primary" onClick={doImport} disabled={busy}>
              {busy ? 'Importando…' : pack.imageProblems.length ? (pack.imageProblems.length === 1 ? 'Importar sin esa imagen' : 'Importar sin esas imágenes') : 'Importar'}
            </button>
          )}
          <button className="btn2" onClick={reset}>Elegir otro archivo</button>
        </div>
      )}

      <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={onFile} />
    </section>
  )
}
