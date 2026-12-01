import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { api } from '../shared/api'
import { useAuth } from '../shared/auth'
import { useToast } from '../shared/toast'
import CheckoutModal from './components/CheckoutModal'

const DashCtx = createContext(null)
export const useDash = () => useContext(DashCtx)

/** Dashboard-wide actions: checkout (buy / bid), likes and follows. */
export function DashProvider({ children }) {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [checkout, setCheckout] = useState(null) // { nft, onDone }

  const likes = useMemo(() => new Set(user?.likes || []), [user])
  const following = useMemo(() => new Set(user?.following || []), [user])

  const openCheckout = useCallback((nft, onDone) => setCheckout({ nft, onDone }), [])

  const toggleLike = useCallback(async (id) => {
    const was = likes.has(id)
    setUser((u) => ({ ...u, likes: was ? u.likes.filter((x) => x !== id) : [...u.likes, id] })) // optimistic
    try {
      const r = await api(`/market/nfts/${id}/like`, { method: 'POST' })
      return r
    } catch (err) {
      setUser((u) => ({ ...u, likes: was ? [...u.likes, id] : u.likes.filter((x) => x !== id) }))
      toast('Couldn’t update like', err.message, 'err')
      return null
    }
  }, [likes, setUser, toast])

  const toggleFollow = useCallback(async (creatorId, name) => {
    const was = following.has(creatorId)
    try {
      const r = await api(`/market/creators/${creatorId}/follow`, { method: 'POST' })
      setUser((u) => ({ ...u, following: r.following ? [...u.following, creatorId] : u.following.filter((x) => x !== creatorId) }))
      if (!was && name) toast(`Following ${name}`, 'Their new drops will show up first.')
      return r
    } catch (err) {
      toast('Couldn’t update follow', err.message, 'err')
      return null
    }
  }, [following, setUser, toast])

  const value = useMemo(() => ({ openCheckout, likes, toggleLike, following, toggleFollow }), [openCheckout, likes, toggleLike, following, toggleFollow])

  return (
    <DashCtx.Provider value={value}>
      {children}
      <CheckoutModal state={checkout} onClose={() => setCheckout(null)} />
    </DashCtx.Provider>
  )
}
