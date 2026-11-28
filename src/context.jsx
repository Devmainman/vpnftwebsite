import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { randomAddress } from './lib/util'

const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

export function AppProvider({ children }) {
  const [wallet, setWallet] = useState(null) // { address, provider, balance }
  const [walletOpen, setWalletOpen] = useState(false)
  const [checkout, setCheckout] = useState(null) // nft being bought / bid on
  const [likes, setLikes] = useState(() => new Set())
  const [toasts, setToasts] = useState([])
  const pendingNft = useRef(null)
  const idRef = useRef(0)

  const toast = useCallback((title, body = '', tone = 'ok') => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, title, body, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  const connect = useCallback((provider) => {
    setWallet({ address: randomAddress(), provider, balance: 24.2069 })
    setWalletOpen(false)
    toast('Wallet connected', `Signed in with ${provider}`)
    if (pendingNft.current) {
      setCheckout(pendingNft.current)
      pendingNft.current = null
    }
  }, [toast])

  const disconnect = useCallback(() => { setWallet(null); toast('Wallet disconnected', '', 'info') }, [toast])

  const requireWallet = useCallback(() => {
    if (wallet) return true
    setWalletOpen(true)
    return false
  }, [wallet])

  const openCheckout = useCallback((nft) => {
    if (!wallet) { pendingNft.current = nft; setWalletOpen(true); return }
    setCheckout(nft)
  }, [wallet])

  const spend = useCallback((amount) => {
    setWallet((w) => (w ? { ...w, balance: +(w.balance - amount).toFixed(4) } : w))
  }, [])

  const toggleLike = useCallback((id) => {
    setLikes((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const value = useMemo(() => ({
    wallet, walletOpen, setWalletOpen, connect, disconnect, requireWallet,
    checkout, setCheckout, openCheckout, spend,
    likes, toggleLike, toasts, toast,
  }), [wallet, walletOpen, connect, disconnect, requireWallet, checkout, openCheckout, spend, likes, toggleLike, toasts, toast])

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
