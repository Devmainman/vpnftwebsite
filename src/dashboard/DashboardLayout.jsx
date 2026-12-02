import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../shared/auth'
import { useToast } from '../shared/toast'
import { fmt } from '../shared/util'
import NFTArt from '../shared/NFTArt'
import { Logo } from '../shared/ui'
import { Grid, Search, Filter, Bolt, Plus, Minus, Clock, Heart, Share, Menu, Close, Wallet, Check } from '../shared/Icons'
import { DashProvider } from './DashContext'
import './dashboard.css'

const GROUPS = [
  ['', [['/dashboard', 'Overview', Grid, true]]],
  ['Market', [
    ['/dashboard/explore', 'Explore', Search],
    ['/dashboard/rankings', 'Rankings', Filter],
    ['/dashboard/drops', 'Drops', Bolt],
  ]],
  ['Funds', [
    ['/dashboard/deposit', 'Deposit', Plus],
    ['/dashboard/withdraw', 'Withdraw', Minus],
    ['/dashboard/wallet', 'Transactions', Clock],
  ]],
  ['Account', [
    ['/dashboard/collection', 'My collection', Wallet],
    ['/dashboard/create', 'Create', Bolt],
    ['/dashboard/activity', 'Activity', Filter],
    ['/dashboard/watchlist', 'Watchlist', Heart],
    ['/dashboard/settings', 'Settings', Share],
  ]],
]

const TITLES = [
  [/^\/dashboard\/?$/, 'Overview'],
  [/^\/dashboard\/explore/, 'Explore'],
  [/^\/dashboard\/rankings/, 'Rankings'],
  [/^\/dashboard\/drops/, 'Drops'],
  [/^\/dashboard\/collection$/, 'My collection'],
  [/^\/dashboard\/collections\//, 'Collection'],
  [/^\/dashboard\/creators\//, 'Creator'],
  [/^\/dashboard\/item\//, 'Item'],
  [/^\/dashboard\/create/, 'Create'],
  [/^\/dashboard\/activity/, 'Activity'],
  [/^\/dashboard\/watchlist/, 'Watchlist'],
  [/^\/dashboard\/settings/, 'Settings'],
  [/^\/dashboard\/wallet/, 'Transactions'],
  [/^\/dashboard\/deposit/, 'Deposit'],
  [/^\/dashboard\/withdraw/, 'Withdraw'],
  [/^\/dashboard\/admin/, 'Admin'],
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  const title = TITLES.find(([rx]) => rx.test(pathname))?.[1] || 'Dashboard'
  const signOut = () => { logout(); nav('/'); toast('Logged out', 'See you soon.', 'info') }

  return (
    <DashProvider>
      <div className={`dash ${open ? 'nav-open' : ''}`}>
        <aside className="dash-side">
          <div className="dash-side-top">
            <Logo to="/dashboard" />
            <button className="icon-btn dash-close" aria-label="Close menu" onClick={() => setOpen(false)}><Close /></button>
          </div>

          <div className="dash-user">
            <NFTArt seed={user.avatarSeed} kind="pfp" className="dash-av" />
            <div>
              <strong>{user.displayName || user.username}</strong>
              <span className="mono tiny muted">@{user.username}</span>
            </div>
          </div>

          <nav className="dash-nav">
            {[...GROUPS, ...(user.role === 'admin' ? [['Admin', [['/dashboard/admin', 'Review & payouts', Check]]]] : [])].map(([label, items]) => (
              <div key={label || 'main'} className="dash-nav-group">
                {label && <span className="dash-nav-label">{label}</span>}
                {items.map(([to, text, Icon, end]) => (
                  <NavLink key={to} to={to} end={end}><Icon width="16" height="16" /> {text}</NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="dash-side-foot">
            <button className="btn btn-ghost btn-sm btn-block" onClick={signOut}>Log out</button>
          </div>
        </aside>

        <div className="dash-main">
          <header className="dash-top">
            <button className="icon-btn dash-burger" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
            <h1 className="dash-title">{title}</h1>
            <Link to="/dashboard/deposit" className="dash-wallet" title="Deposit funds">
              <span className="acct-dot" />
              <span className="mono">{fmt(user.balance, 4)} ETH</span>
              <span className="dash-wallet-add hide-sm">Deposit</span>
            </Link>
          </header>
          <div key={pathname} className="dash-body page"><Outlet /></div>
        </div>
        <div className="dash-scrim" onClick={() => setOpen(false)} />
      </div>
    </DashProvider>
  )
}
