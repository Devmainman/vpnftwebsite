import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context'
import { nftById, nfts, collectionOf, creatorById, creators } from '../data'
import { fmt, mulberry, shortAddr } from '../lib/util'
import NFTArt, { ItemArt } from '../components/NFTArt'
import NFTCard from '../components/NFTCard'
import Countdown from '../components/Countdown'
import { Heart, Share, Verified, Eth, Bolt, Arrow, Check } from '../components/Icons'

function PriceChart({ data }) {
  const w = 600, h = 160, pad = 10
  const lo = Math.min(...data), hi = Math.max(...data)
  const pts = data.map((v, i) => [pad + (i / (data.length - 1)) * (w - pad * 2), h - pad - ((v - lo) / (hi - lo || 1)) * (h - pad * 2)])
  const line = pts.map((p) => p.join(',')).join(' ')
  const area = `M${pts[0][0]},${h} L${line.replace(/ /g, ' L')} L${pts[pts.length - 1][0]},${h} Z`
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Price history">
      <defs>
        <linearGradient id="pc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#pc)" />
      <polyline points={line} fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="5" style={{ fill: 'var(--accent)' }} />
    </svg>
  )
}

export default function Item() {
  const { id } = useParams()
  const { likes, toggleLike, openCheckout, toast, owned, ownsItem, wallet } = useApp()
  const nft = owned.find((o) => o.id === id) || nftById[id]
  const [tab, setTab] = useState('traits')

  const activity = useMemo(() => {
    if (!nft) return []
    const r = mulberry(nft.seed)
    const kinds = ['Sale', 'Bid', 'Transfer', 'List']
    return Array.from({ length: 7 }, (_, i) => ({
      kind: i === 6 ? 'Minted' : kinds[Math.floor(r() * kinds.length)],
      who: creators[Math.floor(r() * creators.length)],
      price: +(nft.price * (0.5 + r() * 0.7)).toFixed(3),
      ago: `${i * 2 + 1 + Math.floor(r() * 3)}d ago`,
    }))
  }, [nft])

  if (!nft) {
    return <div className="container notfound"><h1 className="display">Item not found</h1><Link to="/explore" className="btn btn-primary">Back to explore</Link></div>
  }

  const c = collectionOf(nft)
  const mine = ownsItem(nft.id)
  const me = { name: 'You', seed: wallet ? parseInt(wallet.address.slice(2, 9), 16) : 1, kind: 'pfp', verified: false }
  const creator = nft.createdByMe ? me : creatorById[nft.creatorId]
  const owner = mine ? me : creatorById[nft.ownerId]
  const liked = likes.has(nft.id)
  const isAuction = !mine && nft.status === 'auction'
  const more = c.id ? nfts.filter((n) => n.collectionId === c.id && n.id !== nft.id).slice(0, 4) : []
  const change = ((nft.price - nft.lastSale) / nft.lastSale) * 100

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast('Link copied', 'Share it with your people.') }
    catch { toast('Couldn’t copy link', '', 'err') }
  }

  return (
    <div className="container">
      <div className="item">
        <div className="item-media">
          <div className="item-art"><ItemArt nft={nft} /></div>
          <div className="item-tools">
            <button className={`btn btn-ghost btn-sm ${liked ? 'accent' : ''}`} onClick={() => toggleLike(nft.id)}>
              <Heart width="15" height="15" style={liked ? { fill: 'currentColor' } : undefined} /> {(nft.likes || 0) + (liked ? 1 : 0)}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={share}><Share width="15" height="15" /> Share</button>
          </div>
        </div>

        <div>
          <nav className="crumbs"><Link to="/explore">Explore</Link>/{c.id ? <Link to={`/collection/${c.id}`}>{c.name}</Link> : <span>{c.name}</span>}</nav>
          {c.id ? <Link to={`/collection/${c.id}`} className="card-coll" style={{ fontSize: 15 }}>{c.name} {c.verified && <Verified />}</Link> : <span className="card-coll" style={{ fontSize: 15 }}>{c.name}</span>}
          <h1 className="display">{nft.name}</h1>

          <div className="people">
            {[['Creator', creator], ['Owner', owner]].map(([role, p]) => (
              <div key={role} className="person">
                <NFTArt seed={p.seed} kind={p.kind} />
                <div><span className="label">{role}</span><strong>{p.name} {p.verified && <Verified />}</strong></div>
              </div>
            ))}
          </div>

          <div className="buybox">
            <div className="buybox-top">
              <div>
                <span className="label">{mine ? 'You paid' : isAuction ? 'Current bid' : 'Price'}</span>
                <div className="big mono"><Eth />{fmt(nft.price, 3)}</div>
                <span className={`small mono ${change >= 0 ? 'up' : 'down'}`}>{change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}% vs last sale ({fmt(nft.lastSale, 3)} ETH)</span>
              </div>
              {isAuction && <div><span className="label" style={{ marginBottom: 8 }}>Auction ends in</span><Countdown to={nft.endsAt} variant="blocks" /></div>}
            </div>
            {mine ? (
              <>
                <div className="owned-note"><Check width="16" height="16" /> You own this piece</div>
                <div className="buybox-actions">
                  <button className="btn btn-primary btn-lg" onClick={() => toast('Listed for sale', `${nft.name} · ${fmt(nft.price * 1.2, 3)} ETH`)}>List for sale</button>
                  <button className="btn btn-ghost btn-lg" onClick={() => toast('Transfer started', 'Confirm in your wallet to send it.', 'info')}>Transfer</button>
                </div>
              </>
            ) : (
              <>
                <div className="buybox-actions">
                  <button className="btn btn-primary btn-lg" onClick={() => openCheckout(nft)}><Bolt /> {isAuction ? 'Place bid' : 'Buy now'}</button>
                  <button className="btn btn-ghost btn-lg" onClick={() => openCheckout({ ...nft, status: 'auction', price: +(nft.price * 0.9).toFixed(3) })}>Make offer</button>
                </div>
                <span className="tiny muted">0% marketplace fee · 5% creator royalty included · {nft.bids || 0} bids so far</span>
              </>
            )}
          </div>

          <div className="tabs" role="tablist">
            {[['traits', 'Traits'], ['activity', 'Activity'], ['details', 'Details']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
          <div className="tab-body">
            {tab === 'traits' && (
              <div className="traits">
                {(nft.traits || []).map((t) => (
                  <div key={t.type} className="trait">
                    <span className="label">{t.type}</span>
                    <strong>{t.value}</strong>
                    <span className="small muted mono">{t.rarity}% have this</span>
                    <div className="bar"><i style={{ width: `${100 - t.rarity * 3}%` }} /></div>
                  </div>
                ))}
              </div>
            )}
            {tab === 'activity' && (
              <div className="list">
                {activity.map((a, i) => (
                  <div key={i} className="list-row">
                    <span className="ev"><Arrow width="15" height="15" /></span>
                    <div><strong>{a.kind}</strong> <span className="muted">by {a.who.name}</span><div className="tiny muted">{a.ago}</div></div>
                    <span className="mono">{a.kind === 'Transfer' || a.kind === 'Minted' ? '—' : `${fmt(a.price, 3)} ETH`}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === 'details' && (
              <dl className="kv">
                <div><dt>Contract</dt><dd className="mono">{shortAddr('0x7a3f' + nft.seed.toString(16).padStart(36, '9c') + 'e1')}</dd></div>
                <div><dt>Token ID</dt><dd className="mono">{nft.name.split('#')[1] || nft.id}</dd></div>
                <div><dt>Standard</dt><dd>ERC-721</dd></div>
                <div><dt>Chain</dt><dd>Ethereum</dd></div>
                <div><dt>Royalty</dt><dd>{nft.royalty ?? 5}%</dd></div>
              </dl>
            )}
          </div>

          <div className="chart-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>Price history</strong><span className="muted small">Last 14 sales</span>
            </div>
            <PriceChart data={[...(nft.history || [nft.price]), nft.price]} />
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div><span className="eyebrow">Same collection</span><h2>More from {c.name}</h2></div>
            <Link to={`/collection/${c.id}`} className="link-arrow">View collection <Arrow /></Link>
          </div>
          <div className="grid">{more.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
        </section>
      )}
    </div>
  )
}
