import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context'
import { collectionById, creatorById, nfts } from '../data'
import { fmt, compact } from '../lib/util'
import NFTArt from '../components/NFTArt'
import NFTCard from '../components/NFTCard'
import { Verified, Share } from '../components/Icons'
import { SORTS } from './Explore'

export default function Collection() {
  const { id } = useParams()
  const c = collectionById[id]
  const { toast } = useApp()
  const [sort, setSort] = useState('recent')
  const [watch, setWatch] = useState(false)
  const items = useMemo(() => nfts.filter((n) => n.collectionId === id).sort(SORTS[sort][1]), [id, sort])

  if (!c) return <div className="container notfound"><h1 className="display">Collection not found</h1><Link to="/explore" className="btn btn-primary">Explore</Link></div>
  const creator = creatorById[c.creatorId]

  const stats = [
    ['Floor', `${fmt(c.floor, 3)} ETH`],
    ['Total volume', `${compact(c.volume)} ETH`],
    ['Items', compact(c.items)],
    ['Owners', compact(c.owners)],
    ['Listed', `${c.listed}%`],
  ]

  return (
    <>
      <div className="banner"><NFTArt seed={c.seed + 1} /></div>
      <div className="container">
        <div className="coll-head">
          <div className="coll-avatar"><NFTArt seed={c.seed} label={c.name} /></div>
          <div>
            <span className="chip chip-line">{c.category}</span>
            <h1 className="display" style={{ marginTop: 10 }}>{c.name} {c.verified && <Verified />}</h1>
            <span className="muted">by <strong style={{ color: 'var(--text)' }}>{creator.name}</strong></span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className={`btn ${watch ? 'btn-ghost' : 'btn-primary'}`} onClick={() => { setWatch(!watch); if (!watch) toast('Added to watchlist', c.name) }}>{watch ? 'Watching' : 'Watch'}</button>
            <button className="icon-btn" aria-label="Share" onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => toast('Link copied'))}><Share /></button>
          </div>
        </div>

        <div className="coll-stats">
          {stats.map(([l, v]) => <div key={l} className="stat"><span className="label">{l}</span><strong className="mono">{v}</strong></div>)}
        </div>
        <p className="coll-desc">{c.description}</p>

        <div className="section-head" style={{ marginTop: 40 }}>
          <div><span className="eyebrow">{items.length} listed here</span></div>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            {Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div className="grid">{items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
      </div>
    </>
  )
}
