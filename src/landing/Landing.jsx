import { Link } from 'react-router-dom'
import { useAuth } from '../shared/auth'
import NFTArt from '../shared/NFTArt'
import useReveal from '../shared/useReveal'
import { Logo } from '../shared/ui'
import { Arrow, Wallet, Search, Bolt, Plus, Chevron } from '../shared/Icons'
import './landing.css'

// Showcase pieces from the starter catalogue (same seeds the API serves)
const FEATURE = { seed: 7000 + 13 * 131, kind: 'pfp', title: 'Neon #2312', by: 'Kofi Ansah' }
const STRIP = [
  [7000 + 1 * 131, 'pfp'], [7000 + 4 * 131, '3d'], [7000 + 0 * 131, 'abstract'], [7000 + 2 * 131, 'pfp'],
  [7000 + 9 * 131, '3d'], [7000 + 6 * 131, 'abstract'], [7000 + 11 * 131, 'pfp'], [7000 + 10 * 131, '3d'],
]
const SIDE = [[7000 + 3 * 131, 'pfp'], [7000 + 16 * 131, '3d'], [7000 + 14 * 131, 'pfp']]

const FEATURES = [
  ['Collect', 'Buy one-of-a-kind pieces instantly from 12,900 artists — every royalty paid automatically.'],
  ['Bid live', 'Join timed auctions with transparent bid history and fair, anti-snipe endings.'],
  ['Mint drops', 'Get into curated launches the moment they open, with clear supply and pricing.'],
  ['Create & earn', 'List your own work in minutes and earn on every resale, forever.'],
]

const STEPS = [
  [Wallet, 'Connect', 'Create your account or log in — it takes less than a minute.'],
  [Search, 'Discover', 'Browse curated collections, live rankings and drops from your dashboard.'],
  [Bolt, 'Collect', 'Buy instantly or bid on auctions with 0% marketplace fees.'],
  [Plus, 'Create', 'Upload your art, set a price and royalty, and list it.'],
]

const FAQ = [
  ['What is VPNFT?', 'An independent marketplace for digital art, PFPs and generative work. You can collect, bid, mint and sell — all from one dashboard.'],
  ['What does it cost?', 'There is no marketplace fee. Creators set their own royalty (0–10%), which is included in the price you see.'],
  ['Do I need a crypto wallet to start?', 'No. Create an account with your email to explore and collect; you can link a wallet address any time in Settings.'],
  ['Can I sell my own work?', 'Yes. From your dashboard choose Create, upload an image (or generate one), set a price and publish.'],
]

