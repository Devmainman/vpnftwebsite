import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDash } from '../DashContext'
import { fmt } from '../../shared/util'
import { ItemArt } from '../../shared/NFTArt'
import Countdown from '../../shared/Countdown'
import { Heart, Eth, Clock, Check } from '../../shared/Icons'

export default function NFTCard({ nft: initial, onChange }) {
  const { likes, toggleLike, openCheckout } = useDash()
  const [nft, setNft] = useState(initial)
  if (initial.id !== nft.id || initial.price !== nft.price || initial.status !== nft.status || initial.mine !== nft.mine) setNft(initial)

  const liked = likes.has(nft.id)
  const isAuction = !nft.mine && nft.status === 'auction'
  const forSale = !nft.mine && ['buy', 'new'].includes(nft.status)

  const like = async () => {
    const r = await toggleLike(nft.id)
    if (r) setNft((n) => ({ ...n, likes: r.likes }))
  }
  const done = (updated) => { if (updated) { setNft(updated); onChange?.(updated) } }

  return (
    <article className="card">
      <div className="card-media">
        <Link to={`/dashboard/item/${nft.id}`} aria-label={nft.name}><ItemArt nft={nft} /></Link>
        {isAuction && nft.endsAt && <span className="chip chip-dark card-timer"><Clock width="13" height="13" /><Countdown to={nft.endsAt} /></span>}
        {!nft.mine && nft.status === 'new' && <span className="chip chip-accent card-timer">New</span>}
        {nft.mine && <span className="chip chip-accent card-timer"><Check width="13" height="13" /> Owned</span>}
        <button className={`like ${liked ? 'on' : ''}`} aria-pressed={liked} aria-label="Like" onClick={like}>
          <Heart width="14" height="14" /> {nft.likes || 0}
        </button>
      </div>
      <div className="card-body">
        {nft.collectionId
          ? <Link to={`/dashboard/collections/${nft.collectionId}`} className="card-coll">{nft.collectionName}</Link>
          : <span className="card-coll">{nft.collectionName}</span>}
        <Link to={`/dashboard/item/${nft.id}`} className="card-title">{nft.name}</Link>
        <div className="card-foot">
          <div>
            <span className="label">{nft.mine ? (nft.status === 'unlisted' ? 'Not listed' : 'Listed at') : isAuction ? 'Current bid' : 'Price'}</span>
            <strong className="mono price"><Eth /> {fmt(nft.price, 3)}</strong>
          </div>
          {forSale || isAuction
            ? <button className="btn btn-sm btn-primary card-cta" onClick={() => openCheckout(nft, done)}>{isAuction ? 'Place bid' : 'Buy now'}</button>
            : <Link to={`/dashboard/item/${nft.id}`} className="btn btn-sm btn-ghost card-cta">View</Link>}
        </div>
      </div>
    </article>
  )
}
