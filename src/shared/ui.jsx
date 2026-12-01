import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BRAND } from './util'
import { Close } from './Icons'

export function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label={`${BRAND} home`}>
      <span className="logo-mark">VP</span>
      <span className="logo-word">{BRAND}</span>
    </Link>
  )
}

export function Modal({ open, onClose, children, title }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" aria-label="Close" onClick={onClose}><Close /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Spinner({ label = 'Loading' }) {
  return <div className="loading" role="status"><span className="spinner" /> {label}…</div>
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="empty">
      <h3>Couldn’t load this</h3>
      <p className="muted">{error?.message || 'Something went wrong.'}</p>
      {onRetry && <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function Empty({ title, body, cta }) {
  return <div className="empty"><h3>{title}</h3><p className="muted">{body}</p>{cta}</div>
}