export default function Landing() {
  const { user } = useAuth()
  useReveal()
  const primary = user
    ? <Link to="/dashboard" className="btn btn-primary"><span className="hide-sm">Open </span>dashboard <Arrow /></Link>
    : <Link to="/auth" className="btn btn-primary"><Wallet /> Connect wallet</Link>

  return (
    <div className="landing">
      <header className="ln-nav">
        <div className="container ln-nav-inner">
          <Logo />
          <nav className="ln-links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="ln-actions">
            {!user && <Link to="/auth" className="ln-login">Log in</Link>}
            {primary}
          </div>
        </div>
      </header>

      <main>
        <section className="ed-hero container">
          <div className="ed-hero-meta">
            <span className="mono-label">Vol. 04 — Winter season</span>
            <span className="mono-label hide-sm">Digital art · PFPs · Generative</span>
            <span className="mono-label">0% marketplace fees</span>
          </div>
          <div className="ed-hero-grid">
            <div className="ed-hero-copy">
              <h1 className="ed-h1">Digital art,<br /><em>owned.</em></h1>
              <p className="ed-lead">An independent marketplace for collectors who care about the work. Buy, bid and mint one-of-a-kind pieces — with every royalty paid, forever.</p>
              <div className="ed-ctas">
                {user
                  ? <Link to="/dashboard" className="btn btn-primary btn-lg">Open dashboard <Arrow /></Link>
                  : <>
                      <Link to="/auth" className="btn btn-primary btn-lg"><Wallet /> Connect wallet</Link>
                      <Link to="/signup" className="btn btn-ghost btn-lg">Create account</Link>
                    </>}
              </div>
            </div>
            <figure className="ed-feature">
              <span className="ed-feature-no mono">No. 014</span>
              <div className="ed-feature-art"><NFTArt seed={FEATURE.seed} kind={FEATURE.kind} label={FEATURE.title} /></div>
              <figcaption>
                <div><strong>{FEATURE.title}</strong><span className="muted">{FEATURE.by}, 2026 — Neon Monks</span></div>
                <div className="ed-feature-bid"><span className="mono-label">Live auction</span><strong className="mono">2.104 ETH</strong></div>
              </figcaption>
              <div className="ed-side" aria-hidden="true">
                {SIDE.map(([s, k]) => <div key={s} className="ed-side-tile"><NFTArt seed={s} kind={k} /></div>)}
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

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((k) => ['Collect', 'Bid live', 'Mint drops', '0% fees', 'Forever royalties', 'Verified artists'].map((t) => <span key={`${k}${t}`}>{t}</span>))}
          </div>
        </div>

        <section id="features" className="section container reveal">
          <div className="section-head"><div><span className="eyebrow">Why VPNFT</span><h2>Built for collectors</h2></div></div>
          <div className="ln-features">
            {FEATURES.map(([t, d], i) => (
              <div key={t} className="ln-feature">
                <span className="ln-feature-n mono">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section container reveal" aria-label="Featured artworks">
          <div className="section-head"><div><span className="eyebrow">On the floor</span><h2>A taste of the index</h2></div></div>
          <div className="ln-strip">
            {STRIP.map(([s, k]) => <div key={s} className="ln-strip-tile"><NFTArt seed={s} kind={k} /></div>)}
          </div>
          <p className="ln-strip-note muted">Connect to browse the full marketplace, live auctions and rankings.</p>
        </section>

        <section id="how" className="section container reveal">
          <div className="section-head"><div><span className="eyebrow">How it works</span><h2>Four steps to your first piece</h2></div></div>
          <div className="steps">
            {STEPS.map(([Icon, t, d], i) => (
              <div key={t} className="step">
                <div className="step-top"><span className="step-n">0{i + 1}</span><span className="step-ico"><Icon width="18" height="18" /></span></div>
                <div><h4>{t}</h4><p>{d}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="section container reveal">
          <div className="section-head"><div><span className="eyebrow">FAQ</span><h2>Questions, answered</h2></div></div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q} <Chevron /></summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section className="container reveal">
          <div className="cta">
            <div>
              <h2>Your art.<br />Your floor.<br />Your rules.</h2>
              <p>Join in under a minute — collect, bid and create from one dashboard.</p>
              {user
                ? <Link to="/dashboard" className="btn btn-dark btn-lg">Open dashboard <Arrow /></Link>
                : <Link to="/signup" className="btn btn-dark btn-lg">Create free account <Arrow /></Link>}
            </div>
            <div className="cta-art" aria-hidden="true">
              {STRIP.slice(0, 6).map(([s, k]) => <NFTArt key={s} seed={s} kind={k} />)}
            </div>
          </div>
        </section>
      </main>

      <footer className="ln-footer">
        <div className="container">
          <div className="ln-footer-top">
            <Logo />
            <nav>
              <a href="#features">Features</a>
              <a href="#how">How it works</a>
              <a href="#faq">FAQ</a>
              <Link to="/auth">Log in</Link>
              <Link to="/signup">Sign up</Link>
            </nav>
          </div>
          <div className="footer-giant" aria-hidden="true">VPNFT</div>
          <div className="footer-bottom"><span>© 2026 VPNFT. All rights reserved.</span><span>Terms · Privacy</span></div>
        </div>
      </footer>
    </div>
  )
}
