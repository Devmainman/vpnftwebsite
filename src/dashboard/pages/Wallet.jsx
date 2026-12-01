import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { api } from '../../shared/api'
import { useAuth } from '../../shared/auth'
import { useToast } from '../../shared/toast'
import { fmt } from '../../shared/util'
import { ErrorBox, Spinner, Empty } from '../../shared/ui'
import { Plus, Minus, Check, Clock } from '../../shared/Icons'
import { ago } from '../components/ActivityList'

const STATUS_LABEL = { pending: 'Pending review', approved: 'Completed', rejected: 'Rejected', cancelled: 'Cancelled' }
const TYPE_LABEL = { deposit: 'Deposit', withdrawal: 'Withdrawal', refund: 'Refund', purchase: 'Purchase', sale: 'Sale', mint: 'Mint' }

function StatusChip({ status }) {
  return <span className={`wl-status s-${status}`}>{STATUS_LABEL[status] || status}</span>
}

function copy(text, toast) {
  navigator.clipboard?.writeText(text).then(() => toast('Copied to clipboard')).catch(() => toast('Couldn’t copy', '', 'err'))
}

/* ---------------- Deposit ---------------- */
function DepositTab({ onDone }) {
  const toast = useToast()
  const methods = useFetch('/wallet/methods')
  const deposits = useFetch('/wallet/deposits')
  const [methodId, setMethodId] = useState(null)
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState('')
  const [proof, setProof] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  if (methods.error) return <ErrorBox error={methods.error} onRetry={methods.reload} />
  if (!methods.data) return <Spinner label="Loading deposit options" />
  const list = methods.data.items
  const m = list.find((x) => x.id === methodId) || list[0]

  const readProof = (file) => {
    if (!file) return
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return toast('Unsupported file', 'Use a PNG, JPG or WEBP screenshot.', 'err')
    if (file.size > 2 * 1024 * 1024) return toast('File too large', 'Max 2 MB.', 'err')
    const fr = new FileReader()
    fr.onload = () => setProof(fr.result)
    fr.readAsDataURL(file)
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!(Number(amount) > 0)) errs.amount = 'Enter the amount you sent'
    else if (Number(amount) < m.minDeposit) errs.amount = `Minimum deposit is ${m.minDeposit} ${m.currency}`
    if (!/^[A-Za-z0-9]{16,100}$/.test(txHash.trim())) errs.txHash = 'Paste the transaction hash (ID) from your wallet'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await api('/wallet/deposits', { method: 'POST', body: { methodId: m.id, amount: Number(amount), txHash: txHash.trim(), ...(proof ? { proofImage: proof } : {}) } })
      toast('Deposit submitted', 'We’ll credit your balance once it’s confirmed — usually within a few hours.')
      setAmount(''); setTxHash(''); setProof(null); setErrors({})
      deposits.reload(); onDone()
    } catch (err) {
      if (err.details) setErrors(err.details)
      toast('Couldn’t submit deposit', err.message, 'err')
    } finally { setBusy(false) }
  }

  if (!list.length) {
    return <Empty title="Deposits aren’t open yet" body="No deposit address has been set up. Please check back soon or contact support." />
  }

  return (
    <div className="wl-cols">
      <form className="panel" onSubmit={submit} noValidate>
        <div className="panel-head"><h3>Deposit ETH</h3></div>
        <ol className="wl-steps">
          <li><strong>Choose a network</strong>
            <div className="wl-methods">
              {list.map((x) => (
                <button type="button" key={x.id} className={`wl-method ${x.id === m.id ? 'on' : ''}`} onClick={() => setMethodId(x.id)}>
                  <strong>{x.name}</strong><span className="tiny mono">{x.network} · {x.currency}</span>
                </button>
              ))}
            </div>
          </li>
          <li><strong>Send {m.currency} to this address</strong>
            <div className="wl-address">
              <code>{m.address}</code>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(m.address, toast)}>Copy</button>
            </div>
            <p className="tiny muted">Only send {m.currency} on the <strong>{m.network}</strong> network. Minimum {m.minDeposit} {m.currency}. Funds sent on another network may be lost.</p>
            {m.instructions && <p className="small wl-note">{m.instructions}</p>}
          </li>
          <li><strong>Tell us what you sent</strong>
            <div className="field-row">
              <label className="field">
                <span className="label">Amount sent ({m.currency})</span>
                <div className={`input-wrap ${errors.amount ? 'bad' : ''}`}><input type="number" min={m.minDeposit} step="0.0001" value={amount} onChange={(e) => setAmount(e.target.value)} /><span className="mono muted">{m.currency}</span></div>
                {errors.amount && <span className="err small">{errors.amount}</span>}
              </label>
              <label className="field">
                <span className="label">Proof screenshot (optional)</span>
                <button type="button" className="btn btn-ghost wl-proof" onClick={() => fileRef.current?.click()}>{proof ? <><Check /> Attached</> : <><Plus /> Attach image</>}</button>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => readProof(e.target.files[0])} />
              </label>
            </div>
            <label className="field">
              <span className="label">Transaction hash</span>
              <input className={`input mono ${errors.txHash ? 'bad' : ''}`} value={txHash} onChange={(e) => setTxHash(e.target.value)} placeholder="0x…" />
              {errors.txHash && <span className="err small">{errors.txHash}</span>}
            </label>
          </li>
        </ol>
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? <><span className="spinner dark" /> Submitting…</> : 'I’ve sent it — submit deposit'}</button>
      </form>

      <section className="panel">
        <div className="panel-head"><h3>Your deposits</h3></div>
        {!deposits.data ? <Spinner /> : deposits.data.items.length ? (
          <div className="list">
            {deposits.data.items.map((d) => (
              <div key={d.id} className="wl-row">
                <div><strong className="mono">+{fmt(d.amount, 4)} ETH</strong><div className="tiny muted mono">{d.methodName} · {ago(new Date(d.createdAt).getTime())}</div>{d.adminNote && <div className="tiny muted">Note: {d.adminNote}</div>}</div>
                <StatusChip status={d.status} />
              </div>
            ))}
          </div>
        ) : <p className="muted">No deposits yet.</p>}
      </section>
    </div>
  )
}

