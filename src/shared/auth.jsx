import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from './api'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

/** Holds the signed-in user. `ready` turns true once a saved session has been checked. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  // Restore a saved session on load
  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!tokenStore.get()) { setReady(true); return }
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => tokenStore.clear())
      .finally(() => setReady(true))
  }, [logout])

  const login = useCallback(async (email, password) => {
    const d = await api('/auth/login', { method: 'POST', body: { email, password } })
    tokenStore.set(d.token)
    setUser(d.user)
    return d.user
  }, [])

  const signup = useCallback(async (fields) => {
    const d = await api('/auth/signup', { method: 'POST', body: fields })
    tokenStore.set(d.token)
    setUser(d.user)
    return d.user
  }, [])

  const refresh = useCallback(async () => {
    const d = await api('/auth/me')
    setUser(d.user)
    return d.user
  }, [])

  const value = useMemo(() => ({ user, ready, login, signup, logout, refresh, setUser }), [user, ready, login, signup, logout, refresh])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
