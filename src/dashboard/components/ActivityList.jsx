import { Link } from 'react-router-dom'
import { fmt } from '../../shared/util'
import NFTArt from '../../shared/NFTArt'

export const ago = (t) => {
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000))
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export default function ActivityList({ items }) {
  return (
    <div className="list">
      {items.map((a) => (
        <div key={a.id} className="list-row">
          <NFTArt seed={a.seed} kind={a.art} />
          <div>
            <span className={`act-kind k-${a.kind.toLowerCase()}`}>{a.kind}</span>{' '}
            {a.itemId ? <Link to={`/dashboard/item/${a.itemId}`} className="act-name">{a.name}</Link> : <span className="act-name">{a.name}</span>}
            <div className="tiny muted mono">{ago(a.at)}</div>
          </div>
          <span className="mono">{a.price != null ? `${fmt(a.price, 4)} ETH` : '—'}</span>
        </div>
      ))}
    </div>
  )
}