/* ---------------- Withdraw ---------------- */
function WithdrawTab({ summary, onDone }) {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const withdrawals = useFetch('/wallet/withdrawals')
  const [amount, setAmount] = useState('')
  const [network, setNetwork] = useState(summary.withdrawNetworks[0])
  const [address, setAddress] = useState(user.walletAddress || '')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const n = Number(amount)
    const errs = {}
    if (!(n > 0)) errs.amount = 'Enter an amount'
    else if (n < summary.minWithdrawal) errs.amount = `Minimum withdrawal is ${summary.minWithdrawal} ETH`
    else if (n > user.balance) errs.amount = 'More than your available balance'
    if (!/^0x[a-fA-F0-9]{40}$/.test(address.trim())) errs.address = 'Enter a valid wallet address (0x + 40 hex characters)'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const r = await api('/wallet/withdrawals', { method: 'POST', body: { amount: n, network, address: address.trim() } })
      setUser(r.user)
      toast('Withdrawal requested', `${fmt(n, 4)} ETH is on hold until it’s sent.`)
      setAmount(''); setErrors({})
      withdrawals.reload(); onDone()
    } catch (err) {
      if (err.details) setErrors(err.details)
      toast('Couldn’t request withdrawal', err.message, 'err')
    } finally { setBusy(false) }
  }

  const cancel = async (id) => {
    try {
      const r = await api(`/wallet/withdrawals/${id}/cancel`, { method: 'POST' })
      setUser(r.user)
      toast('Withdrawal cancelled', 'The funds are back in your balance.', 'info')
      withdrawals.reload(); onDone()
    } catch (err) { toast('Couldn’t cancel', err.message, 'err') }
  }

  return (
    <div className="wl-cols">
      <form className="panel" onSubmit={submit} noValidate>
        <div className="panel-head"><h3>Withdraw ETH</h3></div>
        <label className="field">
          <span className="label">Amount · {fmt(user.balance, 4)} ETH available</span>
          <div className={`input-wrap ${errors.amount ? 'bad' : ''}`}>
            <input type="number" min={summary.minWithdrawal} step="0.0001" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <button type="button" className="pw-toggle" onClick={() => setAmount(String(user.balance))}>Max</button>
            <span className="mono muted">ETH</span>
          </div>
          {errors.amount && <span className="err small">{errors.amount}</span>}
        </label>
        <label className="field">
          <span className="label">Network</span>
          <select className="input" value={network} onChange={(e) => setNetwork(e.target.value)}>
            {summary.withdrawNetworks.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="label">Your wallet address</span>
          <input className={`input mono ${errors.address ? 'bad' : ''}`} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="0x…" />
          {errors.address && <span className="err small">{errors.address}</span>}
          <span className="tiny muted">Double-check it — payouts sent to a wrong address can’t be recovered.</span>
        </label>
        <dl className="co-sum">
          <div><dt>You receive</dt><dd className="mono">{fmt(Number(amount) || 0, 4)} ETH</dd></div>
          <div><dt>Processing</dt><dd>Reviewed &amp; sent manually</dd></div>
        </dl>
        <button className="btn btn-primary btn-lg btn-block" disabled={busy || user.balance <= 0}>{busy ? <><span className="spinner dark" /> Requesting…</> : <><Minus /> Request withdrawal</>}</button>
        <p className="tiny muted" style={{ margin: 0 }}>The amount is held from your balance straight away. You can cancel while it’s still pending.</p>
      </form>

      <section className="panel">
        <div className="panel-head"><h3>Your withdrawals</h3></div>
        {!withdrawals.data ? <Spinner /> : withdrawals.data.items.length ? (
          <div className="list">
            {withdrawals.data.items.map((w) => (
              <div key={w.id} className="wl-row">
                <div>
                  <strong className="mono">−{fmt(w.amount, 4)} ETH</strong>
                  <div className="tiny muted mono">{w.network} · {w.address.slice(0, 6)}…{w.address.slice(-4)} · {ago(new Date(w.createdAt).getTime())}</div>
                  {w.payoutTxHash && <div className="tiny muted mono">Payout tx {w.payoutTxHash.slice(0, 10)}…</div>}
                  {w.adminNote && <div className="tiny muted">Note: {w.adminNote}</div>}
                </div>
                <div className="wl-row-end">
                  <StatusChip status={w.status} />
                  {w.status === 'pending' && <button className="link-arrow" onClick={() => cancel(w.id)}>Cancel</button>}
                </div>
              </div>
            ))}
          </div>
        ) : <p className="muted">No withdrawals yet.</p>}
      </section>
    </div>
  )
}

