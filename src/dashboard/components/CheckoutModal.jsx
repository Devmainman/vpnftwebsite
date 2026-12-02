import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../shared/api'
import { useAuth } from '../../shared/auth'
import { useToast } from '../../shared/toast'
import { fmt } from '../../shared/util'
import { ItemArt } from '../../shared/NFTArt'
import { Modal } from '../../shared/ui'
import { Check } from '../../shared/Icons'

export default function CheckoutModal({ state, onClose }) {
  const { user, setUser, refresh } = useAuth()
  const toast = useToast()
  const nft = state?.nft
  const isAuction = nft?.status === 'auction'
  const minBid = nft ? +(nft.price * 1.05).toFixed(4) : 0
  const [stage, setStage] = useState('review') // review | pending | done
  const [bid, setBid] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (nft) { setStage('review'); setBid(String(minBid)); setError('') }
  }, [nft, minBid])

  if (!nft) return null
  const amount = isAuction ? Number(bid) : nft.price
  const invalid = isAuction && (!amount || amount < minBid)
  const broke = amount > (user?.balance ?? 0)

  const confirm = async () => {
    if (invalid || broke) return
    setStage('pending'); setError('')
    try {
      const r = isAuction
        ? await api(`/market/nfts/${nft.id}/bid`, { method: 'POST', body: { amount } })
        : await api(`/market/nfts/${nft.id}/buy`, { method: 'POST' })
      if (r.user) setUser(r.user); else refresh().catch(() => {})
      state.onDone?.(r.item)
      setStage('done')
      toast(isAuction ? 'Bid placed' : 'Purchase complete', `${nft.name} · ${fmt(amount, 4)} ETH`)
    } catch (err) {
      setError(err.message)
      setStage('review')
    }
  }

  return (
    <Modal open onClose={onClose} title={isAuction ? 'Place a bid' : 'Checkout'}>
      <div className="co-item">
        <ItemArt nft={nft} className="co-thumb" />
        <div><div className="muted small">{nft.collectionName}</div><strong>{nft.name}</strong></div>
        <span className="mono co-price">{fmt(nft.price, 4)} ETH</span>
      </div>

      {stage === 'done' ? (
        <div className="co-done">
          <span className="co-check"><Check width="28" height="28" /></span>
          <h4>{isAuction ? 'You’re the top bidder' : 'It’s yours'}</h4>
          <p className="muted small">{isAuction ? 'We’ll show it in your activity; you can be outbid until the auction ends.' : 'It’s now in your collection.'}</p>
          <div className="co-done-actions">
            <Link to={isAuction ? '/dashboard/activity' : '/dashboard/collection'} className="btn btn-ghost" onClick={onClose}>{isAuction ? 'View activity' : 'View collection'}</Link>
            <button className="btn btn-primary" onClick={onClose}>Done</button>
          </div>
        </div>
      ) : (
        <>
          {isAuction && (
            <label className="field">
              <span className="label">Your bid (min {fmt(minBid, 4)} ETH)</span>
              <div className="input-wrap"><input type="number" step="0.001" min={minBid} value={bid} onChange={(e) => setBid(e.target.value)} /><span className="mono muted">ETH</span></div>
              {invalid && <span className="err small">Bid must be at least {fmt(minBid, 4)} ETH</span>}
            </label>
          )}
          <dl className="co-sum">
            <div><dt>{isAuction ? 'Bid' : 'Price'}</dt><dd className="mono">{fmt(amount || 0, 4)} ETH</dd></div>
            <div><dt>Marketplace fee</dt><dd className="mono">0%</dd></div>
            <div><dt>Creator royalty</dt><dd className="mono">{nft.royalty ?? 5}% included</dd></div>
            <div className="co-total"><dt>Total</dt><dd className="mono">{fmt(amount || 0, 4)} ETH</dd></div>
          </dl>
          <p className="tiny muted mono">Balance: {fmt(user?.balance ?? 0, 4)} ETH</p>
          {broke && <p className="err small">Insufficient balance for this {isAuction ? 'bid' : 'purchase'}. <Link to="/dashboard/deposit" className="u-link" onClick={onClose}>Deposit ETH</Link></p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block btn-lg" disabled={stage === 'pending' || invalid || broke} onClick={confirm}>
            {stage === 'pending' ? <><span className="spinner dark" /> Processing…</> : isAuction ? 'Place bid' : 'Confirm purchase'}
          </button>
        </>
      )}
    </Modal>
  )
}
