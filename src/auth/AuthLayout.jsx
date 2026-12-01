import { Link } from 'react-router-dom'
import NFTArt from '../shared/NFTArt'
import { Logo } from '../shared/ui'
import { Arrow } from '../shared/Icons'
import './auth.css'

const ART = [7000 + 1 * 131, 7000 + 2 * 131, 7000 + 3 * 131, 7000 + 13 * 131, 7000 + 14 * 131, 7000 + 15 * 131]

/** Only allow redirects back into this site (never to another origin). */
export function safeNext(raw) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/auth') || raw.startsWith('/signup')) return '/dashboard'
  return raw
}

export default function AuthLayout({ title, children }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <div className="auth-side-top"><Logo /></div>
        <div className="auth-art" aria-hidden="true">
          {ART.map((s) => <NFTArt key={s} seed={s} kind="pfp" />)}
        </div>
        <div>
          <h1 className="auth-title">{title}</h1>
          <p className="auth-copy">Collect, bid, mint and create from one dashboard. 0% marketplace fees, royalties paid on every resale.</p>
        </div>
      </aside>
      <main className="auth-main">
        <div className="auth-top">
          <Link to="/" className="link-arrow"><Arrow style={{ transform: 'rotate(180deg)' }} /> Back to home</Link>
        </div>
        <div className="auth-card">{children}</div>
      </main>
    </div>
  )
}
