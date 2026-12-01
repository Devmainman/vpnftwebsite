import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { api } from '../../shared/api'
import { useToast } from '../../shared/toast'
import { fmt } from '../../shared/util'
import NFTArt, { ItemArt } from '../../shared/NFTArt'
import Countdown from '../../shared/Countdown'
import { ErrorBox, Spinner } from '../../shared/ui'
import { Heart, Share, Verified, Eth, Bolt, Check, Arrow } from '../../shared/Icons'
import { useDash } from '../DashContext'
import NFTCard from '../components/NFTCard'
import { ago } from '../components/ActivityList'

function PriceChart({ data }) {
  const w = 600, h = 160, pad = 10
  const pts0 = data.length > 1 ? data : [data[0], data[0]]
  const lo = Math.min(...pts0), hi = Math.max(...pts0)
  const pts = pts0.map((v, i) => [pad + (i / (pts0.length - 1)) * (w - pad * 2), h - pad - ((v - lo) / (hi - lo || 1)) * (h - pad * 2)])
  const line = pts.map((p) => p.join(',')).join(' ')
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Price history">
      <polygon points={`${pad},${h} ${line} ${w - pad},${h}`} fill="var(--accent)" opacity="0.12" />
      <polyline points={line} fill="none" stroke="var(--ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="5" fill="var(--accent)" stroke="var(--ink)" />
    </svg>
  )
}

function Person({ role, p }) {
  if (!p) return null
  const body = (
    <>
      <NFTArt seed={p.seed} kind="pfp" />
      <div><span className="label">{role}</span><strong>{p.isUser ? (p.isYou ? 'You' : p.name) : p.name} {p.verified && <Verified />}</strong></div>
    </>
  )
  return p.id ? <Link to={`/dashboard/creators/${p.id}`} className="person">{body}</Link> : <div className="person">{body}</div>
}

function OwnerTools({ item, onUpdate }) {
  const toast = useToast()
  const [price, setPrice] = useState(String(item.price))
  const [busy, setBusy] = useState(false)

  const change = async (status) => {
    setBusy(true)
    try {
      const r = await api(`/nfts/${item.id}/listing`, { method: 'PATCH', body: { status, price: Number(price) } })
      onUpdate(r.item)
      toast(status === 'unlisted' ? 'Removed from sale' : status === 'auction' ? 'Auction started' : 'Listed for sale', status === 'unlisted' ? item.name : `${item.name} · ${fmt(r.item.price, 4)} ETH`)
    } catch (err) {
      toast('Couldn’t update listing', err.message, 'err')
    } finally { setBusy(false) }
  }

  return (
    <>
      <div className="owned-note"><Check width="16" height="16" /> You own this piece {item.status === 'unlisted' ? '· not listed' : `· listed (${item.status === 'auction' ? 'auction' : 'fixed price'})`}</div>
      {item.status === 'unlisted' || (item.status === 'auction' && item.bids === 0) || item.status === 'buy' ? (
        <label className="field">
          <span className="label">{item.status === 'unlisted' ? 'List price (ETH)' : 'Update price (ETH)'}</span>
          <div className="input-wrap"><input type="number" min="0" step="0.001" value={price} onChange={(e) => setPrice(e.target.value)} /><span className="mono muted">ETH</span></div>
        </label>
      ) : null}
      <div className="buybox-actions">
        {item.status === 'unlisted' ? (
          <>
            <button className="btn btn-primary btn-lg" disabled={busy || !(Number(price) > 0)} onClick={() => change('buy')}>List for sale</button>
            <button className="btn btn-ghost btn-lg" disabled={busy || !(Number(price) > 0)} onClick={() => change('auction')}>Start 24h auction</button>
          </>
        ) : (
          <>
            {item.status === 'buy' && <button className="btn btn-primary btn-lg" disabled={busy || !(Number(price) > 0)} onClick={() => change('buy')}>Update price</button>}
            <button className="btn btn-ghost btn-lg" disabled={busy || (item.status === 'auction' && item.bids > 0)} onClick={() => change('unlisted')}>Remove from sale</button>
          </>
        )}
      </div>
      {item.status === 'auction' && item.bids > 0 && <span className="tiny muted">This auction has bids, so it can’t be withdrawn.</span>}
    </>
  )
}

