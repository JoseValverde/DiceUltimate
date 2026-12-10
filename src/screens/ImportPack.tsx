// P16 · Importar pack: archivo .json, texto pegado o enlace. Vista previa y errores en lenguaje claro.
import { useRef, useState } from 'react'
import { importPack, parsePack, type ParsedPack } from '../lib/pack'
import { reencodeDataUrl } from '../lib/image'
import type { CustomDie } from '../lib/customDice'
import type { SavedRoll } from '../lib/library'
import { FaceView } from '../components/FaceView'
import { Icon } from '../components/Icon'
import { tr, trn } from '../i18n'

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
    try { u = new URL(url.trim()) } catch { setPack(null); setError(tr('imp.badUrl')); return }
    if (u.protocol !== 'https:') { setPack(null); setError(tr('imp.https')); return }
    setBusy(true)
    try {
      const res = await fetch(u.toString())
      if (!res.ok) throw new Error(String(res.status))
      read(await res.text(), u.pathname.split('/').pop() || u.hostname)
    } catch {
      setPack(null)
      setError(tr('imp.fetchFail'))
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

  const counts = pack ? `${trn('dice', pack.dice.length)} · ${trn('rolls', pack.rolls.length)}` : ''

  return (
    <section className="screen importer">
      <header className="hd start">
        <button className="qb" onClick={onBack} aria-label={tr('common.back')}><Icon name="back" /></button>
        <h1>{tr('imp.title')}</h1>
      </header>

      {!pack && !error && (
        <>
          <h2 className="sub small">{tr('imp.how')}</h2>
          <button className="srcbtn" onClick={() => fileInput.current?.click()}><Icon name="down" />{tr('imp.file')}</button>
          <button className={`srcbtn ${source === 'text' ? 'on' : ''}`} onClick={() => setSource('text')}><Icon name="copy" />{tr('imp.paste')}</button>
          {source === 'text' && (
            <div className="field">
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder='{ "format": "dice-rooms-pack", … }' rows={6} aria-label={tr('imp.textAria')} />
              <button className="btn2" disabled={!text.trim()} onClick={() => read(text, tr('imp.pasted'))}>{tr('imp.read')}</button>
            </div>
          )}
          <button className={`srcbtn ${source === 'url' ? 'on' : ''}`} onClick={() => setSource('url')}><Icon name="search" />{tr('imp.url')}</button>
          {source === 'url' && (
            <div className="field">
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/mi-pack.json" aria-label={tr('imp.urlAria')} />
              <button className="btn2" disabled={!url.trim() || busy} onClick={fromUrl}>{busy ? tr('imp.downloading') : tr('imp.download')}</button>
            </div>
          )}
          <p className="note">{tr('imp.note')}</p>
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
          <b className="ehead"><span className="eicon"><Icon name="x" size={14} width={3} /></span>{tr('imp.cannot')}</b>
          <p>{error}</p>
        </div>
      )}

      {pack && (
        <>
          {pack.imageProblems.length > 0 && (
            <div className="error" role="alert">
              <b className="ehead"><span className="eicon"><Icon name="x" size={14} width={3} /></span>{trn('imp.badImages', pack.imageProblems.length)}</b>
              <ul>{pack.imageProblems.map((p) => <li key={`${p.die}-${p.face}`}>{p.message}</li>)}</ul>
              <p>{tr('imp.rest', { counts })}</p>
            </div>
          )}
          <div className="preview-card">
            <h2>{tr('imp.pack', { name: pack.name })}</h2>
            <p className="meta">{[pack.author && tr('imp.author', { name: pack.author }), pack.packVersion && tr('imp.version', { v: pack.packVersion }), tr('imp.format')].filter(Boolean).join(' · ')}</p>
            {pack.dice.length > 0 && (
              <>
                <h3>{tr('imp.dice', { n: pack.dice.length })}</h3>
                <ul className="plist">
                  {pack.dice.map((d, i) => {
                    const bad = pack.imageProblems.filter((p) => p.die === i).length
                    return (
                      <li key={d.id}>
                        <span className="dfaces">{d.faces.slice(0, 3).map((f, j) => <FaceView key={j} face={f} size={26} />)}</span>
                        <span className="dname">{d.name}</span>
                        <em className={bad ? 'warn' : ''}>{bad ? trn('imp.missingImg', bad) : trn('faces', d.faces.length)}</em>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
            {pack.rolls.length > 0 && (
              <>
                <h3>{tr('imp.rolls', { n: pack.rolls.length })}</h3>
                <p className="rlist">{pack.rolls.map((r) => r.name).join(' · ')}</p>
              </>
            )}
            <label className="field">
              <span>{tr('imp.collection')}</span>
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
              {busy ? tr('imp.importing') : pack.imageProblems.length ? (pack.imageProblems.length === 1 ? tr('imp.withoutOne') : tr('imp.withoutMany')) : tr('imp.import')}
            </button>
          )}
          <button className="btn2" onClick={reset}>{tr('imp.other')}</button>
        </div>
      )}

      <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={onFile} />
    </section>
  )
}
