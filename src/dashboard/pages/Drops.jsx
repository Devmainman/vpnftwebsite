import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { api } from '../../shared/api'
import { useAuth } from '../../shared/auth'
import { useToast } from '../../shared/toast'
import { fmt } from '../../shared/util'
import NFTArt from '../../shared/NFTArt'
import Countdown from '../../shared/Countdown'
import { ErrorBox, Spinner } from '../../shared/ui'
import { Plus, Minus, Bolt, Chevron, Check } from '../../shared/Icons'

const FAQ = [
  ['What am I minting?', 'Each token is a one-of-one character rendered from its own seed. It lands in your collection straight away.'],
  ['How many can I mint?', 'There’s a per-account limit shown above. Your remaining allowance updates after each mint.'],
  ['What are the fees?', 'Just the mint price. There’s no marketplace fee, and a 5% royalty applies on resales.'],
]

export default function Drops() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const { data, error, loading, reload, setData } = useFetch('/drops/current')
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [qty, setQty] = useState(1)
  const [busy, setBusy] = useState(false)
  const [justMinted, setJustMinted] = useState([])

  useEffect(() => {
    if (!auto || !data) return
    const t = setInterval(() => setActive((a) => (a + 1) % data.drop.previewSeeds.length), 2200)
    return () => clearInterval(t)
  }, [auto, data])

  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (loading && !data) return <Spinner label="Loading drop" />

  const { drop } = data
  const left = Math.max(0, drop.maxPerWallet - (user.mintedFromDrop || 0))
  const total = +(qty * drop.price).toFixed(4)
  const pct = (drop.minted / drop.supply) * 100
  const broke = total > user.balance
  const soldOut = drop.minted >= drop.supply

  const mint = async () => {
    setBusy(true)
    try {
      const r = await api('/drops/current/mint', { method: 'POST', body: { quantity: qty } })
      setUser(r.user)
      setData((d) => ({ ...d, drop: r.drop }))
      setJustMinted(r.items)
      setQty(1)
      toast(`Minted ${r.items.length} × ${drop.name}`, `${fmt(total, 4)} ETH · now in your collection`)
    } catch (err) {
      toast('Mint failed', err.message, 'err')
    } finally { setBusy(false) }
  }

  return (
    <div className="mint">
      <div>
        <div className="mint-art">
          <span className="chip chip-accent"><i className="live-dot on-accent" /> Public mint live</span>
          {drop.previewSeeds.map((s, i) => <NFTArt key={s} seed={s} kind="pfp" className={i === active ? 'show' : ''} label={`Preview ${i + 1}`} />)}
        </div>
        <div className="mint-thumbs">
          {drop.previewSeeds.map((s, i) => (
            <button key={s} className={i === active ? 'on' : ''} aria-label={`Show preview ${i + 1}`} onClick={() => { setAuto(false); setActive(i) }}><NFTArt seed={s} kind="pfp" /></button>
          ))}
        </div>
      </div>

      <div className="mint-panel">
        <span className="eyebrow">Featured drop</span>
        <h1 className="display">{drop.name}</h1>
        <p className="muted" style={{ margin: 0, fontSize: 17 }}>{fmt(drop.supply, 0)} hand-drawn characters with 200+ traits — caps, halos, visors and horns. Every one is rendered from its own seed.</p>

        <div className="phases">
          {drop.phases.map((p) => (
            <div key={p.name} className={`phase ${p.status}`}>
              <span className="phase-dot" />
              <div><strong>{p.name}</strong><div className="small muted">{p.note}</div></div>
              <div style={{ textAlign: 'right' }}>
                <span className={`chip ${p.status === 'live' ? 'chip-accent' : 'chip-line'}`}>{p.status === 'live' ? 'Live' : p.status === 'ended' ? 'Ended' : 'Soon'}</span>
                {p.price != null && <div className="mono small" style={{ marginTop: 4 }}>{p.price} ETH</div>}
              </div>
            </div>
          ))}
        </div>

        <div className="minter">
          <div>
            <div className="progress"><i style={{ width: `${pct}%` }} /></div>
            <div className="progress-meta"><span>{fmt(drop.minted, 0)} / {fmt(drop.supply, 0)}</span><span className="accent">{pct.toFixed(1)}% minted</span></div>
          </div>
          <div className="minter-row">
            <div>
              <span className="label">Quantity · {left} of {drop.maxPerWallet} left for you</span>
              <div className="qty" style={{ marginTop: 6 }}>
                <button aria-label="Decrease" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}><Minus /></button>
                <strong className="mono">{qty}</strong>
                <button aria-label="Increase" disabled={qty >= left} onClick={() => setQty((q) => q + 1)}><Plus /></button>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="label">Total</span>
              <div className="mono" style={{ fontSize: 30, fontWeight: 600 }}>{fmt(total, 4)} <span className="accent">ETH</span></div>
            </div>
          </div>
          {broke && left > 0 && <span className="err small">Insufficient balance ({fmt(user.balance, 4)} ETH). <Link to="/dashboard/deposit" className="u-link">Deposit ETH</Link></span>}
          <button className="btn btn-primary btn-lg btn-block" onClick={mint} disabled={busy || left <= 0 || broke || soldOut}>
            {busy ? <><span className="spinner dark" /> Minting…</> : soldOut ? 'Sold out' : left <= 0 ? 'Account limit reached' : <><Bolt /> Mint {qty}</>}
          </button>
          {justMinted.length > 0 && (
            <div className="owned-note"><Check width="16" height="16" /> Minted {justMinted.map((n) => n.name.split('#')[1] && `#${n.name.split('#')[1]}`).join(', ')} — <Link to="/dashboard/collection" className="u-link">view in your collection</Link></div>
          )}
          <div><span className="label" style={{ marginBottom: 8 }}>Public phase ends in</span><Countdown to={drop.endsAt} variant="blocks" /></div>
        </div>

        <div className="faq">
          {FAQ.map(([q, a]) => <details key={q}><summary>{q} <Chevron /></summary><p>{a}</p></details>)}
        </div>
      </div>
    </div>
  )
}