export default function Item() {
  const { id } = useParams()
  const { data, error, loading, reload, setData } = useFetch(`/market/nfts/${id}`)
  const { likes, toggleLike, openCheckout } = useDash()
  const toast = useToast()

  if (error) return <ErrorBox error={error} onRetry={error.status === 404 ? null : reload} />
  if (loading && !data) return <Spinner label="Loading item" />

  const { item, collection, creator, owner, more, activity } = data
  const setItem = (updated) => updated && setData((d) => ({ ...d, item: updated }))
  const liked = likes.has(item.id)
  const isAuction = item.status === 'auction'
  const forSale = !item.mine && ['buy', 'new', 'auction'].includes(item.status)
  const change = item.lastSale ? ((item.price - item.lastSale) / item.lastSale) * 100 : 0
  const ownerShown = item.mine ? { ...owner, isYou: true } : owner

  const like = async () => {
    const r = await toggleLike(item.id)
    if (r) setItem({ ...item, likes: r.likes })
  }
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast('Link copied') } catch { toast('Couldn’t copy link', '', 'err') }
  }

  return (
    <div>
      <div className="item">
        <div className="item-media">
          <div className="item-art"><ItemArt nft={item} /></div>
          <div className="item-tools">
            <button className={`btn btn-ghost btn-sm ${liked ? 'accent' : ''}`} onClick={like}><Heart width="15" height="15" style={liked ? { fill: 'currentColor' } : undefined} /> {item.likes}</button>
            <button className="btn btn-ghost btn-sm" onClick={share}><Share width="15" height="15" /> Share</button>
          </div>
        </div>

        <div>
          <nav className="crumbs"><Link to="/dashboard/explore">Explore</Link>/{collection ? <Link to={`/dashboard/collections/${collection.id}`}>{collection.name}</Link> : <span>{item.collectionName}</span>}</nav>
          <h1 className="display">{item.name}</h1>
          {item.description && <p className="coll-desc">{item.description}</p>}

          <div className="people">
            <Person role="Creator" p={item.createdByMe ? { ...creator, isUser: true, isYou: true } : creator} />
            <Person role="Owner" p={ownerShown} />
          </div>

          <div className="buybox">
            <div className="buybox-top">
              <div>
                <span className="label">{item.mine ? (item.status === 'unlisted' ? 'Last price' : 'Your price') : isAuction ? 'Current bid' : 'Price'}</span>
                <div className="big mono"><Eth />{fmt(item.price, 4)}</div>
                {!!change && <span className={`small mono ${change >= 0 ? 'up' : 'down'}`}>{change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}% vs last sale ({fmt(item.lastSale, 4)} ETH)</span>}
              </div>
              {isAuction && item.endsAt && <div><span className="label" style={{ marginBottom: 8 }}>Auction ends in</span><Countdown to={item.endsAt} variant="blocks" /></div>}
            </div>
            {item.mine ? <OwnerTools item={item} onUpdate={setItem} /> : forSale ? (
              <>
                {item.youAreHighestBidder && <div className="owned-note"><Check width="16" height="16" /> You’re the highest bidder</div>}
                <button className="btn btn-primary btn-lg btn-block" onClick={() => openCheckout(item, (u) => { setItem(u); reload() })}><Bolt /> {isAuction ? 'Place bid' : 'Buy now'}</button>
                <span className="tiny muted">0% marketplace fee · {item.royalty}% creator royalty included{isAuction ? ` · ${item.bids} bids so far` : ''}</span>
              </>
            ) : <p className="muted" style={{ margin: 0 }}>Not currently for sale.</p>}
          </div>

          <div className="tabs" role="tablist"><button className="on" role="tab" aria-selected>Traits</button></div>
          <div className="tab-body">
            <div className="traits">
              {item.traits.map((t) => (
                <div key={t.type} className="trait">
                  <span className="label">{t.type}</span><strong>{t.value}</strong>
                  <span className="small muted mono">{t.rarity}% have this</span>
                  <div className="bar"><i style={{ width: `${Math.max(4, 100 - t.rarity * 3)}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>Price history</strong><span className="muted small mono">{item.history.length} points</span></div>
            <PriceChart data={[...item.history, item.price]} />
          </div>

          {activity.length > 0 && (
            <div className="chart-wrap">
              <strong>Recent activity on this item</strong>
              <div className="list" style={{ marginTop: 10 }}>
                {activity.map((a, i) => (
                  <div key={i} className="list-row" style={{ gridTemplateColumns: '1fr auto' }}>
                    <div><span className={`act-kind k-${a.kind.toLowerCase()}`}>{a.kind}</span> <span className="tiny muted mono">{ago(a.at)}</span></div>
                    <span className="mono">{a.price != null ? `${fmt(a.price, 4)} ETH` : '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {more.length > 0 && collection && (
        <section className="section">
          <div className="section-head">
            <div><span className="eyebrow">Same collection</span><h2>More from {collection.name}</h2></div>
            <Link to={`/dashboard/collections/${collection.id}`} className="link-arrow">View collection <Arrow /></Link>
          </div>
          <div className="grid">{more.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
        </section>
      )}
    </div>
  )
}
