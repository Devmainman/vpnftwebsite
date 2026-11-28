import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { randomAddress } from './lib/util'

const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

const KEY = 'vpnft:v1'
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}

export function AppProvider({ children }) {
  const saved = useRef(load()).current
  const [wallet, setWallet] = useState(saved.wallet || null) // { address, provider, balance }
  const [walletOpen, setWalletOpen] = useState(false)
  const [checkout, setCheckout] = useState(null)
  const [likes, setLikes] = useState(() => new Set(saved.likes || []))
  const [owned, setOwned] = useState(saved.owned || []) // NFTs the user bought, minted or created
  const [activity, setActivity] = useState(saved.activity || []) // user's own events
  const [following, setFollowing] = useState(() => new Set(saved.following || []))
  const [toasts, setToasts] = useState([])
  const pendingNft = useRef(null)
  const idRef = useRef(0)

  // Persist the demo account so a refresh doesn't wipe purchases
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ wallet, likes: [...likes], owned, activity: activity.slice(0, 50), following: [...following] }))
    } catch { /* storage full or blocked — demo keeps working in memory */ }
  }, [wallet, likes, owned, activity, following])

  const toast = useCallback((title, body = '', tone = 'ok') => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, title, body, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  const log = useCallback((kind, item, price = null) => {
    setActivity((a) => [{ kind, itemId: item.id, name: item.name, seed: item.seed, art: item.art, image: item.image, price, at: Date.now() }, ...a])
  }, [])

  const connect = useCallback((provider) => {
    setWallet({ address: randomAddress(), provider, balance: 24.2069 })
    setWalletOpen(false)
    toast('Wallet connected', `Signed in with ${provider}`)
    if (pendingNft.current) { setCheckout(pendingNft.current); pendingNft.current = null }
  }, [toast])

  const disconnect = useCallback(() => {
    setWallet(null); setOwned([]); setActivity([])
    toast('Wallet disconnected', '', 'info')
  }, [toast])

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

  const addOwned = useCallback((items, kind, price) => {
    const list = Array.isArray(items) ? items : [items]
    setOwned((o) => [...list.map((n) => ({ ...n, acquiredAt: Date.now(), status: 'owned' })), ...o.filter((x) => !list.some((n) => n.id === x.id))])
    list.forEach((n) => log(kind, n, price))
  }, [log])

  const ownsItem = useCallback((id) => owned.some((o) => o.id === id), [owned])

  const toggleLike = useCallback((id) => {
    setLikes((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }, [])

  const toggleFollow = useCallback((id) => {
    setFollowing((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }, [])

  const value = useMemo(() => ({
    wallet, walletOpen, setWalletOpen, connect, disconnect, requireWallet,
    checkout, setCheckout, openCheckout, spend,
    owned, addOwned, ownsItem, activity, log,
    likes, toggleLike, following, toggleFollow, toasts, toast,
  }), [wallet, walletOpen, connect, disconnect, requireWallet, checkout, openCheckout, spend, owned, addOwned, ownsItem, activity, log, likes, toggleLike, following, toggleFollow, toasts, toast])

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
