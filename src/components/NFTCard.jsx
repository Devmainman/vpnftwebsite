import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { collectionOf } from '../data'
import { fmt } from '../lib/util'
import { ItemArt } from './NFTArt'
import Countdown from './Countdown'
import { Heart, Verified, Eth, Clock, Check } from './Icons'

export default function NFTCard({ nft }) {
  const { likes, toggleLike, openCheckout, ownsItem } = useApp()
  const c = collectionOf(nft)
  const liked = likes.has(nft.id)
  const mine = ownsItem(nft.id)
  const isAuction = !mine && nft.status === 'auction'

  return (
    <article className="card">
      <div className="card-media">
        <Link to={`/item/${nft.id}`} aria-label={nft.name}><ItemArt nft={nft} /></Link>
        {isAuction && <span className="chip chip-dark card-timer"><Clock width="13" height="13" /><Countdown to={nft.endsAt} /></span>}
        {!mine && nft.status === 'new' && <span className="chip chip-accent card-timer">New</span>}
        {mine && <span className="chip chip-accent card-timer"><Check width="13" height="13" /> Owned</span>}
        <button className={`like ${liked ? 'on' : ''}`} aria-pressed={liked} aria-label="Like" onClick={() => toggleLike(nft.id)}>
          <Heart width="14" height="14" /> {(nft.likes || 0) + (liked ? 1 : 0)}
        </button>
      </div>
      <div className="card-body">
        {c.id
          ? <Link to={`/collection/${c.id}`} className="card-coll">{c.name}{c.verified && <Verified />}</Link>
          : <span className="card-coll">{c.name}</span>}
        <Link to={`/item/${nft.id}`} className="card-title">{nft.name}</Link>
        <div className="card-foot">
          <div>
            <span className="label">{mine ? 'Paid' : isAuction ? 'Current bid' : 'Price'}</span>
            <strong className="mono price"><Eth /> {fmt(nft.price, 3)}</strong>
          </div>
          {mine
            ? <Link to={`/item/${nft.id}`} className="btn btn-sm btn-ghost card-cta">View</Link>
            : <button className="btn btn-sm btn-primary card-cta" onClick={() => openCheckout(nft)}>{isAuction ? 'Place bid' : 'Buy now'}</button>}
        </div>
      </div>
    </article>
  )
}
