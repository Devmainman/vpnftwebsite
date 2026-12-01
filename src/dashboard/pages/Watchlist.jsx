import { useState } from 'react'
import { Link } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { fmt, compact } from '../../shared/util'
import NFTArt from '../../shared/NFTArt'
import { ErrorBox, Spinner, Empty } from '../../shared/ui'
import { Verified } from '../../shared/Icons'
import { useDash } from '../DashContext'
import NFTCard from '../components/NFTCard'

export default function Watchlist() {
  const { data, error, loading, reload, setData } = useFetch('/users/me/watchlist')
  const { toggleFollow } = useDash()
  const [tab, setTab] = useState('liked')

  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (loading && !data) return <Spinner label="Loading watchlist" />
  const { items, creators } = data

  const unfollow = async (c) => {
    const r = await toggleFollow(c.id)
    if (r && !r.following) setData((d) => ({ ...d, creators: d.creators.filter((x) => x.id !== c.id) }))
  }

  return (
    <div className="dash-stack">
      <div className="tabs" role="tablist">
        <button className={tab === 'liked' ? 'on' : ''} onClick={() => setTab('liked')}>Liked items <span className="tab-count">{items.length}</span></button>
        <button className={tab === 'creators' ? 'on' : ''} onClick={() => setTab('creators')}>Followed creators <span className="tab-count">{creators.length}</span></button>
      </div>

      {tab === 'liked' && (items.length
        ? <div className="grid">{items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
        : <Empty title="No liked items" body="Tap the heart on any piece in the market to save it here." cta={<Link to="/dashboard/explore" className="btn btn-primary" style={{ marginTop: 16 }}>Explore the market</Link>} />)}

      {tab === 'creators' && (creators.length ? (
        <div className="list">
          {creators.map((c) => (
            <div key={c.id} className="list-row follow-row">
              <NFTArt seed={c.seed} kind="pfp" />
              <div>
                <Link to={`/dashboard/creators/${c.id}`} className="act-name">{c.name} {c.verified && <Verified style={{ display: 'inline', verticalAlign: '-2px' }} />}</Link>
                <div className="tiny muted mono">{compact(c.followers)} followers · {fmt(c.volume, 1)} ETH sold</div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => unfollow(c)}>Unfollow</button>
            </div>
          ))}
        </div>
      ) : <Empty title="Not following anyone" body="Follow creators from their page to see their drops first." cta={<Link to="/dashboard/rankings" className="btn btn-primary" style={{ marginTop: 16 }}>Find creators</Link>} />)}
    </div>
  )
}
