import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { nfts, creators } from '../data'
import { fmt, compact } from '../lib/util'
import NFTArt from './NFTArt'

const KINDS = [['bought', 'Sale'], ['bid on', 'Bid'], ['listed', 'List'], ['minted', 'Mint']]
let uid = 0

function makeEvent() {
  const n = nfts[Math.floor(Math.random() * nfts.length)]
  const who = creators[Math.floor(Math.random() * creators.length)]
  const [verb, tag] = KINDS[Math.floor(Math.random() * KINDS.length)]
  return { id: ++uid, n, who, verb, tag, price: +(n.price * (0.85 + Math.random() * 0.4)).toFixed(3), at: Date.now() }
}

/** A simulated real-time feed of marketplace events, plus ticking headline stats. */
export default function LiveFeed() {
  const [events, setEvents] = useState(() => Array.from({ length: 6 }, makeEvent))
  const [vol, setVol] = useState(18432.6)
  const [sales, setSales] = useState(9214)
  const [online, setOnline] = useState(2418)
  const paused = useRef(false)

  useEffect(() => {
    const t = setInterval(() => {
      if (paused.current || document.hidden) return
      const e = makeEvent()
      setEvents((list) => [e, ...list].slice(0, 7))
      if (e.tag === 'Sale') { setVol((v) => v + e.price); setSales((s) => s + 1) }
      setOnline((o) => Math.max(1800, o + Math.round((Math.random() - 0.45) * 14)))
    }, 2600)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="section container reveal">
      <div className="section-head">
        <div><span className="eyebrow"><i className="live-dot" /> Real-time</span><h2>Happening now</h2></div>
        <Link to="/rankings" className="link-arrow">Full rankings →</Link>
      </div>
      <div className="live">
        <div className="live-stats">
          <div className="live-stat big"><span className="label">24h volume</span><strong className="mono">{fmt(vol, 1)} <em>ETH</em></strong></div>
          <div className="live-stat"><span className="label">Sales today</span><strong className="mono">{compact(sales)}</strong></div>
          <div className="live-stat"><span className="label">Collectors online</span><strong className="mono"><i className="live-dot" /> {fmt(online, 0)}</strong></div>
          <div className="live-stat"><span className="label">Avg. sale</span><strong className="mono">{fmt(vol / sales, 3)} ETH</strong></div>
        </div>
        <ul className="feed" onMouseEnter={() => { paused.current = true }} onMouseLeave={() => { paused.current = false }}>
          {events.map((e) => (
            <li key={e.id} className="feed-row">
              <NFTArt seed={e.who.seed} className="feed-av" />
              <span className="feed-text">
                <strong>{e.who.name}</strong> <span className="muted">{e.verb}</span>{' '}
                <Link to={`/item/${e.n.id}`}>{e.n.name}</Link>
              </span>
              <Link to={`/item/${e.n.id}`} className="feed-thumb"><NFTArt seed={e.n.seed} /></Link>
              <span className="feed-price mono">{fmt(e.price, 3)} ETH</span>
              <span className={`feed-tag t-${e.tag.toLowerCase()}`}>{e.tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
