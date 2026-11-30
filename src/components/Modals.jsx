import { useEffect, useState } from 'react'
import { useApp } from '../context'
import { Link } from 'react-router-dom'
import { collectionOf } from '../data'
import { fmt } from '../lib/util'
import { ItemArt } from './NFTArt'
import { Close, Check } from './Icons'

export function Modal({ open, onClose, children, title }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" aria-label="Close" onClick={onClose}><Close /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

const WALLETS = [
  { name: 'MetaMask', tag: 'Popular', grad: 'linear-gradient(135deg,#F6851B,#E2761B)' },
  { name: 'Coinbase Wallet', tag: '', grad: 'linear-gradient(135deg,#2C5FF6,#0052FF)' },
  { name: 'WalletConnect', tag: 'Mobile', grad: 'linear-gradient(135deg,#5CA0FF,#3B99FC)' },
  { name: 'Rainbow', tag: '', grad: 'linear-gradient(135deg,#FF4F4F,#FFD60A,#00F5A0,#3B99FC)' },
]

export function WalletModal() {
  const { walletOpen, setWalletOpen, connect } = useApp()
  const [busy, setBusy] = useState(null)
  const close = () => { setBusy(null); setWalletOpen(false) }
  const pickWallet = (name) => {
    setBusy(name)
    setTimeout(() => { setBusy(null); connect(name) }, 900)
  }
  return (
    <Modal open={walletOpen} onClose={close} title="Connect a wallet">
      <p className="muted small">Choose how you want to sign in. This demo never asks for a seed phrase.</p>
      <div className="wallet-list">
        {WALLETS.map((w) => (
          <button key={w.name} className="wallet-row" onClick={() => pickWallet(w.name)} disabled={!!busy}>
            <span className="wallet-ico" style={{ background: w.grad }}>{w.name[0]}</span>
            <span className="wallet-name">{w.name}</span>
            {busy === w.name ? <span className="spinner" /> : w.tag && <span className="chip chip-accent">{w.tag}</span>}
          </button>
        ))}
      </div>
      <p className="tiny muted">By connecting you agree to the Terms of Service.</p>
    </Modal>
  )
}

export function CheckoutModal() {
  const { checkout, setCheckout, wallet, spend, toast, addOwned, log } = useApp()
  const [stage, setStage] = useState('review') // review | pending | done
  const [bid, setBid] = useState('')
  const nft = checkout
  const isAuction = nft?.status === 'auction'
  const minBid = nft ? +(nft.price * 1.05).toFixed(3) : 0

  useEffect(() => { if (nft) { setStage('review'); setBid(String(minBid)) } }, [nft, minBid])

  if (!nft) return null
  const c = collectionOf(nft)
  const amount = isAuction ? Number(bid) : nft.price
  const fee = 0
  const total = +(amount + fee).toFixed(4)
  const invalid = isAuction && (!amount || amount < minBid)
  const broke = wallet && total > wallet.balance

  const confirm = () => {
    if (invalid || broke) return
    setStage('pending')
    setTimeout(() => {
      setStage('done')
      if (isAuction) log('Bid', nft, total)
      else { spend(total); addOwned({ ...nft, price: total }, 'Bought', total) }
      toast(isAuction ? 'Bid placed' : 'Purchase complete', `${nft.name} · ${fmt(total, 3)} ETH`)
    }, 1600)
  }

  return (
    <Modal open={!!nft} onClose={() => setCheckout(null)} title={isAuction ? 'Place a bid' : 'Complete checkout'}>
      <div className="co-item">
        <ItemArt nft={nft} className="co-thumb" />
        <div>
          <div className="muted small">{c.name}</div>
          <strong>{nft.name}</strong>
        </div>
        <span className="mono co-price">{fmt(nft.price, 3)} ETH</span>
      </div>

      {stage === 'done' ? (
        <div className="co-done">
          <span className="co-check"><Check width="28" height="28" /></span>
          <h4>{isAuction ? 'You’re the top bidder' : 'It’s yours'}</h4>
          <p className="muted small">{isAuction ? 'We’ll notify you if someone outbids you.' : 'The item will appear in your wallet within a few blocks.'}</p>
          <div className="co-done-actions">
            <Link to="/profile" className="btn btn-ghost" onClick={() => setCheckout(null)}>View in profile</Link>
            <button className="btn btn-primary" onClick={() => setCheckout(null)}>Done</button>
          </div>
        </div>
      ) : (
        <>
          {isAuction && (
            <label className="field">
              <span className="label">Your bid (min {fmt(minBid, 3)} ETH)</span>
              <div className="input-wrap">
                <input type="number" step="0.001" min={minBid} value={bid} onChange={(e) => setBid(e.target.value)} />
                <span className="mono muted">ETH</span>
              </div>
              {invalid && <span className="err small">Bid must be at least {fmt(minBid, 3)} ETH</span>}
            </label>
          )}
          <dl className="co-sum">
            <div><dt>{isAuction ? 'Bid' : 'Price'}</dt><dd className="mono">{fmt(amount || 0, 4)} ETH</dd></div>
            <div><dt>Marketplace fee</dt><dd className="mono accent">0%</dd></div>
            <div><dt>Creator royalty</dt><dd className="mono">included</dd></div>
            <div className="co-total"><dt>Total</dt><dd className="mono">{fmt(total || 0, 4)} ETH</dd></div>
          </dl>
          {broke && <p className="err small">Insufficient balance — you have {fmt(wallet.balance, 3)} ETH.</p>}
          <button className="btn btn-primary btn-block btn-lg" disabled={stage === 'pending' || invalid || broke} onClick={confirm}>
            {stage === 'pending' ? <><span className="spinner dark" /> Confirm in wallet…</> : isAuction ? 'Place bid' : 'Confirm purchase'}
          </button>
        </>
      )}
    </Modal>
  )
}
