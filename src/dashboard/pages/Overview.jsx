import { Link } from 'react-router-dom'
import { useAuth } from '../../shared/auth'
import useFetch from '../../shared/useFetch'
import { fmt } from '../../shared/util'
import Countdown from '../../shared/Countdown'
import { ErrorBox, Spinner } from '../../shared/ui'
import { Plus, Search, Bolt, Arrow } from '../../shared/Icons'
import NFTCard from '../components/NFTCard'
import ActivityList from '../components/ActivityList'

export default function Overview() {
  const { user } = useAuth()
  const ov = useFetch('/users/me/overview')
  const drop = useFetch('/drops/current')
  const ending = useFetch('/market/nfts?status=auction&sort=ending&limit=4')
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const d = ov.data

  return (
    <div className="dash-stack">
      <section className="dash-hello">
        <div>
          <span className="eyebrow">{greet}</span>
          <h2>{Date.now() - new Date(user.createdAt).getTime() < 10 * 60 * 1000 ? 'Welcome' : 'Welcome back'}, {user.displayName || `@${user.username}`}.</h2>
          {!user.displayName && <p className="muted">Add a display name in <Link to="/dashboard/settings" className="u-link">Settings</Link> so creators know who you are.</p>}
        </div>
        <div className="dash-quick">
          <Link to="/dashboard/explore" className="btn btn-primary"><Search /> Explore market</Link>
          <Link to="/dashboard/create" className="btn btn-ghost"><Plus /> Create NFT</Link>
        </div>
      </section>

      {ov.error ? <ErrorBox error={ov.error} onRetry={ov.reload} /> : (
        <section className="dash-kpis">
          <div className="stat"><span className="label">Portfolio value</span><strong>{d ? fmt(d.portfolioValue, 3) : '—'} <small>ETH</small></strong></div>
          <div className="stat"><span className="label">Items owned</span><strong>{d ? d.itemsOwned : '—'}</strong></div>
          <div className="stat"><span className="label">Total spent</span><strong>{d ? fmt(d.spent, 3) : '—'} <small>ETH</small></strong></div>
          <div className="stat"><span className="label">Balance · <Link to="/dashboard/deposit" className="u-link">Deposit</Link></span><strong>{fmt(user.balance, 3)} <small>ETH</small></strong></div>
        </section>
      )}

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-head"><h3>Recent activity</h3><Link to="/dashboard/activity" className="link-arrow">All <Arrow /></Link></div>
          {ov.loading && !d ? <Spinner /> : d?.recentActivity?.length ? <ActivityList items={d.recentActivity} /> : (
            <p className="muted">Nothing yet. Your buys, bids, mints and creations will show up here.</p>
          )}
          {d?.openBids > 0 && <p className="tiny muted mono" style={{ marginTop: 12 }}>You’re the top bidder on {d.openBids} live auction{d.openBids > 1 ? 's' : ''}</p>}
        </section>

        {drop.data?.drop && (
          <section className="dash-drop">
            <div>
              <span className="eyebrow">Live drop</span>
              <h3>{drop.data.drop.name}</h3>
              <p>{fmt(drop.data.drop.minted, 0)} / {fmt(drop.data.drop.supply, 0)} minted · {drop.data.drop.price} ETH each</p>
            </div>
            <Countdown to={drop.data.drop.endsAt} variant="blocks" />
            <Link to="/dashboard/drops" className="btn btn-dark"><Bolt /> Go to mint</Link>
          </section>
        )}
      </div>

      <section>
        <div className="panel-head"><h3>Auctions ending soon</h3><Link to="/dashboard/explore?status=auction" className="link-arrow">All auctions <Arrow /></Link></div>
        {ending.error ? <ErrorBox error={ending.error} onRetry={ending.reload} />
          : ending.loading && !ending.data ? <Spinner />
          : <div className="grid">{ending.data.items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>}
      </section>
    </div>
  )
}
