import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { collectionById } from '../data'
import { fmt } from '../lib/util'
import NFTArt from './NFTArt'
import Countdown from './Countdown'
import { Heart, Verified, Eth, Clock } from './Icons'

export default function NFTCard({ nft }) {
  const { likes, toggleLike, openCheckout } = useApp()
  const c = collectionById[nft.collectionId]
  const liked = likes.has(nft.id)
  const isAuction = nft.status === 'auction'

  return (
    <article className="card">
      <div className="card-media">
        <Link to={`/item/${nft.id}`} aria-label={nft.name}><NFTArt seed={nft.seed} label={nft.name} /></Link>
        {isAuction && <span className="chip chip-dark card-timer"><Clock width="13" height="13" /><Countdown to={nft.endsAt} /></span>}
        {nft.status === 'new' && <span className="chip chip-lemon card-timer">New</span>}
        <button className={`like ${liked ? 'on' : ''}`} aria-pressed={liked} aria-label="Like"
          onClick={() => toggleLike(nft.id)}>
          <Heart width="14" height="14" /> {nft.likes + (liked ? 1 : 0)}
        </button>
      </div>
      <div className="card-body">
        <Link to={`/collection/${c.id}`} className="card-coll">{c.name}{c.verified && <Verified />}</Link>
        <Link to={`/item/${nft.id}`} className="card-title">{nft.name}</Link>
        <div className="card-foot">
          <div>
            <span className="label">{isAuction ? 'Current bid' : 'Price'}</span>
            <strong className="mono price"><Eth /> {fmt(nft.price, 3)}</strong>
          </div>
          <button className="btn btn-sm btn-lemon card-cta" onClick={() => openCheckout(nft)}>
            {isAuction ? 'Place bid' : 'Buy now'}
          </button>
        </div>
      </div>
    </article>
  )
}
