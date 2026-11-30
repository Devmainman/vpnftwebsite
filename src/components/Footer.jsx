import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { BRAND } from '../data'
import { Logo } from './Navbar'
import { Arrow } from './Icons'

export default function Footer() {
  const { toast } = useApp()
  const [email, setEmail] = useState('')
  const cols = [
    ['Marketplace', [['Explore', '/explore'], ['Drops', '/mint'], ['Rankings', '/rankings'], ['Generative', '/explore?cat=Generative']]],
    ['Creators', [['Create an NFT', '/create'], ['Top creator', '/creator/1'], ['Live drops', '/mint'], ['My profile', '/profile']]],
    ['Company', [['About', '/'], ['Careers', '/'], ['Help center', '/'], ['Terms', '/']]],
  ]
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <p className="muted">A curated marketplace for digital art that doesn’t sit still. 0% creator fees, forever royalties.</p>
            <form className="newsletter" onSubmit={(e) => {
              e.preventDefault()
              if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Enter a valid email', '', 'err')
              toast('You’re on the list', 'Drop alerts are coming your way.')
              setEmail('')
            }}>
              <input type="email" placeholder="you@domain.xyz" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
              <button className="btn btn-primary btn-sm" aria-label="Subscribe"><Arrow /></button>
            </form>
          </div>
          {cols.map(([title, items]) => (
            <div key={title} className="footer-col">
              <h4>{title}</h4>
              {items.map(([l, to]) => <Link key={l} to={to}>{l}</Link>)}
            </div>
          ))}
        </div>
        <div className="footer-giant" aria-hidden="true">{BRAND}</div>
        <div className="footer-bottom">
          <span>© 2026 {BRAND}. All art is generative demo content.</span>
          <div className="socials">{['X', 'Discord', 'Instagram', 'Mirror'].map((s) => <a key={s} href="#" onClick={(e) => e.preventDefault()}>{s}</a>)}</div>
        </div>
      </div>
    </footer>
  )
}
