import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { collections, creatorById, CHAINS, getRanking } from '../data'
import { fmt, compact } from '../lib/util'
import NFTArt from './NFTArt'
import { Verified, Arrow, Chevron } from './Icons'

const SLIDE_MS = 6000

/** Marketplace-style hero: chain tabs → rotating featured-collection banner → collection carousel. */
export default function FeaturedHero() {
  const [chain, setChain] = useState('All')
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const rail = useRef(null)

  const list = useMemo(() => {
    const ranked = getRanking('24h')
    return chain === 'All' ? ranked : ranked.filter((c) => c.chain === chain)
  }, [chain])
  const featured = list.slice(0, 5)
  const slide = featured[idx % Math.max(featured.length, 1)]

  useEffect(() => { setIdx(0) }, [chain])
  useEffect(() => {
    if (paused || featured.length < 2) return
    const t = setTimeout(() => setIdx((i) => (i + 1) % featured.length), SLIDE_MS)
    return () => clearTimeout(t)
  }, [idx, paused, featured.length])

  const go = (d) => setIdx((i) => (i + d + featured.length) % featured.length)
  const scrollRail = (d) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.8, behavior: 'smooth' })

  // 14 item thumbnails per featured collection, derived from its seed
  const thumbs = slide ? Array.from({ length: 14 }, (_, i) => slide.seed * 13 + i * 97) : []

  return (
    <section className="fh container">
      <div className="fh-intro">
        <div>
          <h1 className="fh-h1">Collect the <span className="hl">unreal.</span></h1>
          <p className="fh-sub">Discover, buy and mint one-of-a-kind digital art across every major chain — with 0% marketplace fees.</p>
        </div>
        <div className="fh-intro-ctas">
          <Link to="/explore" className="btn btn-lemon btn-lg">Explore NFTs <Arrow /></Link>
          <Link to="/create" className="btn btn-ghost btn-lg">Create</Link>
        </div>
      </div>

      <div className="fh-chains" role="tablist" aria-label="Filter by chain">
        {CHAINS.map((c) => (
          <button key={c} role="tab" aria-selected={chain === c} className={chain === c ? 'on' : ''} onClick={() => setChain(c)}>
            {c !== 'All' && <span className={`chain-dot chain-${c.toLowerCase()}`} />}{c}
          </button>
        ))}
      </div>

      {slide ? (
        <div className="fh-banner" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="fh-bg" key={slide.id}><NFTArt seed={slide.seed + 1} /></div>
          <div className="fh-shade" />

          <div className="fh-showcase" key={`s${slide.id}`} aria-hidden="true">
            {[2, 3, 4].map((k, i) => <div key={k} className={`fh-tile t${i}`}><NFTArt seed={slide.seed + k * 7} kind={slide.art} /></div>)}
          </div>

          {/* --w = longest word, so the title always fits its column instead of running into the art */}
          <h2 className="fh-title" key={`t${slide.id}`} style={{ '--w': Math.max(...slide.name.split(' ').map((w) => w.length)) }}>{slide.name}</h2>

          <div className="fh-foot">
            <div className="fh-meta">
              <Link to={`/collection/${slide.id}`} className="fh-name">{slide.name} {slide.verified && <Verified />}</Link>
              <span className="muted small">by {creatorById[slide.creatorId].name} · {slide.chain} · Floor <span className="mono">{fmt(slide.floorNow, 3)} ETH</span></span>
            </div>
            <div className="fh-thumbs">
              {thumbs.map((s, i) => (
                <Link key={s} to={`/collection/${slide.id}`} className={`fh-thumb ${i === 0 ? 'on' : ''}`} aria-label={`${slide.name} item ${i + 1}`}>
                  <NFTArt seed={s} kind={slide.art} />
                </Link>
              ))}
            </div>
          </div>

          {featured.length > 1 && (
            <>
              <button className="fh-arrow l" aria-label="Previous" onClick={() => go(-1)}><Chevron /></button>
              <button className="fh-arrow r" aria-label="Next" onClick={() => go(1)}><Chevron /></button>
              <div className="fh-dots">
                {featured.map((c, i) => (
                  <button key={c.id} aria-label={`Show ${c.name}`} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)}>
                    {i === idx && <i style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }} key={idx} />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="fh-banner fh-empty"><p className="muted">No featured collections on {chain} yet.</p></div>
      )}

      <div className="fh-rail-wrap">
        <button className="fh-arrow l" aria-label="Scroll left" onClick={() => scrollRail(-1)}><Chevron /></button>
        <div className="fh-rail" ref={rail}>
          {list.map((c) => (
            <Link key={c.id} to={`/collection/${c.id}`} className="fh-card">
              <NFTArt seed={c.seed} label={c.name} />
              <div className="fh-card-info">
                <strong>{c.name} {c.verified && <Verified width="13" height="13" />}</strong>
                <span className="mono">{fmt(c.floorNow, 3)} ETH</span>
                <span className={`mono small ${c.change >= 0 ? 'up' : 'down'}`}>{c.change >= 0 ? '+' : ''}{c.change}% · {compact(c.windowVolume)} vol</span>
              </div>
            </Link>
          ))}
        </div>
        <button className="fh-arrow r" aria-label="Scroll right" onClick={() => scrollRail(1)}><Chevron /></button>
      </div>

    </section>
  )
}
