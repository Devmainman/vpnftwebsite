import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context'
import { creatorById, collections, nfts, nftById } from '../data'
import { fmt, compact, shortAddr } from '../lib/util'
import NFTArt, { ItemArt } from '../components/NFTArt'
import NFTCard from '../components/NFTCard'
import { Verified, Wallet, Share, Plus } from '../components/Icons'

const ago = (t) => {
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000))
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

function Tabs({ tabs, tab, setTab }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(([k, l, n]) => (
        <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
          {l} {n != null && <span className="tab-count">{n}</span>}
        </button>
      ))}
    </div>
  )
}

function Empty({ title, body, cta }) {
  return <div className="empty"><h3>{title}</h3><p className="muted">{body}</p>{cta}</div>
}

/* ---------------- My profile ---------------- */
function MyProfile() {
  const { wallet, setWalletOpen, owned, activity, likes, toast } = useApp()
  const [tab, setTab] = useState('owned')

  if (!wallet) {
    return (
      <div className="container notfound">
        <span className="eyebrow">Your profile</span>
        <h1 className="display">Connect to see<br />your collection.</h1>
        <p className="muted">Your owned, created and liked items live here once a wallet is connected.</p>
        <button className="btn btn-primary btn-lg" onClick={() => setWalletOpen(true)}><Wallet /> Connect wallet</button>
      </div>
    )
  }

  const seed = parseInt(wallet.address.slice(2, 9), 16)
  const created = owned.filter((o) => o.createdByMe)
  const liked = [...likes].map((id) => nftById[id] || owned.find((o) => o.id === id)).filter(Boolean)
  const value = owned.reduce((s, o) => s + (o.price || 0), 0)

  return (
    <>
      <div className="banner"><NFTArt seed={seed + 3} kind="abstract" /></div>
      <div className="container">
        <div className="coll-head">
          <div className="coll-avatar round"><NFTArt seed={seed} kind="pfp" /></div>
          <div>
            <span className="chip chip-line">{wallet.provider}</span>
            <h1 className="display" style={{ marginTop: 10, fontSize: 'clamp(36px,5vw,64px)' }}>{shortAddr(wallet.address)}</h1>
            <span className="muted mono small">{fmt(wallet.balance, 4)} ETH available</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/create" className="btn btn-primary"><Plus /> Create</Link>
            <button className="icon-btn" aria-label="Copy address" onClick={() => navigator.clipboard?.writeText(wallet.address).then(() => toast('Address copied'))}><Share /></button>
          </div>
        </div>

        <div className="coll-stats four">
          <div className="stat"><span className="label">Items owned</span><strong className="mono">{owned.length}</strong></div>
          <div className="stat"><span className="label">Created</span><strong className="mono">{created.length}</strong></div>
          <div className="stat"><span className="label">Est. value</span><strong className="mono">{fmt(value, 3)} ETH</strong></div>
          <div className="stat"><span className="label">Liked</span><strong className="mono">{liked.length}</strong></div>
        </div>

        <Tabs tab={tab} setTab={setTab} tabs={[['owned', 'Owned', owned.length], ['created', 'Created', created.length], ['liked', 'Liked', liked.length], ['activity', 'Activity', activity.length]]} />
        <div className="tab-body">
          {tab === 'owned' && (owned.length
            ? <div className="grid">{owned.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
            : <Empty title="Nothing here yet" body="Buy something on the floor or mint from a live drop." cta={<Link to="/explore" className="btn btn-primary" style={{ marginTop: 16 }}>Explore the floor</Link>} />)}
          {tab === 'created' && (created.length
            ? <div className="grid">{created.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
            : <Empty title="You haven’t created anything" body="Upload your art and mint it in under a minute." cta={<Link to="/create" className="btn btn-primary" style={{ marginTop: 16 }}>Create an NFT</Link>} />)}
          {tab === 'liked' && (liked.length
            ? <div className="grid">{liked.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
            : <Empty title="No likes yet" body="Tap the heart on any piece to save it here." />)}
          {tab === 'activity' && (activity.length ? (
            <div className="list">
              {activity.map((a, i) => (
                <div key={i} className="list-row">
                  <ItemArt nft={{ seed: a.seed, art: a.art, image: a.image, name: a.name }} />
                  <div><strong>{a.kind}</strong> <Link to={`/item/${a.itemId}`} className="muted">{a.name}</Link><div className="tiny muted">{ago(a.at)}</div></div>
                  <span className="mono">{a.price != null ? `${fmt(a.price, 3)} ETH` : '—'}</span>
                </div>
              ))}
            </div>
          ) : <Empty title="No activity" body="Your buys, bids, mints and creations will show up here." />)}
        </div>
      </div>
    </>
  )
}

/* ---------------- Creator profile ---------------- */
function CreatorProfile({ id }) {
  const { following, toggleFollow, toast } = useApp()
  const [tab, setTab] = useState('items')
  const cr = creatorById[id]
  const colls = useMemo(() => collections.filter((c) => c.creatorId === id), [id])
  const items = useMemo(() => nfts.filter((n) => n.creatorId === id), [id])

  if (!cr) return <div className="container notfound"><h1 className="display">Creator not found</h1><Link to="/" className="btn btn-primary">Home</Link></div>
  const isFollowing = following.has(cr.id)

  return (
    <>
      <div className="banner"><NFTArt seed={cr.seed + 5} kind="3d" /></div>
      <div className="container">
        <div className="coll-head">
          <div className="coll-avatar round"><NFTArt seed={cr.seed} label={cr.name} /></div>
          <div>
            <span className="chip chip-line">{cr.handle}</span>
            <h1 className="display" style={{ marginTop: 10 }}>{cr.name} {cr.verified && <Verified />}</h1>
            <span className="muted">{compact(cr.followers + (isFollowing ? 1 : 0))} followers</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className={`btn ${isFollowing ? 'btn-ghost' : 'btn-primary'}`} onClick={() => { toggleFollow(cr.id); if (!isFollowing) toast(`Following ${cr.name}`, 'Their new drops will show up first.') }}>
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <button className="icon-btn" aria-label="Share" onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => toast('Link copied'))}><Share /></button>
          </div>
        </div>

        <div className="coll-stats four">
          <div className="stat"><span className="label">Total sold</span><strong className="mono">{fmt(cr.volume, 1)} ETH</strong></div>
          <div className="stat"><span className="label">Items</span><strong className="mono">{cr.items}</strong></div>
          <div className="stat"><span className="label">Collections</span><strong className="mono">{colls.length}</strong></div>
          <div className="stat"><span className="label">Followers</span><strong className="mono">{compact(cr.followers)}</strong></div>
        </div>
        <p className="coll-desc">{cr.name} works between code and colour — building collectible series that reward the people who hold them early. Based everywhere, minting on every chain.</p>

        <Tabs tab={tab} setTab={setTab} tabs={[['items', 'Items', items.length], ['collections', 'Collections', colls.length]]} />
        <div className="tab-body">
          {tab === 'items' && <div className="grid">{items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>}
          {tab === 'collections' && (
            <div className="coll-cards">
              {colls.map((c) => (
                <Link key={c.id} to={`/collection/${c.id}`} className="coll-card">
                  <div className="coll-card-banner"><NFTArt seed={c.seed + 1} /></div>
                  <div className="coll-card-avatar"><NFTArt seed={c.seed} /></div>
                  <div className="coll-card-body">
                    <strong>{c.name} {c.verified && <Verified />}</strong>
                    <div className="coll-card-stats"><span><span className="label">Floor</span><span className="mono">{fmt(c.floor, 3)}</span></span><span><span className="label">Volume</span><span className="mono">{compact(c.volume)}</span></span><span><span className="label">Items</span><span className="mono">{compact(c.items)}</span></span></div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default function Profile() {
  const { id } = useParams()
  return id ? <CreatorProfile id={id} /> : <MyProfile />
}
