import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api'

/** Loads `path` from the API and re-loads when it changes. Pass null to skip. */
export default function useFetch(path) {
  const [state, setState] = useState({ data: null, error: null, loading: !!path })
  const ctrl = useRef(null)

  const load = useCallback(async () => {
    if (!path) return
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await api(path, { signal: c.signal })
      if (!c.signal.aborted) setState({ data, error: null, loading: false })
    } catch (err) {
      if (err.name !== 'AbortError') setState((s) => ({ ...s, error: err, loading: false }))
    }
  }, [path])

  useEffect(() => { load(); return () => ctrl.current?.abort() }, [load])

  const setData = useCallback((fn) => setState((s) => ({ ...s, data: typeof fn === 'function' ? fn(s.data) : fn })), [])
  return { ...state, reload: load, setData }
}
