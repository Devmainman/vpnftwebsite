import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { nfts, creators, getRanking, CATEGORIES, DROP, collectionById } from '../data'
import { fmt, compact } from '../lib/util'
import useReveal from '../lib/useReveal'
import NFTArt from '../components/NFTArt'
import NFTCard from '../components/NFTCard'
import Countdown from '../components/Countdown'
import FeaturedHero from '../components/FeaturedHero'
import LiveFeed from '../components/LiveFeed'
import { Arrow, ArrowUR, Verified, Eth, Bolt, Wallet, Search, Plus } from '../components/Icons'

function Hero() {
  const stage = useRef(null)
  const [a, b, c] = [nfts[3], nfts[10], nfts[17]]
  const onMove = (e) => {
    const r = stage.current.getBoundingClientRect()
    stage.current.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    stage.current.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const reset = () => { stage.current.style.setProperty('--mx', 0); stage.current.style.setProperty('--my', 0) }

  const HCard = ({ nft, cls }) => (
    <Link to={`/item/${nft.id}`} className={`hcard ${cls}`}>
      <NFTArt seed={nft.seed} label={nft.name} />
      <div className="hcard-meta">
        <div><span className="label">{collectionById[nft.collectionId].name}</span><strong>{nft.name}</strong></div>
        <span className="mono lemon">{fmt(nft.price, 2)} ETH</span>
      </div>
    </Link>
  )

  return (
    <section className="hero">
      <div className="hero-grid-bg" />
      <div className="hero-glow" />
      <div className="container hero-inner">
        <div>
          <span className="eyebrow">Season 04 · 0% creator fees</span>
          <h1 className="display">Collect<br />the <span className="hl">unreal.</span></h1>
          <p className="hero-sub">A curated home for generative art, PFPs and one-of-ones — bid live, mint drops the moment they land, and keep royalties flowing to the people who make the work.</p>
          <div className="hero-ctas">
            <Link to="/explore" className="btn btn-lemon btn-lg">Start exploring <Arrow /></Link>
            <Link to="/mint" className="btn btn-ghost btn-lg"><Bolt /> Mint Zest Genesis</Link>
          </div>
          <div className="hero-stats">
            <div><strong>48.2K<em>+</em></strong><span className="muted small">Artworks</span></div>
            <div><strong>12.9K<em>+</em></strong><span className="muted small">Artists</span></div>
            <div><strong>311K<em>Ξ</em></strong><span className="muted small">Volume traded</span></div>
          </div>
        </div>

        <div className="hero-stage" ref={stage} onMouseMove={onMove} onMouseLeave={reset}>
          <div className="stack">
            <HCard nft={a} cls="c1" />
            <HCard nft={b} cls="c2" />
            <HCard nft={c} cls="c3" />
          </div>
          <svg className="spin-badge" viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs>
            <circle cx="60" cy="60" r="58" fill="#0A0A0A" stroke="#2f2f2f" />
            <text><textPath href="#circ">mint live · mint live · mint live ·</textPath></text>
            <path d="M60 44v32M44 60h32" stroke="#E4FF1A" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <div className="float-chip f1">
            <Bolt />
            <div>Live bid · {fmt(c.price * 1.2, 2)} ETH<small>ends in <Countdown to={c.endsAt} /></small></div>
          </div>
          <div className="float-chip f2">
            <div className="avatar-stack">{creators.slice(0, 4).map((cr) => <NFTArt key={cr.id} seed={cr.seed} />)}</div>
            <div>2.4K collectors<small className="muted">online right now</small></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const items = ['Mint live', '0% creator fees', 'Forever royalties', 'Live auctions', 'Verified drops', 'Gas-light listings']
  const row = [...items, ...items]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{[...row, ...row].map((t, i) => <span key={i}>{t}</span>)}</div>
    </div>
  )
}

function Rankings() {
  const [tab, setTab] = useState('trending')
  const [win, setWin] = useState('24h')
  const rows = useMemo(() => {
    const list = getRanking(win)
    return tab === 'top' ? [...list].sort((x, y) => y.floorNow * y.items - x.floorNow * x.items) : list
  }, [tab, win])
  const cols = [rows.slice(0, 5), rows.slice(5, 10)]

  return (
    <section className="section container reveal">
      <div className="section-head">
        <div><span className="eyebrow">Market pulse</span><h2>Collections on fire</h2></div>
        <div className="actions">
          <div className="pill-tabs">
            {[['trending', 'Trending'], ['top', 'Top']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <div className="pill-tabs">
            {['1h', '6h', '24h', '7d'].map((w) => <button key={w} className={win === w ? 'on' : ''} onClick={() => setWin(w)}>{w}</button>)}
          </div>
        </div>
      </div>
      <div className="rank-grid">
        {cols.map((col, ci) => (
          <div key={ci}>
            <div className="rank-head"><span>#</span><span>Collection</span><span>Floor</span><span>Change</span><span>Volume</span></div>
            {col.map((c, i) => (
              <Link key={c.id} to={`/collection/${c.id}`} className="rank-row">
                <span className="rank-n">{ci * 5 + i + 1}</span>
                <span className="rank-name"><NFTArt seed={c.seed} /><span>{c.name} {c.verified && <Verified />}</span></span>
                <span className="mono">{fmt(c.floorNow, 3)} ETH</span>
                <span className={`mono ${c.change >= 0 ? 'up' : 'down'}`}>{c.change >= 0 ? '+' : ''}{c.change}%</span>
                <span className="mono">{compact(c.windowVolume)} ETH</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

function LiveAuctions() {
  const live = useMemo(() => nfts.filter((n) => n.status === 'auction').sort((a, b) => a.endsAt - b.endsAt).slice(0, 8), [])
  return (
    <section className="section container reveal">
      <div className="section-head">
        <div><span className="eyebrow"><i className="live-dot" /> Live now</span><h2>Auctions ending soon</h2></div>
        <Link to="/explore?status=auction" className="link-arrow">View all auctions <Arrow /></Link>
      </div>
      <div className="rail">{live.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
    </section>
  )
}

function FeaturedDrop() {
  const pct = (DROP.minted / DROP.supply) * 100
  return (
    <section className="section container reveal">
      <div className="drop">
        <div className="drop-art">
          <NFTArt seed={DROP.previewSeeds[0]} label={DROP.name} />
          <span className="chip chip-lemon"><i className="live-dot" style={{ background: '#0A0A0A' }} /> Public mint live</span>
        </div>
        <div className="drop-info">
          <span className="eyebrow">Featured drop</span>
          <h3>{DROP.name}</h3>
          <p className="muted">10,000 hand-drawn characters with 200+ traits. Each one is rendered on-chain from its own seed — no two alike.</p>
          <div>
            <div className="progress"><i style={{ width: `${pct}%` }} /></div>
            <div className="progress-meta"><span className="mono">{fmt(DROP.minted, 0)} / {fmt(DROP.supply, 0)} minted</span><span className="mono lemon">{pct.toFixed(1)}%</span></div>
          </div>
          <div className="stat-row">
            <div className="stat"><span className="label">Price</span><strong className="mono">{DROP.price} ETH</strong></div>
            <div className="stat"><span className="label">Per wallet</span><strong className="mono">{DROP.maxPerWallet}</strong></div>
            <div className="stat"><span className="label">Royalty</span><strong className="mono">5%</strong></div>
          </div>
          <div><span className="label" style={{ marginBottom: 8 }}>Public sale ends in</span><Countdown to={DROP.endsAt} variant="blocks" /></div>
          <Link to="/mint" className="btn btn-lemon btn-lg">Go to mint <ArrowUR /></Link>
        </div>
      </div>
    </section>
  )
}

function TopCreators() {
  const { toast, following, toggleFollow } = useApp()
  const list = useMemo(() => [...creators].sort((a, b) => b.volume - a.volume).slice(0, 10), [])
  const toggle = (c) => {
    toggleFollow(c.id)
    if (!following.has(c.id)) toast(`Following ${c.name}`, 'You’ll see their new drops first.')
  }
  return (
    <section className="section container reveal">
      <div className="section-head">
        <div><span className="eyebrow">Leaderboard</span><h2>Top creators</h2><p className="section-sub">The artists moving the most volume this month.</p></div>
        <Link to="/rankings" className="link-arrow">See rankings <Arrow /></Link>
      </div>
      <div className="ccards">
        {list.map((c, i) => (
          <div key={c.id} className="ccard">
            <Link to={`/creator/${c.id}`} className="ccard-banner" aria-hidden="true" tabIndex={-1}><NFTArt seed={c.seed + 5} kind="3d" /></Link>
            <span className="ccard-rank mono">#{i + 1}</span>
            <Link to={`/creator/${c.id}`} className="ccard-av"><NFTArt seed={c.seed} label={c.name} /></Link>
            <Link to={`/creator/${c.id}`} className="ccard-name">{c.name} {c.verified && <Verified />}</Link>
            <span className="muted small">{c.handle}</span>
            <div className="ccard-stats">
              <span><span className="label">Sold</span><strong className="mono">{fmt(c.volume, 1)} ETH</strong></span>
              <span><span className="label">Followers</span><strong className="mono">{compact(c.followers + (following.has(c.id) ? 1 : 0))}</strong></span>
            </div>
            <button className={`follow ${following.has(c.id) ? 'on' : ''}`} onClick={() => toggle(c)}>{following.has(c.id) ? 'Following' : 'Follow'}</button>
          </div>
        ))}
      </div>
    </section>
  )
}

function FreshDrops() {
  const [cat, setCat] = useState('All')
  const list = useMemo(() => nfts.filter((n) => cat === 'All' || n.category === cat).slice(0, 8), [cat])
  useReveal([cat])
  return (
    <section className="section container reveal">
      <div className="section-head">
        <div><span className="eyebrow">Explore</span><h2>Fresh on the floor</h2></div>
        <Link to="/explore" className="link-arrow">Browse everything <Arrow /></Link>
      </div>
      <div className="cats" style={{ marginBottom: 24 }}>
        {['All', ...CATEGORIES].map((c) => <button key={c} className={`cat ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="grid">{list.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    [Wallet, 'Connect', 'Link any major wallet in one tap. No sign-up forms, no email walls.', 'Connect wallet', null],
    [Search, 'Discover', 'Curated drops, live rankings and filters that actually help you find signal.', 'Explore', '/explore'],
    [Bolt, 'Collect', 'Buy instantly or bid in live auctions with 0% marketplace fees.', 'Live auctions', '/explore?status=auction'],
    [Plus, 'Create', 'Mint your own piece and earn royalties on every resale, forever.', 'Start creating', '/create'],
  ]
  const { wallet, setWalletOpen } = useApp()
  return (
    <section className="section container reveal">
      <div className="section-head">
        <div><span className="eyebrow">How it works</span><h2>Your first piece in four steps</h2><p className="section-sub">No experience needed — most collectors are set up in under two minutes.</p></div>
      </div>
      <div className="steps">
        {steps.map(([Icon, t, d, cta, to], i) => (
          <div key={t} className="step">
            <div className="step-top">
              <span className="step-ico"><Icon width="22" height="22" /></span>
              <span className="step-n mono">0{i + 1}</span>
            </div>
            <div><h4>{t}</h4><p>{d}</p></div>
            {to
              ? <Link to={to} className="step-link">{cta} <Arrow width="15" height="15" /></Link>
              : <button className="step-link" onClick={() => setWalletOpen(true)} disabled={!!wallet}>{wallet ? 'Connected ✓' : cta} {!wallet && <Arrow width="15" height="15" />}</button>}
          </div>
        ))}
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="container reveal">
      <div className="cta">
        <div>
          <h2>Your art.<br />Your floor.<br />Your rules.</h2>
          <p>Launch a collection in minutes with mint pages, allowlists and on-chain royalties baked in.</p>
          <Link to="/mint" className="btn btn-dark btn-lg">Start creating <Arrow /></Link>
        </div>
        <div className="cta-art" aria-hidden="true">
          {nfts.slice(20, 26).map((n) => <NFTArt key={n.id} seed={n.seed} />)}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  useReveal()
  return (
    <>
      <FeaturedHero />
      <Marquee />
      {/* Previous 3D card-stack hero — swap back in by rendering <Hero /> here */}
      <Rankings />
      <LiveFeed />
      <LiveAuctions />
      <FeaturedDrop />
      <FreshDrops />
      <TopCreators />
      <HowItWorks />
      <CTA />
    </>
  )
}
