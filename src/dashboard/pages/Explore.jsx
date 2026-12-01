import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useFetch from '../../shared/useFetch'
import { qs } from '../../shared/api'
import NFTArt from '../../shared/NFTArt'
import { ErrorBox, Spinner, Empty } from '../../shared/ui'
import { Search, Filter, Grid, Grid9, Close } from '../../shared/Icons'
import NFTCard from '../components/NFTCard'

const SORTS = [['recent', 'Recently listed'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['liked', 'Most liked'], ['ending', 'Ending soon']]

/** Debounce a value so typing in search doesn't fire a request per keystroke. */
function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

export default function Explore() {
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [status, setStatus] = useState(params.get('status') || 'all')
  const [cats, setCats] = useState(() => new Set(params.get('cat') ? [params.get('cat')] : []))
  const [colls, setColls] = useState(() => new Set())
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [sort, setSort] = useState('recent')
  const [dense, setDense] = useState(false)
  const [showFilters, setShowFilters] = useState(() => typeof window === 'undefined' || window.innerWidth > 960)

  const meta = useFetch('/market/meta')
  const collections = useFetch('/market/collections')
  const dq = useDebounced(q)
  const dmin = useDebounced(min)
  const dmax = useDebounced(max)
  const path = useMemo(() => `/market/nfts${qs({ q: dq, status, category: [...cats].join(','), collection: [...colls].join(','), min: dmin, max: dmax, sort })}`, [dq, status, cats, colls, dmin, dmax, sort])
  const list = useFetch(path)

  const toggleIn = (setter, v) => setter((s) => { const n = new Set(s); n.has(v) ? n.delete(v) : n.add(v); return n })
  const collName = (slug) => collections.data?.items.find((c) => c.id === slug)?.name || slug
  const active = [
    ...(status !== 'all' ? [[`Status: ${status}`, () => setStatus('all')]] : []),
    ...[...cats].map((c) => [c, () => toggleIn(setCats, c)]),
    ...[...colls].map((c) => [collName(c), () => toggleIn(setColls, c)]),
    ...(min !== '' || max !== '' ? [[`${min || 0} – ${max || '∞'} ETH`, () => { setMin(''); setMax('') }]] : []),
  ]
  const clearAll = () => { setStatus('all'); setCats(new Set()); setColls(new Set()); setMin(''); setMax(''); setQ('') }

  return (
    <div className={`explore ${showFilters ? '' : 'no-side'}`}>
      {showFilters && (
        <aside className="filters">
          <div>
            <h5>Status</h5>
            <div className="seg">
              {[['all', 'All'], ['buy', 'Buy now'], ['auction', 'Auction'], ['new', 'New']].map(([k, l]) => (
                <button key={k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <h5>Price (ETH)</h5>
            <div className="range">
              <input type="number" min="0" step="0.01" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Min price" />
              <span className="muted">to</span>
              <input type="number" min="0" step="0.01" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Max price" />
            </div>
          </div>
          <div>
            <h5>Category</h5>
            <div className="cats">
              {(meta.data?.categories || []).map((c) => <button key={c} className={`cat ${cats.has(c) ? 'on' : ''}`} onClick={() => toggleIn(setCats, c)}>{c}</button>)}
            </div>
          </div>
          <div>
            <h5>Collections</h5>
            {(collections.data?.items || []).map((c) => (
              <label key={c.id} className="check">
                <input type="checkbox" checked={colls.has(c.id)} onChange={() => toggleIn(setColls, c.id)} />
                <NFTArt seed={c.seed} kind={c.art} />
                <span>{c.name}</span>
                <span>{c.floor} Ξ</span>
              </label>
            ))}
          </div>
        </aside>
      )}

      <section>
        <div className="toolbar">
          <button className={`icon-btn ${showFilters ? 'on' : ''}`} aria-label="Toggle filters" onClick={() => setShowFilters((v) => !v)}><Filter /></button>
          <label className="search">
            <Search />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or collection" />
          </label>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <button className={`icon-btn ${!dense ? 'on' : ''}`} aria-label="Large grid" onClick={() => setDense(false)}><Grid /></button>
          <button className={`icon-btn ${dense ? 'on' : ''}`} aria-label="Dense grid" onClick={() => setDense(true)}><Grid9 /></button>
        </div>

        <div className="result-meta">
          <strong className="mono">{list.data ? list.data.total : '…'}</strong><span className="muted">items</span>
          {active.map(([l, fn]) => <button key={l} className="chip chip-line chip-x" onClick={fn}>{l} <Close width="12" height="12" /></button>)}
          {active.length > 0 && <button className="link-arrow" onClick={clearAll}>Clear all</button>}
        </div>

        {list.error ? <ErrorBox error={list.error} onRetry={list.reload} />
          : !list.data ? <Spinner label="Loading the market" />
          : list.data.items.length ? <div className={`grid ${dense ? 'dense' : ''} ${list.loading ? 'is-stale' : ''}`}>{list.data.items.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
          : <Empty title="Nothing here… yet." body="Try widening your price range or clearing a filter." cta={<button className="btn btn-primary" onClick={clearAll} style={{ marginTop: 16 }}>Reset filters</button>} />}
      </section>
    </div>
  )
}
