import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context'
import { collections } from '../data'
import { fmt } from '../lib/util'
import { ItemArt } from '../components/NFTArt'
import { Modal } from '../components/Modals'
import { Plus, Bolt, Check, Eth } from '../components/Icons'

const MAX_MB = 8
const KINDS = [['pfp', 'Character'], ['3d', '3D'], ['abstract', 'Abstract']]
const STEPS = ['Uploading artwork to IPFS', 'Minting token on-chain', 'Listing on the marketplace']

export default function Create() {
  const { wallet, requireWallet, addOwned, toast } = useApp()
  const nav = useNavigate()
  const fileRef = useRef(null)
  const pendingRef = useRef(false)
  const [image, setImage] = useState(null)
  const [genKind, setGenKind] = useState('pfp')
  const [genSeed, setGenSeed] = useState(() => Math.floor(Math.random() * 1e6))
  const [drag, setDrag] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', collection: '', price: '0.25', listing: 'fixed', royalty: 5, supply: 1 })
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(-1) // -1 idle, 0..2 running, 3 done

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const readFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast('Unsupported file', 'Use PNG, JPG, GIF, WEBP or SVG.', 'err')
    if (file.size > MAX_MB * 1024 * 1024) return toast('File too large', `Max ${MAX_MB} MB.`, 'err')
    const fr = new FileReader()
    fr.onload = () => setImage(fr.result)
    fr.readAsDataURL(file)
  }

  const preview = {
    id: 'preview',
    name: form.name || 'Untitled',
    image,
    seed: genSeed,
    art: genKind,
    price: Number(form.price) || 0,
    status: form.listing === 'auction' ? 'auction' : 'buy',
    collectionName: collections.find((c) => c.id === form.collection)?.name || 'My first collection',
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Give your piece a name'
    if (!(Number(form.price) > 0)) e.price = 'Price must be above 0'
    setErrors(e)
    return !Object.keys(e).length
  }

  // If the user had to connect a wallet first, finish creating once it connects
  useEffect(() => {
    if (wallet && pendingRef.current) { pendingRef.current = false; run() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet])

  const submit = (ev) => {
    ev.preventDefault()
    if (!validate()) return
    if (!requireWallet()) { pendingRef.current = true; return }
    run()
  }

  const run = () => {
    setStep(0)
    STEPS.forEach((_, i) => setTimeout(() => setStep(i + 1), 1100 * (i + 1)))
    setTimeout(() => {
      const id = `c${Date.now().toString(36)}`
      const item = {
        ...preview,
        id,
        collectionId: form.collection || null,
        description: form.description,
        royalty: form.royalty,
        supply: Number(form.supply) || 1,
        likes: 0,
        createdByMe: true,
        lastSale: preview.price,
        endsAt: Date.now() + 24 * 36e5,
        history: [preview.price],
        traits: [{ type: 'Edition', value: `1 of ${form.supply}`, rarity: 100 }, { type: 'Royalty', value: `${form.royalty}%`, rarity: 100 }],
      }
      addOwned(item, 'Created', null)
    }, 1100 * STEPS.length)
  }

  const finish = () => {
    setStep(-1)
    nav('/profile')
  }

  return (
    <div className="container">
      <header className="page-head">
        <span className="eyebrow">Create</span>
        <h1 className="display">Mint something <span className="hl">new.</span></h1>
      </header>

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
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => readFile(e.target.files[0])} />
            </div>
            {!image && (
              <div className="gen">
                <span className="muted small">No file? Generate a one-of-a-kind piece:</span>
                <div className="seg three">
                  {KINDS.map(([k, l]) => <button type="button" key={k} className={genKind === k ? 'on' : ''} onClick={() => setGenKind(k)}>{l}</button>)}
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGenSeed(Math.floor(Math.random() * 1e6))}><Bolt /> Shuffle</button>
              </div>
            )}
          </section>

          <section className="panel">
            <h3>Details</h3>
            <label className="field">
              <span className="label">Name *</span>
              <input className={`input ${errors.name ? 'bad' : ''}`} value={form.name} onChange={set('name')} placeholder="e.g. Lemon Ghost #01" maxLength={60} />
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
                {collections.slice(0, 6).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </section>

          <section className="panel">
            <h3>Sale</h3>
            <div className="seg" style={{ marginBottom: 14 }}>
              <button type="button" className={form.listing === 'fixed' ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, listing: 'fixed' }))}>Fixed price</button>
              <button type="button" className={form.listing === 'auction' ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, listing: 'auction' }))}>Timed auction</button>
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
              </label>
            </div>
            <label className="field">
              <span className="label">Creator royalty · <strong className="accent">{form.royalty}%</strong></span>
              <input type="range" min="0" max="10" step="0.5" value={form.royalty} onChange={set('royalty')} className="range-input" />
              <span className="tiny muted">Paid to you on every resale, forever.</span>
            </label>
          </section>
        </div>

        <aside className="create-side">
          <span className="label" style={{ marginBottom: 10 }}>Live preview</span>
          <article className="card static">
            <div className="card-media"><ItemArt nft={preview} /></div>
            <div className="card-body">
              <span className="card-coll">{preview.collectionName}</span>
              <span className="card-title">{preview.name}</span>
              <div className="card-foot">
                <div><span className="label">{form.listing === 'auction' ? 'Starting bid' : 'Price'}</span><strong className="mono price"><Eth /> {fmt(preview.price, 3)}</strong></div>
              </div>
            </div>
          </article>
          <dl className="co-sum">
            <div><dt>You receive</dt><dd className="mono">{fmt(preview.price, 4)} ETH</dd></div>
            <div><dt>Marketplace fee</dt><dd className="mono accent">0%</dd></div>
            <div><dt>Est. gas</dt><dd className="mono">~0.002 ETH</dd></div>
          </dl>
          <button className="btn btn-primary btn-lg btn-block" type="submit">
            <Bolt /> {wallet ? 'Create & list' : 'Connect & create'}
          </button>
        </aside>
      </form>

      <Modal open={step >= 0} onClose={() => step >= STEPS.length && finish()} title={step >= STEPS.length ? 'Your NFT is live' : 'Creating your NFT'}>
        <div className="steps-list">
          {STEPS.map((s, i) => (
            <div key={s} className={`step-item ${step > i ? 'done' : step === i ? 'run' : ''}`}>
              <span className="step-ico">{step > i ? <Check width="14" height="14" /> : step === i ? <span className="spinner" /> : i + 1}</span>
              {s}
            </div>
          ))}
        </div>
        {step >= STEPS.length && <button className="btn btn-primary btn-block" onClick={finish}>View in profile</button>}
      </Modal>
    </div>
  )
}
