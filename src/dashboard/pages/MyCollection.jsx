import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { fmt } from '../../shared/util'
import { ErrorBox, Spinner, Empty } from '../../shared/ui'
import NFTCard from '../components/NFTCard'

const SORTS = {
  recent: ['Recently updated', () => 0],
  high: ['Highest price', (a, b) => b.price - a.price],
  low: ['Lowest price', (a, b) => a.price - b.price],
}

export default function MyCollection() {
  const { data, error, loading, reload, setData } = useFetch('/users/me/nfts')
  const [tab, setTab] = useState('all')
  const [sort, setSort] = useState('recent')

  const all = data?.items || []
  const groups = {
    all,
    listed: all.filter((n) => n.status !== 'unlisted'),
    unlisted: all.filter((n) => n.status === 'unlisted'),
    created: all.filter((n) => n.createdByMe),
  }
  const list = useMemo(() => [...groups[tab]].sort(SORTS[sort][1]), [data, tab, sort]) // eslint-disable-line react-hooks/exhaustive-deps
  const value = all.reduce((s, n) => s + n.price, 0)
  const onChange = (u) => setData((d) => ({ ...d, items: d.items.map((n) => (n.id === u.id ? u : n)) }))

  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (loading && !data) return <Spinner label="Loading your collection" />

  return (
    <div className="dash-stack">
      <div className="dash-row">
        <p className="muted" style={{ margin: 0 }}><strong className="mono ink">{all.length}</strong> items · value <strong className="mono ink">{fmt(value, 4)} ETH</strong></p>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          {Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <div className="tabs" role="tablist">
        {[['all', 'All'], ['listed', 'Listed'], ['unlisted', 'Not listed'], ['created', 'Created by me']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l} <span className="tab-count">{groups[k].length}</span></button>
        ))}
      </div>
      {list.length ? <div className="grid">{list.map((n) => <NFTCard key={n.id} nft={n} onChange={onChange} />)}</div> : (
        tab === 'created'
          ? <Empty title="You haven’t created anything" body="Upload your art and list it in under a minute." cta={<Link to="/dashboard/create" className="btn btn-primary" style={{ marginTop: 16 }}>Create an NFT</Link>} />
          : <Empty title="Nothing here yet" body="Buy something on the market or mint from the live drop." cta={<Link to="/dashboard/explore" className="btn btn-primary" style={{ marginTop: 16 }}>Explore the market</Link>} />
      )}
    </div>
  )
}
