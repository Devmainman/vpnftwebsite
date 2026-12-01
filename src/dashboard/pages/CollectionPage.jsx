import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { fmt, compact } from '../../shared/util'
import NFTArt from '../../shared/NFTArt'
import { ErrorBox, Spinner } from '../../shared/ui'
import { Verified } from '../../shared/Icons'
import NFTCard from '../components/NFTCard'

const SORTS = {
  recent: ['Recently listed', (a, b) => new Date(b.listedAt) - new Date(a.listedAt)],
  low: ['Price: low to high', (a, b) => a.price - b.price],
  high: ['Price: high to low', (a, b) => b.price - a.price],
  liked: ['Most liked', (a, b) => b.likes - a.likes],
}

export default function CollectionPage() {
  const { slug } = useParams()
  const { data, error, loading, reload } = useFetch(`/market/collections/${slug}`)
  const [sort, setSort] = useState('recent')
  const items = useMemo(() => (data ? [...data.items].sort(SORTS[sort][1]) : []), [data, sort])

  if (error) return <ErrorBox error={error} onRetry={error.status === 404 ? null : reload} />
  if (loading && !data) return <Spinner label="Loading collection" />
  const { collection: c, creator } = data

  return (
    <div className="dash-stack">
      <div className="banner dash-banner"><NFTArt seed={c.seed + 1} kind="abstract" /></div>
      <div className="coll-head">
        <div className="coll-avatar"><NFTArt seed={c.seed} kind={c.art} label={c.name} /></div>
        <div>
          <span className="chip chip-line">{c.category} · {c.chain}</span>
          <h1 className="display" style={{ marginTop: 10 }}>{c.name} {c.verified && <Verified />}</h1>
          {creator && <span className="muted">by <Link to={`/dashboard/creators/${creator.id}`} className="u-link">{creator.name}</Link></span>}
        </div>
      </div>
      <div className="coll-stats">
        {[['Floor', `${fmt(c.floor, 3)} ETH`], ['Total volume', `${compact(c.volume)} ETH`], ['Items', compact(c.items)], ['Owners', compact(c.owners)], ['Listed', `${c.listed}%`]].map(([l, v]) => (
          <div key={l} className="stat"><span className="label">{l}</span><strong className="mono">{v}</strong></div>
        ))}
      </div>
      <p className="coll-desc">{c.description}</p>
      <div className="dash-row">
        <span className="eyebrow">{items.length} on the market</span>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          {Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <div className="grid">{items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
    </div>
  )
}
