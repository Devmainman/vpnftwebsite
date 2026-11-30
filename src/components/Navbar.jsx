import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context'
import { BRAND, collections, nfts } from '../data'
import { shortAddr, fmt } from '../lib/util'
import NFTArt from './NFTArt'
import { Search, Menu, Close, Wallet, Verified } from './Icons'

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${BRAND} home`}>
      <span className="logo-mark">VP</span>
      <span className="logo-word">{BRAND}</span>
    </Link>
  )
}

function GlobalSearch({ onDone }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const inputRef = useRef(null)
  const nav = useNavigate()

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return { c: [], n: [] }
    return {
      c: collections.filter((c) => c.name.toLowerCase().includes(s)).slice(0, 3),
      n: nfts.filter((n) => n.name.toLowerCase().includes(s)).slice(0, 4),
    }
  }, [q])

  const go = (path) => { setOpen(false); setQ(''); inputRef.current?.blur(); nav(path); onDone?.() }

  return (
    <form className="search" onSubmit={(e) => { e.preventDefault(); go(`/explore?q=${encodeURIComponent(q)}`) }}>
      <Search />
      <input ref={inputRef} value={q} placeholder="Search art, collections, creators"
        onChange={(e) => { setQ(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} />
      <kbd>Ctrl K</kbd>
      {open && (results.c.length > 0 || results.n.length > 0) && (
        <div className="search-pop">
          {results.c.length > 0 && <div className="search-label">Collections</div>}
          {results.c.map((c) => (
            <button type="button" key={c.id} className="search-row" onMouseDown={() => go(`/collection/${c.id}`)}>
              <NFTArt seed={c.seed} className="thumb" />
              <span>{c.name} {c.verified && <Verified />}</span>
              <span className="mono muted">{fmt(c.floor, 3)} ETH</span>
            </button>
          ))}
          {results.n.length > 0 && <div className="search-label">Items</div>}
          {results.n.map((n) => (
            <button type="button" key={n.id} className="search-row" onMouseDown={() => go(`/item/${n.id}`)}>
              <NFTArt seed={n.seed} className="thumb" />
              <span>{n.name}</span>
              <span className="mono muted">{fmt(n.price, 3)} ETH</span>
            </button>
          ))}
        </div>
      )}
    </form>
  )
}

export default function Navbar() {
  const { wallet, setWalletOpen, disconnect } = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => { setDrawer(false); setMenu(false) }, [pathname])

  const links = [['/explore', 'Explore'], ['/rankings', 'Rankings'], ['/mint', 'Drops'], ['/create', 'Create']]

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />
        <nav className="nav-links">
          {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          <span className="nav-live"><i />Mint live</span>
        </nav>
        <GlobalSearch />
        <div className="nav-actions">
          {wallet ? (
            <div className="acct">
              <button className="acct-btn" onClick={() => setMenu((m) => !m)}>
                <span className="acct-dot" />
                <span className="mono">{fmt(wallet.balance, 3)} ETH</span>
                <span className="acct-addr mono">{shortAddr(wallet.address)}</span>
              </button>
              {menu && (
                <div className="acct-pop">
                  <div className="acct-pop-head">
                    <span className="muted small">Connected with {wallet.provider}</span>
                    <span className="mono">{shortAddr(wallet.address)}</span>
                    <strong className="mono">{fmt(wallet.balance, 4)} ETH</strong>
                  </div>
                  <Link to="/profile" className="acct-link">My profile</Link>
                  <Link to="/create" className="acct-link">Create an NFT</Link>
                  <Link to="/rankings" className="acct-link">Rankings</Link>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setMenu(false); disconnect() }}>Disconnect</button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-primary" onClick={() => setWalletOpen(true)}><Wallet /> <span className="hide-sm">Connect</span></button>
          )}
          <button className="icon-btn nav-burger" aria-label="Menu" onClick={() => setDrawer(true)}><Menu /></button>
        </div>
      </div>

      <div className={`drawer ${drawer ? 'open' : ''}`} onClick={() => setDrawer(false)}>
        <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
          <div className="drawer-head"><Logo /><button className="icon-btn" aria-label="Close" onClick={() => setDrawer(false)}><Close /></button></div>
          <GlobalSearch onDone={() => setDrawer(false)} />
          {links.map(([to, label]) => <NavLink key={to} to={to} className="drawer-link">{label}</NavLink>)}
        </div>
      </div>
    </header>
  )
}
