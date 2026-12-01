import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../shared/auth'
import { useToast } from '../shared/toast'
import AuthLayout, { safeNext } from './AuthLayout'

export default function Login() {
  const { user, login } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to={next} replace />

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) { setError('Enter your email and password'); return }
    setBusy(true); setError('')
    try {
      const u = await login(email.trim(), password)
      toast('Welcome back', `Logged in as @${u.username}`)
      nav(next, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={<>Your collection<br />is <em>waiting.</em></>}>
      <span className="eyebrow">Connect</span>
      <h2 className="auth-h2">Log in</h2>
      <p className="muted">New here? <Link className="u-link" to={`/signup${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>Create an account</Link> — it takes less than a minute.</p>

      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="field">
          <span className="label">Email or username</span>
          <input className="input" type="text" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span className="label">Password</span>
          <div className="input-wrap">
            <input type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ fontFamily: 'var(--body)' }} />
            <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'}</button>
          </div>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? <><span className="spinner dark" /> Logging in…</> : 'Log in'}</button>
      </form>
      <p className="tiny muted">Forgot your password? Contact support from the address you signed up with.</p>
    </AuthLayout>
  )
}
