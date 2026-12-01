import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../shared/api'
import { useAuth } from '../../shared/auth'
import { useToast } from '../../shared/toast'
import NFTArt from '../../shared/NFTArt'

const NOTIFY = [
  ['sales', 'Item sold', 'When something you listed sells.'],
  ['bids', 'Bids & offers', 'When someone bids on your items or outbids you.'],
  ['drops', 'Drops from creators you follow', 'A heads-up before new mints go live.'],
  ['newsletter', 'Weekly newsletter', 'Curated picks and market notes, every Friday.'],
]

const pickForm = (u) => ({ displayName: u.displayName, bio: u.bio, walletAddress: u.walletAddress, notify: { ...u.notify } })

export default function Settings() {
  const { user, setUser, logout } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [form, setForm] = useState(() => pickForm(user))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const dirty = JSON.stringify(form) !== JSON.stringify(pickForm(user))

  const save = async (e) => {
    e.preventDefault()
    const errs = {}
    if (form.walletAddress && !/^0x[a-fA-F0-9]{40}$/.test(form.walletAddress.trim())) errs.walletAddress = 'Must be 0x followed by 40 hex characters'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const r = await api('/users/me', { method: 'PATCH', body: { ...form, walletAddress: form.walletAddress.trim() } })
      setUser(r.user)
      setForm(pickForm(r.user))
      toast('Settings saved')
    } catch (err) {
      toast('Couldn’t save', err.message, 'err')
    } finally { setBusy(false) }
  }

  return (
    <form className="dash-stack settings" onSubmit={save} noValidate>
      <section className="panel">
        <div className="panel-head"><h3>Profile</h3></div>
        <div className="settings-id">
          <NFTArt seed={user.avatarSeed} kind="pfp" className="dash-av lg" />
          <div><strong>@{user.username}</strong><div className="tiny muted">{user.email}</div></div>
        </div>
        <label className="field">
          <span className="label">Display name</span>
          <input className="input" value={form.displayName} maxLength={32} placeholder={user.username} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
        </label>
        <label className="field">
          <span className="label">Bio</span>
          <textarea className="input" rows={3} value={form.bio} maxLength={240} placeholder="A line or two about you and what you collect." onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </label>
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Wallet</h3></div>
        <label className="field">
          <span className="label">Wallet address (optional)</span>
          <input className={`input mono ${errors.walletAddress ? 'bad' : ''}`} value={form.walletAddress} placeholder="0x…" onChange={(e) => setForm({ ...form, walletAddress: e.target.value })} />
          {errors.walletAddress && <span className="err small">{errors.walletAddress}</span>}
          <span className="tiny muted">Used for payouts and to show your on-chain identity. We never ask for your seed phrase.</span>
        </label>
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Notifications</h3></div>
        {NOTIFY.map(([k, l, d]) => (
          <label key={k} className="toggle-row">
            <span><strong>{l}</strong><span className="tiny muted">{d}</span></span>
            <input type="checkbox" className="toggle" checked={!!form.notify[k]} onChange={(e) => setForm({ ...form, notify: { ...form.notify, [k]: e.target.checked } })} />
          </label>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Account</h3></div>
        <dl className="kv">
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Member since</dt><dd>{new Date(user.createdAt).toLocaleDateString()}</dd></div>
        </dl>
        <button type="button" className="btn btn-ghost" style={{ justifySelf: 'start' }} onClick={() => { logout(); nav('/') }}>Log out</button>
      </section>

      <div className="settings-save">
        <button type="button" className="btn btn-ghost" onClick={() => { setForm(pickForm(user)); setErrors({}) }} disabled={!dirty || busy}>Discard</button>
        <button className="btn btn-primary" disabled={!dirty || busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </div>
    </form>
  )
}
