import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { api } from '../../shared/api'
import { useToast } from '../../shared/toast'
import { fmt } from '../../shared/util'
import { ErrorBox, Spinner, Empty, Modal } from '../../shared/ui'
import { ago } from '../components/ActivityList'

const short = (s, a = 8, b = 6) => (s && s.length > a + b + 1 ? `${s.slice(0, a)}…${s.slice(-b)}` : s)

function StatusFilter({ value, onChange }) {
  return (
    <div className="pill-tabs">
      {['pending', 'approved', 'rejected', 'all'].map((s) => <button key={s} className={value === s ? 'on' : ''} onClick={() => onChange(s)}>{s}</button>)}
    </div>
  )
}

/* ---------------- Deposits ---------------- */
function Deposits({ onChanged }) {
  const toast = useToast()
  const [status, setStatus] = useState('pending')
  const { data, error, reload } = useFetch(`/admin/deposits?status=${status}`)
  const [open, setOpen] = useState(null) // deposit detail incl. proof
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const view = async (id) => {
    try { const r = await api(`/admin/deposits/${id}`); setOpen(r.item); setNote('') } catch (err) { toast('Couldn’t load deposit', err.message, 'err') }
  }
  const decide = async (decision) => {
    setBusy(true)
    try {
      await api(`/admin/deposits/${open.id}`, { method: 'PATCH', body: { status: decision, note } })
      toast(decision === 'approved' ? 'Deposit approved' : 'Deposit rejected', `${fmt(open.amount, 4)} ETH · @${open.user?.username}`)
      setOpen(null); reload(); onChanged()
    } catch (err) { toast('Couldn’t update deposit', err.message, 'err') } finally { setBusy(false) }
  }

  return (
    <div className="dash-stack">
      <StatusFilter value={status} onChange={setStatus} />
      {error ? <ErrorBox error={error} onRetry={reload} /> : !data ? <Spinner /> : !data.items.length ? <Empty title="Nothing here" body={status === 'pending' ? 'No deposits are waiting for review.' : 'No deposits match this filter.'} /> : (
        <div className="table-wrap">
          <table className="rtable">
            <thead><tr><th>User</th><th className="num">Amount</th><th>Method</th><th>Tx hash</th><th>Status</th><th className="num">Submitted</th><th /></tr></thead>
            <tbody>
              {data.items.map((d) => (
                <tr key={d.id}>
                  <td><strong>@{d.user?.username}</strong><div className="tiny muted">{d.user?.email}</div></td>
                  <td className="num mono">{fmt(d.amount, 4)}</td>
                  <td className="small">{d.methodName}<div className="tiny muted">{d.network}</div></td>
                  <td className="mono tiny">{short(d.txHash)}</td>
                  <td><span className={`wl-status s-${d.status}`}>{d.status}</span></td>
                  <td className="num mono tiny">{ago(new Date(d.createdAt).getTime())}</td>
                  <td className="num"><button className="btn btn-sm btn-ghost" onClick={() => view(d.id)}>{d.status === 'pending' ? 'Review' : 'View'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title="Review deposit">
        {open && (
          <>
            <dl className="kv">
              <div><dt>User</dt><dd>@{open.user?.username} · {open.user?.email}</dd></div>
              <div><dt>Amount claimed</dt><dd>{fmt(open.amount, 4)} ETH</dd></div>
              <div><dt>Sent to</dt><dd title={open.address}>{open.methodName} · {short(open.address, 10, 6)}</dd></div>
              <div><dt>Network</dt><dd>{open.network}</dd></div>
              <div><dt>Tx hash</dt><dd style={{ wordBreak: 'break-all', textAlign: 'right' }}>{open.txHash}</dd></div>
              <div><dt>Status</dt><dd>{open.status}</dd></div>
            </dl>
            {open.proofImage ? <img src={open.proofImage} alt="Payment proof" className="adm-proof" /> : <p className="tiny muted">No screenshot attached.</p>}
            {open.status === 'pending' ? (
              <>
                <p className="tiny muted">Check the transaction on a block explorer: it must go to the address above, on {open.network}, for the claimed amount, and be confirmed.</p>
                <label className="field"><span className="label">Note to user (optional)</span><input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} /></label>
                <div className="co-done-actions">
                  <button className="btn btn-ghost" disabled={busy} onClick={() => decide('rejected')}>Reject</button>
                  <button className="btn btn-primary" disabled={busy} onClick={() => decide('approved')}>Approve &amp; credit</button>
                </div>
              </>
            ) : open.adminNote && <p className="small">Note: {open.adminNote}</p>}
          </>
        )}
      </Modal>
    </div>
  )
}

/* ---------------- Withdrawals ---------------- */
function Withdrawals({ onChanged }) {
  const toast = useToast()
  const [status, setStatus] = useState('pending')
  const { data, error, reload } = useFetch(`/admin/withdrawals?status=${status}`)
  const [open, setOpen] = useState(null)
  const [payout, setPayout] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const decide = async (decision) => {
    if (decision === 'approved' && !/^[A-Za-z0-9]{16,100}$/.test(payout.trim())) { toast('Payout hash needed', 'Send the funds first, then paste the payout transaction hash.', 'err'); return }
    setBusy(true)
    try {
      await api(`/admin/withdrawals/${open.id}`, { method: 'PATCH', body: { status: decision, payoutTxHash: payout.trim(), note } })
      toast(decision === 'approved' ? 'Withdrawal marked as paid' : 'Withdrawal rejected — funds returned', `${fmt(open.amount, 4)} ETH · @${open.user?.username}`)
      setOpen(null); reload(); onChanged()
    } catch (err) { toast('Couldn’t update withdrawal', err.message, 'err') } finally { setBusy(false) }
  }

  return (
    <div className="dash-stack">
      <StatusFilter value={status} onChange={setStatus} />
      {error ? <ErrorBox error={error} onRetry={reload} /> : !data ? <Spinner /> : !data.items.length ? <Empty title="Nothing here" body={status === 'pending' ? 'No withdrawals are waiting.' : 'No withdrawals match this filter.'} /> : (
        <div className="table-wrap">
          <table className="rtable">
            <thead><tr><th>User</th><th className="num">Amount</th><th>Pay to</th><th>Status</th><th className="num">Requested</th><th /></tr></thead>
            <tbody>
              {data.items.map((w) => (
                <tr key={w.id}>
                  <td><strong>@{w.user?.username}</strong><div className="tiny muted">{w.user?.email}</div></td>
                  <td className="num mono">{fmt(w.amount, 4)}</td>
                  <td className="mono tiny">{short(w.address, 8, 6)}<div className="muted">{w.network}</div></td>
                  <td><span className={`wl-status s-${w.status}`}>{w.status}</span></td>
                  <td className="num mono tiny">{ago(new Date(w.createdAt).getTime())}</td>
                  <td className="num">{w.status === 'pending' ? <button className="btn btn-sm btn-ghost" onClick={() => { setOpen(w); setPayout(''); setNote('') }}>Process</button> : w.payoutTxHash ? <span className="mono tiny">{short(w.payoutTxHash)}</span> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title="Process withdrawal">
        {open && (
          <>
            <dl className="kv">
              <div><dt>User</dt><dd>@{open.user?.username}</dd></div>
              <div><dt>Amount</dt><dd>{fmt(open.amount, 4)} ETH</dd></div>
              <div><dt>Network</dt><dd>{open.network}</dd></div>
              <div><dt>Address</dt><dd style={{ wordBreak: 'break-all', textAlign: 'right' }}>{open.address}</dd></div>
            </dl>
            <p className="tiny muted">The amount is already held from the user’s balance. Send it from the platform wallet, then record the payout hash. Rejecting returns the funds to the user.</p>
            <label className="field"><span className="label">Payout transaction hash (required to approve)</span><input className="input mono" value={payout} onChange={(e) => setPayout(e.target.value)} placeholder="0x…" /></label>
            <label className="field"><span className="label">Note to user (optional)</span><input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} /></label>
            <div className="co-done-actions">
              <button className="btn btn-ghost" disabled={busy} onClick={() => decide('rejected')}>Reject &amp; refund</button>
              <button className="btn btn-primary" disabled={busy} onClick={() => decide('approved')}>Mark as paid</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}

/* ---------------- Deposit addresses ---------------- */
const EMPTY = { name: '', network: 'Ethereum', currency: 'ETH', address: '', minDeposit: '0.01', instructions: '' }

function Methods() {
  const toast = useToast()
  const { data, error, reload } = useFetch('/admin/payment-methods')
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const add = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.network.trim() || !form.address.trim()) { toast('Missing details', 'Name, network and address are required.', 'err'); return }
    setBusy(true)
    try {
      await api('/admin/payment-methods', { method: 'POST', body: { ...form, minDeposit: Number(form.minDeposit) || 0 } })
      toast('Deposit address added', `${form.name} · ${form.network}`)
      setForm(EMPTY); reload()
    } catch (err) { toast('Couldn’t add address', err.message, 'err') } finally { setBusy(false) }
  }
  const toggle = async (m) => {
    try { await api(`/admin/payment-methods/${m.id}`, { method: 'PATCH', body: { active: !m.active } }); reload() } catch (err) { toast('Couldn’t update', err.message, 'err') }
  }
  const remove = async (m) => {
    if (!window.confirm(`Remove “${m.name}”? Users will no longer see this address. Past deposits keep their record.`)) return
    try { await api(`/admin/payment-methods/${m.id}`, { method: 'DELETE' }); toast('Address removed', m.name, 'info'); reload() } catch (err) { toast('Couldn’t remove', err.message, 'err') }
  }

  return (
    <div className="wl-cols">
      <section className="panel">
        <div className="panel-head"><h3>Deposit addresses</h3></div>
        {error ? <ErrorBox error={error} onRetry={reload} /> : !data ? <Spinner /> : !data.items.length ? <p className="muted">No addresses yet — users can’t deposit until you add one.</p> : (
          <div className="list">
            {data.items.map((m) => (
              <div key={m.id} className="wl-row">
                <div>
                  <strong>{m.name}</strong> <span className="tiny muted mono">{m.network} · {m.currency} · min {m.minDeposit}</span>
                  <div className="mono tiny" style={{ wordBreak: 'break-all' }}>{m.address}</div>
                </div>
                <div className="wl-row-end">
                  <span className={`wl-status ${m.active ? 's-approved' : 's-cancelled'}`}>{m.active ? 'Visible' : 'Hidden'}</span>
                  <button className="link-arrow" onClick={() => toggle(m)}>{m.active ? 'Hide' : 'Show'}</button>
                  <button className="link-arrow" onClick={() => remove(m)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <form className="panel" onSubmit={add} noValidate>
        <div className="panel-head"><h3>Add address</h3></div>
        <p className="tiny muted" style={{ margin: 0 }}>Use a wallet the platform controls. Users will send real funds here.</p>
        <div className="field-row">
          <label className="field"><span className="label">Label</span><input className="input" value={form.name} onChange={set('name')} placeholder="ETH (Mainnet)" maxLength={40} /></label>
          <label className="field"><span className="label">Network</span>
            <select className="input" value={form.network} onChange={set('network')}>{['Ethereum', 'Base', 'Polygon', 'Arbitrum'].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
        </div>
        <label className="field"><span className="label">Wallet address</span><input className="input mono" value={form.address} onChange={set('address')} placeholder="0x…" /></label>
        <div className="field-row">
          <label className="field"><span className="label">Currency</span><input className="input" value={form.currency} onChange={set('currency')} maxLength={10} /></label>
          <label className="field"><span className="label">Minimum deposit</span><input className="input" type="number" min="0" step="0.001" value={form.minDeposit} onChange={set('minDeposit')} /></label>
        </div>
        <label className="field"><span className="label">Instructions shown to users (optional)</span><textarea className="input" rows={2} value={form.instructions} onChange={set('instructions')} maxLength={500} /></label>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Adding…' : 'Add deposit address'}</button>
      </form>
    </div>
  )
}

export default function Admin() {
  const [params, setParams] = useSearchParams()
  const tab = ['deposits', 'withdrawals', 'methods'].includes(params.get('tab')) ? params.get('tab') : 'deposits'
  const stats = useFetch('/admin/stats')

  return (
    <div className="dash-stack">
      {stats.data && (
        <div className="kpis">
          <div className="stat"><span className="label">Deposits to review</span><strong className="mono accent">{stats.data.pendingDeposits}</strong></div>
          <div className="stat"><span className="label">Withdrawals to pay</span><strong className="mono accent">{stats.data.pendingWithdrawals}</strong></div>
          <div className="stat"><span className="label">Accounts</span><strong className="mono">{stats.data.users}</strong></div>
          <div className="stat"><span className="label">Signed in as</span><strong className="mono" style={{ fontSize: 20 }}>Admin</strong></div>
        </div>
      )}
      <div className="tabs" role="tablist">
        {[['deposits', 'Deposits', stats.data?.pendingDeposits], ['withdrawals', 'Withdrawals', stats.data?.pendingWithdrawals], ['methods', 'Deposit addresses']].map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setParams({ tab: k }, { replace: true })}>{l} {n ? <span className="tab-count">{n}</span> : null}</button>
        ))}
      </div>
      {tab === 'deposits' && <Deposits onChanged={stats.reload} />}
      {tab === 'withdrawals' && <Withdrawals onChanged={stats.reload} />}
      {tab === 'methods' && <Methods />}
    </div>
  )
}
