import { useApp } from '../context'
import { Check, Close, Bolt } from './Icons'

export default function Toasts() {
  const { toasts } = useApp()
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          <span className="toast-ico">{t.tone === 'err' ? <Close /> : t.tone === 'info' ? <Bolt /> : <Check />}</span>
          <div><strong>{t.title}</strong>{t.body && <p>{t.body}</p>}</div>
        </div>
      ))}
    </div>
  )
}
