import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/auth'
import useFetch from '../../shared/useFetch'
import { api } from '../../shared/api'
import { useToast } from '../../shared/toast'
import { fmt } from '../../shared/util'
import { ItemArt } from '../../shared/NFTArt'
import { Plus, Bolt, Eth } from '../../shared/Icons'

const MAX_MB = 2
const KINDS = [['pfp', 'Character'], ['3d', '3D'], ['abstract', 'Abstract']]

export default function Create() {
  const toast = useToast()
  const nav = useNavigate()
  const collections = useFetch('/market/collections')
  const summary = useFetch('/wallet/summary')
  const { user, setUser } = useAuth()
  const fee = summary.data?.createFee ?? 0
  const cantAfford = fee > 0 && user.balance < fee
  const fileRef = useRef(null)
  const [image, setImage] = useState(null)
  const [genKind, setGenKind] = useState('pfp')
  const [genSeed, setGenSeed] = useState(() => Math.floor(Math.random() * 1e6))
  const [drag, setDrag] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', collection: '', price: '0.25', listing: 'buy', royalty: 5, supply: 1 })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const readFile = (file) => {
    if (!file) return
    if (!/^image\/(png|jpe?g|gif|webp|svg\+xml)$/.test(file.type)) return toast('Unsupported file', 'Use PNG, JPG, GIF, WEBP or SVG.', 'err')
    if (file.size > MAX_MB * 1024 * 1024) return toast('File too large', `Max ${MAX_MB} MB.`, 'err')
    const fr = new FileReader()
    fr.onload = () => setImage(fr.result)
    fr.readAsDataURL(file)
  }

  const collName = collections.data?.items.find((c) => c.id === form.collection)?.name || 'My first collection'
  const preview = { id: 'preview', name: form.name || 'Untitled', preview: image, seed: genSeed, art: genKind, price: Number(form.price) || 0 }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Give your piece a name'
    if (!(Number(form.price) > 0)) e.price = 'Price must be above 0'
    if (!(Number(form.supply) >= 1)) e.supply = 'At least 1 edition'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      const body = {
        name: form.name.trim(), description: form.description, collection: form.collection || undefined,
        price: Number(form.price), listing: form.listing, royalty: Number(form.royalty), supply: Number(form.supply),
        ...(image ? { image } : { seed: genSeed, art: genKind }),
      }
      const r = await api('/nfts', { method: 'POST', body })
      if (r.user) setUser(r.user)
      toast('Your NFT is live', `${r.item.name} · ${fmt(r.item.price, 4)} ETH`)
      nav(`/dashboard/item/${r.item.id}`)
    } catch (err) {
      if (err.details) setErrors(err.details)
      toast('Couldn’t create NFT', err.message, 'err')
    } finally { setBusy(false) }
  }

  return (
    <div>
      <p className="muted dash-lead">Upload your artwork (or generate one), set a price and royalty, and list it on the market in one go.</p>
      <form className="create" onSubmit={submit} noValidate>
        <div className="create-form">
          <section className="panel">
            <h3>Artwork</h3>
            <div
              className={`drop-zone ${drag ? 'drag' : ''} ${image ? 'has' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); readFile(e.dataTransfer.files[0]) }}
              onClick={() => fileRef.current?.click()}
              role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileRef.current?.click()}
            >
              {image ? (
                <>
                  <img src={image} alt="Upload preview" />
                  <button type="button" className="btn btn-sm btn-ghost dz-remove" onClick={(e) => { e.stopPropagation(); setImage(null) }}>Remove</button>
                </>
              ) : (
                <div className="dz-empty">
                  <span className="dz-ico"><Plus /></span>
                  <strong>Drop an image here or click to browse</strong>
                  <span className="muted small">PNG, JPG, GIF, WEBP or SVG · max {MAX_MB} MB</span>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" hidden onChange={(e) => readFile(e.target.files[0])} />
            </div>
            {errors.image && <span className="err small">{errors.image}</span>}
            {!image && (
              <div className="gen">
                <span className="muted small">No file? Generate a one-of-a-kind piece:</span>
                <div className="seg three">{KINDS.map(([k, l]) => <button type="button" key={k} className={genKind === k ? 'on' : ''} onClick={() => setGenKind(k)}>{l}</button>)}</div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGenSeed(Math.floor(Math.random() * 1e6))}><Bolt /> Shuffle</button>
              </div>
            )}
          </section>

          <section className="panel">
            <h3>Details</h3>
            <label className="field">
              <span className="label">Name *</span>
              <input className={`input ${errors.name ? 'bad' : ''}`} value={form.name} onChange={set('name')} placeholder="e.g. Paper Ghost #01" maxLength={60} />
              {errors.name && <span className="err small">{errors.name}</span>}
            </label>
            <label className="field">
              <span className="label">Description</span>
              <textarea className="input" rows={4} value={form.description} onChange={set('description')} placeholder="Tell collectors the story behind it." maxLength={500} />
              <span className="tiny muted" style={{ textAlign: 'right' }}>{form.description.length}/500</span>
            </label>
            <label className="field">
              <span className="label">Collection</span>
              <select className="input" value={form.collection} onChange={set('collection')}>
                <option value="">My first collection (new)</option>
                {(collections.data?.items || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </section>

          <section className="panel">
            <h3>Sale</h3>
            <div className="seg" style={{ marginBottom: 4 }}>
              <button type="button" className={form.listing === 'buy' ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, listing: 'buy' }))}>Fixed price</button>
              <button type="button" className={form.listing === 'auction' ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, listing: 'auction' }))}>24h auction</button>
            </div>
            <div className="field-row">
              <label className="field">
                <span className="label">{form.listing === 'auction' ? 'Starting bid' : 'Price'} (ETH) *</span>
                <div className="input-wrap"><input type="number" min="0" step="0.001" value={form.price} onChange={set('price')} /><span className="mono muted">ETH</span></div>
                {errors.price && <span className="err small">{errors.price}</span>}
              </label>
              <label className="field">
                <span className="label">Editions</span>
                <div className="input-wrap"><input type="number" min="1" max="10000" value={form.supply} onChange={set('supply')} /></div>
                {errors.supply && <span className="err small">{errors.supply}</span>}
              </label>
            </div>
            <label className="field">
              <span className="label">Creator royalty · <strong className="accent">{form.royalty}%</strong></span>
              <input type="range" min="0" max="10" step="0.5" value={form.royalty} onChange={set('royalty')} className="range-input" />
              <span className="tiny muted">Paid to you on every resale.</span>
            </label>
          </section>
        </div>

        <aside className="create-side">
          <span className="label">Live preview</span>
          <article className="card static">
            <div className="card-media"><ItemArt nft={preview} /></div>
            <div className="card-body">
              <span className="card-coll">{collName}</span>
              <span className="card-title">{preview.name}</span>
              <div className="card-foot"><div><span className="label">{form.listing === 'auction' ? 'Starting bid' : 'Price'}</span><strong className="mono price"><Eth /> {fmt(preview.price, 4)}</strong></div></div>
            </div>
          </article>
          <dl className="co-sum">
            <div><dt>You receive</dt><dd className="mono">{fmt(preview.price, 4)} ETH</dd></div>
            <div><dt>Marketplace fee on sale</dt><dd className="mono">0%</dd></div>
            <div className="co-total"><dt>Minting fee (paid now)</dt><dd className="mono">{fmt(fee, 4)} ETH</dd></div>
          </dl>
          {cantAfford && <p className="err small" style={{ margin: 0 }}>Your balance ({fmt(user.balance, 4)} ETH) doesn’t cover the minting fee. <Link to="/dashboard/deposit" className="u-link">Deposit ETH</Link></p>}
          <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy || cantAfford}>{busy ? <><span className="spinner dark" /> Publishing…</> : <><Bolt /> {fee > 0 ? `Mint & list · ${fmt(fee, 4)} ETH` : 'Create & list'}</>}</button>
        </aside>
      </form>
    </div>
  )
}
