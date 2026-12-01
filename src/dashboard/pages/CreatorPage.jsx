import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { fmt, compact } from '../../shared/util'
import NFTArt from '../../shared/NFTArt'
import { ErrorBox, Spinner } from '../../shared/ui'
import { Verified } from '../../shared/Icons'
import { useDash } from '../DashContext'
import NFTCard from '../components/NFTCard'

export default function CreatorPage() {
  const { id } = useParams()
  const { data, error, loading, reload, setData } = useFetch(`/market/creators/${id}`)
  const { following, toggleFollow } = useDash()
  const [tab, setTab] = useState('items')

  if (error) return <ErrorBox error={error} onRetry={error.status === 404 ? null : reload} />
  if (loading && !data) return <Spinner label="Loading creator" />
  const { creator: cr, collections, items } = data
  const isFollowing = following.has(cr.id)

  const follow = async () => {
    const r = await toggleFollow(cr.id, cr.name)
    if (r) setData((d) => ({ ...d, creator: { ...d.creator, followers: r.followers } }))
  }

  return (
    <div className="dash-stack">
      <div className="banner dash-banner"><NFTArt seed={cr.seed + 5} kind="3d" /></div>
      <div className="coll-head">
        <div className="coll-avatar round"><NFTArt seed={cr.seed} kind="pfp" label={cr.name} /></div>
        <div>
          <span className="chip chip-line">{cr.handle}</span>
          <h1 className="display" style={{ marginTop: 10 }}>{cr.name} {cr.verified && <Verified />}</h1>
          <span className="muted">{compact(cr.followers)} followers</span>
        </div>
        <div><button className={`btn ${isFollowing ? 'btn-ghost' : 'btn-primary'}`} onClick={follow}>{isFollowing ? 'Following' : 'Follow'}</button></div>
      </div>
      <div className="coll-stats four">
        <div className="stat"><span className="label">Total sold</span><strong className="mono">{fmt(cr.volume, 1)} ETH</strong></div>
        <div className="stat"><span className="label">Items</span><strong className="mono">{cr.items}</strong></div>
        <div className="stat"><span className="label">Collections</span><strong className="mono">{collections.length}</strong></div>
        <div className="stat"><span className="label">Followers</span><strong className="mono">{compact(cr.followers)}</strong></div>
      </div>
      <div className="tabs" role="tablist">
        <button className={tab === 'items' ? 'on' : ''} onClick={() => setTab('items')}>Items <span className="tab-count">{items.length}</span></button>
        <button className={tab === 'collections' ? 'on' : ''} onClick={() => setTab('collections')}>Collections <span className="tab-count">{collections.length}</span></button>
      </div>
      {tab === 'items' && <div className="grid">{items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>}
      {tab === 'collections' && (
        <div className="coll-cards">
          {collections.map((c) => (
            <Link key={c.id} to={`/dashboard/collections/${c.id}`} className="coll-card">
              <div className="coll-card-banner"><NFTArt seed={c.seed + 1} kind="abstract" /></div>
              <div className="coll-card-avatar"><NFTArt seed={c.seed} kind={c.art} /></div>
              <div className="coll-card-body">
                <strong>{c.name} {c.verified && <Verified />}</strong>
                <div className="coll-card-stats"><span><span className="label">Floor</span><span className="mono">{fmt(c.floor, 3)}</span></span><span><span className="label">Volume</span><span className="mono">{compact(c.volume)}</span></span><span><span className="label">Items</span><span className="mono">{compact(c.items)}</span></span></div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
