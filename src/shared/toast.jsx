import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { Check, Close, Bolt } from './Icons'

const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const toast = useCallback((title, body = '', tone = 'ok') => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, title, body, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            <span className="toast-ico">{t.tone === 'err' ? <Close /> : t.tone === 'info' ? <Bolt /> : <Check />}</span>
            <div><strong>{t.title}</strong>{t.body && <p>{t.body}</p>}</div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