/* ---------------- History ---------------- */
function HistoryTab() {
  const { data, error, reload } = useFetch('/wallet/transactions')
  if (error) return <ErrorBox error={error} onRetry={reload} />
  if (!data) return <Spinner label="Loading history" />
  if (!data.items.length) return <Empty title="No transactions yet" body="Deposits, withdrawals, purchases, sales and mints will appear here." />
  return (
    <div className="table-wrap">
      <table className="rtable wl-table">
        <thead><tr><th>Type</th><th>Description</th><th className="num">Amount</th><th className="num">Balance after</th><th className="num">When</th></tr></thead>
        <tbody>
          {data.items.map((t) => (
            <tr key={t.id}>
              <td><span className={`act-kind k-${t.type}`}>{TYPE_LABEL[t.type]}</span>{t.status === 'pending' && <span className="tiny muted"> · on hold</span>}</td>
              <td>{t.description}</td>
              <td className={`num mono ${t.amount >= 0 ? 'up' : ''}`}>{t.amount >= 0 ? '+' : '−'}{fmt(Math.abs(t.amount), 4)}</td>
              <td className="num mono">{t.balanceAfter != null ? fmt(t.balanceAfter, 4) : '—'}</td>
              <td className="num mono tiny">{ago(t.at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Wallet() {
  const { user, refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = ['deposit', 'withdraw', 'history'].includes(params.get('tab')) ? params.get('tab') : 'deposit'
  const summary = useFetch('/wallet/summary')
  const onDone = () => { summary.reload(); refresh().catch(() => {}) }

  if (summary.error) return <ErrorBox error={summary.error} onRetry={summary.reload} />
  if (!summary.data) return <Spinner label="Loading wallet" />
  const s = summary.data

  return (
    <div className="dash-stack">
      <section className="wl-balance">
        <div>
          <span className="label">Available balance</span>
          <strong className="wl-big">{fmt(user.balance, 4)} <small>ETH</small></strong>
        </div>
        <div className="wl-pending">
          <div><span className="label"><Clock width="12" height="12" style={{ display: 'inline', verticalAlign: '-1px' }} /> Deposits pending</span><strong className="mono">{fmt(s.pendingDeposits.total, 4)} ETH</strong><span className="tiny muted">{s.pendingDeposits.count} awaiting review</span></div>
          <div><span className="label"><Clock width="12" height="12" style={{ display: 'inline', verticalAlign: '-1px' }} /> Withdrawals pending</span><strong className="mono">{fmt(s.pendingWithdrawals.total, 4)} ETH</strong><span className="tiny muted">{s.pendingWithdrawals.count} being processed</span></div>
          <div><span className="label">Minting fee</span><strong className="mono">{fmt(s.createFee, 4)} ETH</strong><span className="tiny muted">per NFT you create</span></div>
        </div>
      </section>

      <div className="tabs" role="tablist">
        {[['deposit', 'Deposit', Plus], ['withdraw', 'Withdraw', Minus], ['history', 'History', Clock]].map(([k, l, Icon]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setParams({ tab: k }, { replace: true })}>
            <Icon width="13" height="13" style={{ display: 'inline', verticalAlign: '-2px' }} /> {l}
          </button>
        ))}
      </div>

      {tab === 'deposit' && <DepositTab onDone={onDone} />}
      {tab === 'withdraw' && <WithdrawTab summary={s} onDone={onDone} />}
      {tab === 'history' && <HistoryTab />}
    </div>
  )
}
