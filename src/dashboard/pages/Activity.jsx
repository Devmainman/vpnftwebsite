import { useState } from 'react'
import { Link } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { ErrorBox, Spinner, Empty } from '../../shared/ui'
import ActivityList from '../components/ActivityList'

const KINDS = ['All', 'Bought', 'Sold', 'Bid', 'Minted', 'Created', 'Listed']

export default function Activity() {
  const { data, error, loading, reload } = useFetch('/users/me/activity')
  const [tab, setTab] = useState('All')

  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (loading && !data) return <Spinner label="Loading activity" />
  const all = data.items
  const list = tab === 'All' ? all : all.filter((a) => a.kind === tab)

  return (
    <div className="dash-stack">
      <div className="tabs" role="tablist">
        {KINDS.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {k} <span className="tab-count">{k === 'All' ? all.length : all.filter((a) => a.kind === k).length}</span>
          </button>
        ))}
      </div>
      {list.length ? <ActivityList items={list} /> : (
        <Empty title="No activity yet" body="Your buys, sales, bids, mints and creations will be listed here." cta={<Link to="/dashboard/explore" className="btn btn-primary" style={{ marginTop: 16 }}>Explore the market</Link>} />
      )}
    </div>
  )
}
