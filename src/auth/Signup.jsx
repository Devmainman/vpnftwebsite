import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../shared/auth'
import { useToast } from '../shared/toast'
import AuthLayout, { safeNext } from './AuthLayout'

function strength(pw) {
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(s, 4)
}
const LABELS = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong']

export default function Signup() {
  const { user, signup } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [f, setF] = useState({ username: '', email: '', password: '', confirm: '', terms: false })
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={next} replace />

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const validate = () => {
    const e = {}
    if (!/^[a-zA-Z0-9_.]{3,24}$/.test(f.username)) e.username = 'Use 3–24 letters, numbers, dots or underscores'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address'
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'At least 8 characters, with a letter and a number'
    if (f.confirm !== f.password) e.confirm = 'Passwords don’t match'
    if (!f.terms) e.terms = 'Please accept the terms to continue'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setBusy(true)
    try {
      const u = await signup({ username: f.username.trim(), email: f.email.trim(), password: f.password })
      toast('Account created', `Welcome to VPNFT, @${u.username}`)
      nav(next, { replace: true })
    } catch (err) {
      if (err.details) setErrors(err.details)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const s = strength(f.password)

  return (
    <AuthLayout title={<>Start your<br /><em>collection.</em></>}>
      <span className="eyebrow">Sign up</span>
      <h2 className="auth-h2">Create account</h2>
      <p className="muted">Already have one? <Link className="u-link" to={`/auth${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>Log in</Link></p>

      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="field">
          <span className="label">Username</span>
          <input className={`input ${errors.username ? 'bad' : ''}`} autoComplete="username" value={f.username} onChange={set('username')} maxLength={24} autoFocus />
          {errors.username && <span className="err small">{errors.username}</span>}
        </label>
        <label className="field">
          <span className="label">Email</span>
          <input className={`input ${errors.email ? 'bad' : ''}`} type="email" autoComplete="email" value={f.email} onChange={set('email')} />
          {errors.email && <span className="err small">{errors.email}</span>}
        </label>
        <label className="field">
          <span className="label">Password</span>
          <div className={`input-wrap ${errors.password ? 'bad' : ''}`}>
            <input type={show ? 'text' : 'password'} autoComplete="new-password" value={f.password} onChange={set('password')} style={{ fontFamily: 'var(--body)' }} />
            <button type="button" className="pw-toggle" onClick={() => setShow((v) => !v)}>{show ? 'Hide' : 'Show'}</button>
          </div>
          {f.password && (
            <div className="pw-meter" aria-label={`Password strength: ${LABELS[s]}`}>
              {[0, 1, 2, 3].map((i) => <i key={i} className={i < s ? 'on' : ''} />)}
              <span className="tiny mono">{LABELS[s]}</span>
            </div>
          )}
          {errors.password && <span className="err small">{errors.password}</span>}
        </label>
        <label className="field">
          <span className="label">Confirm password</span>
          <input className={`input ${errors.confirm ? 'bad' : ''}`} type={show ? 'text' : 'password'} autoComplete="new-password" value={f.confirm} onChange={set('confirm')} style={{ fontFamily: 'var(--body)' }} />
          {errors.confirm && <span className="err small">{errors.confirm}</span>}
        </label>
        <label className="check terms">
          <input type="checkbox" checked={f.terms} onChange={set('terms')} />
          <span>I agree to the Terms of Service and Privacy Policy</span>
        </label>
        {errors.terms && <span className="err small">{errors.terms}</span>}
        {error && !Object.keys(errors).length && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? <><span className="spinner dark" /> Creating account…</> : 'Create account'}</button>
      </form>
    </AuthLayout>
  )
}
