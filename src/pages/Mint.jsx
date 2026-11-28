import { useEffect, useState } from 'react'
import { useApp } from '../context'
import { DROP } from '../data'
import { fmt } from '../lib/util'
import NFTArt from '../components/NFTArt'
import Countdown from '../components/Countdown'
import { Plus, Minus, Bolt, Chevron, Check } from '../components/Icons'

const FAQ = [
  ['What am I minting?', 'Each Zest Genesis token is a 1/1 generative artwork rendered from its own on-chain seed. Your piece is revealed 48 hours after sell-out.'],
  ['How many can I mint?', `Up to ${DROP.maxPerWallet} per wallet during the public phase. Allowlist holders could mint 2 in the earlier phase.`],
  ['What are the fees?', 'Mint price plus network gas. There is no marketplace fee, and a 5% royalty applies on secondary sales.'],
  ['Which chain is it on?', 'Ethereum mainnet, ERC-721. You can trade it here or on any compatible marketplace.'],
]

export default function Mint() {
  const { wallet, requireWallet, spend, toast, addOwned } = useApp()
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [qty, setQty] = useState(1)
  const [minted, setMinted] = useState(DROP.minted)
  const [mine, setMine] = useState(0)
  const [stage, setStage] = useState('idle') // idle | pending | done

  useEffect(() => {
    if (!auto) return
    const t = setInterval(() => setActive((a) => (a + 1) % DROP.previewSeeds.length), 2200)
    return () => clearInterval(t)
  }, [auto])

  const left = DROP.maxPerWallet - mine
  const total = +(qty * DROP.price).toFixed(4)
  const pct = (minted / DROP.supply) * 100
  const broke = wallet && total > wallet.balance

  const mint = () => {
    if (!requireWallet()) return
    if (broke || left <= 0) return
    setStage('pending')
    setTimeout(() => {
      const tokens = Array.from({ length: qty }, (_, i) => {
        const n = minted + i + 1
        return { id: `zest-${n}`, name: `Zest Genesis #${n}`, collectionName: DROP.name, seed: 9000 + n * 17, art: 'pfp', price: DROP.price, likes: 0, traits: [{ type: 'Phase', value: 'Public', rarity: 68 }, { type: 'Reveal', value: 'Pending', rarity: 100 }] }
      })
      addOwned(tokens, 'Minted', DROP.price)
      setMinted((m) => m + qty)
      setMine((m) => m + qty)
      spend(total)
      setStage('done')
      toast(`Minted ${qty} × ${DROP.name}`, `${fmt(total, 3)} ETH · reveal in 48h`)
      setQty(1)
      setTimeout(() => setStage('idle'), 2400)
    }, 1800)
  }

  return (
    <div className="container">
      <div className="mint">
        <div>
          <div className="mint-art">
            <span className="chip chip-lemon"><i className="live-dot" style={{ background: '#0A0A0A' }} /> Public mint live</span>
            {DROP.previewSeeds.map((s, i) => <NFTArt key={s} seed={s} className={i === active ? 'show' : ''} label={`Preview ${i + 1}`} />)}
          </div>
          <div className="mint-thumbs">
            {DROP.previewSeeds.map((s, i) => (
              <button key={s} className={i === active ? 'on' : ''} aria-label={`Show preview ${i + 1}`} onClick={() => { setAuto(false); setActive(i) }}>
                <NFTArt seed={s} />
              </button>
            ))}
          </div>
        </div>

        <div className="mint-panel">
          <span className="eyebrow">Featured drop · by Mira Vale</span>
          <h1 className="display">{DROP.name}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 17 }}>10,000 hand-drawn characters with 200+ traits — caps, halos, visors and horns. Every one is rendered on-chain from its own seed and revealed after sell-out.</p>

          <div className="phases">
            {DROP.phases.map((p) => (
              <div key={p.name} className={`phase ${p.status}`}>
                <span className="phase-dot" />
                <div><strong>{p.name}</strong><div className="small muted">{p.note}</div></div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`chip ${p.status === 'live' ? 'chip-lemon' : 'chip-line'}`}>{p.status === 'live' ? 'Live' : p.status === 'ended' ? 'Ended' : 'Soon'}</span>
                  {p.price && <div className="mono small" style={{ marginTop: 4 }}>{p.price} ETH</div>}
                </div>
              </div>
            ))}
          </div>

          <div className="minter">
            <div>
              <div className="progress"><i style={{ width: `${pct}%` }} /></div>
              <div className="progress-meta"><span className="mono">{fmt(minted, 0)} / {fmt(DROP.supply, 0)}</span><span className="mono lemon">{pct.toFixed(1)}% minted</span></div>
            </div>
            <div className="minter-row">
              <div>
                <span className="label">Quantity {mine > 0 && `· you own ${mine}`}</span>
                <div className="qty" style={{ marginTop: 6 }}>
                  <button aria-label="Decrease" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}><Minus /></button>
                  <strong className="mono">{qty}</strong>
                  <button aria-label="Increase" disabled={qty >= left} onClick={() => setQty((q) => q + 1)}><Plus /></button>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="label">Total</span>
                <div className="mono" style={{ fontSize: 30, fontWeight: 700 }}>{fmt(total, 3)} <span className="lemon">ETH</span></div>
              </div>
            </div>
            {broke && <span className="err small">Insufficient balance.</span>}
            <button className="btn btn-lemon btn-lg btn-block" onClick={mint} disabled={stage !== 'idle' || left <= 0 || broke}>
              {stage === 'pending' ? <><span className="spinner dark" /> Minting…</>
                : stage === 'done' ? <><Check /> Minted!</>
                  : left <= 0 ? 'Wallet limit reached'
                    : !wallet ? <><Bolt /> Connect & mint</> : <><Bolt /> Mint {qty}</>}
            </button>
            <div>
              <span className="label" style={{ marginBottom: 8 }}>Public phase ends in</span>
              <Countdown to={DROP.endsAt} variant="blocks" />
            </div>
          </div>

          <div className="faq">
            {FAQ.map(([qn, a]) => (
              <details key={qn}>
                <summary>{qn} <Chevron /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
