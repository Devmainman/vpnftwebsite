import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { nfts, creators, getRanking, CATEGORIES, DROP, collectionById, creatorById } from '../data'
import { fmt, compact } from '../lib/util'
import useReveal from '../lib/useReveal'
import NFTArt from '../components/NFTArt'
import NFTCard from '../components/NFTCard'
import Countdown from '../components/Countdown'
import FeaturedHero from '../components/FeaturedHero'
import LiveFeed from '../components/LiveFeed'
import { Arrow, ArrowUR, Verified, Eth, Bolt, Wallet, Search, Plus } from '../components/Icons'

function Hero() {
  const feat = useMemo(() => nfts.find((n) => n.art === 'pfp' && n.status === 'auction') || nfts[0], [])
  const coll = collectionById[feat.collectionId]
  const creator = creatorById[feat.creatorId]
  const side = useMemo(() => nfts.filter((n) => n.id !== feat.id && n.art !== 'abstract').slice(0, 3), [feat])

  return (
    <section className="ed-hero container">
      <div className="ed-hero-meta">
        <span className="mono-label">Vol. 04 — Winter season</span>
        <span className="mono-label hide-sm">Digital art · PFPs · Generative</span>
        <span className="mono-label">0% marketplace fees</span>
      </div>

      <div className="ed-hero-grid">
        <div className="ed-hero-copy">
          <h1 className="ed-h1">Digital art,<br /><em>owned.</em></h1>
          <p className="ed-lead">An independent marketplace for collectors who care about the work. Buy, bid and mint one-of-a-kind pieces from 12,900 artists — with every royalty paid, forever.</p>
          <div className="ed-ctas">
            <Link to="/explore" className="btn btn-primary btn-lg">Explore the index <Arrow /></Link>
            <Link to="/create" className="btn btn-ghost btn-lg">Start creating</Link>
          </div>
        </div>

        <figure className="ed-feature">
          <span className="ed-feature-no mono">No. {feat.id.padStart(3, '0')}</span>
          <Link to={`/item/${feat.id}`} className="ed-feature-art" aria-label={feat.name}><NFTArt seed={feat.seed} label={feat.name} /></Link>
          <figcaption>
            <div>
              <strong>{feat.name}</strong>
              <span className="muted">{creator.name}, 2026 — {coll.name}</span>
            </div>
            <div className="ed-feature-bid">
              <span className="mono-label">Current bid</span>
              <strong className="mono">{fmt(feat.price, 3)} ETH</strong>
              <span className="mono small muted"><Countdown to={feat.endsAt} /></span>
            </div>
          </figcaption>
          <div className="ed-side" aria-hidden="true">
            {side.map((n) => <Link key={n.id} to={`/item/${n.id}`} tabIndex={-1}><NFTArt seed={n.seed} /></Link>)}
          </div>
        </figure>
      </div>

      <dl className="ed-stats">
        <div><dt>Works listed</dt><dd>48,200</dd></div>
        <div><dt>Artists</dt><dd>12,900</dd></div>
        <div><dt>Volume traded</dt><dd>311K <small>ETH</small></dd></div>
        <div><dt>Marketplace fee</dt><dd>0%</dd></div>
      </dl>
    </section>
  )
}

function Ticker() {
  const items = useMemo(() => nfts.slice(0, 14).map((n, i) => `${n.name} ${i % 3 === 0 ? 'sold' : i % 3 === 1 ? 'bid' : 'listed'} ${fmt(n.price, 2)} ETH`), [])
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}</div>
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
          <span className="chip chip-accent"><i className="live-dot on-accent" /> Public mint live</span>
        </div>
        <div className="drop-info">
          <span className="eyebrow">Featured drop</span>
          <h3>{DROP.name}</h3>
          <p className="muted">10,000 hand-drawn characters with 200+ traits. Each one is rendered on-chain from its own seed — no two alike.</p>
          <div>
            <div className="progress"><i style={{ width: `${pct}%` }} /></div>
            <div className="progress-meta"><span className="mono">{fmt(DROP.minted, 0)} / {fmt(DROP.supply, 0)} minted</span><span className="mono accent">{pct.toFixed(1)}%</span></div>
          </div>
          <div className="stat-row">
            <div className="stat"><span className="label">Price</span><strong className="mono">{DROP.price} ETH</strong></div>
            <div className="stat"><span className="label">Per wallet</span><strong className="mono">{DROP.maxPerWallet}</strong></div>
            <div className="stat"><span className="label">Royalty</span><strong className="mono">5%</strong></div>
          </div>
          <div><span className="label" style={{ marginBottom: 8 }}>Public sale ends in</span><Countdown to={DROP.endsAt} variant="blocks" /></div>
          <Link to="/mint" className="btn btn-primary btn-lg">Go to mint <ArrowUR /></Link>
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
      <Hero />
      <Ticker />
      <Rankings />
      <FeaturedHero />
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
