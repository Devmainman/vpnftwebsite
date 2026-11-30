import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { nfts, collections, CATEGORIES } from '../data'
import NFTArt from '../components/NFTArt'
import NFTCard from '../components/NFTCard'
import { Search, Filter, Grid, Grid9, Close } from '../components/Icons'

export const SORTS = {
  recent: ['Recently listed', (a, b) => b.listedAt - a.listedAt],
  low: ['Price: low to high', (a, b) => a.price - b.price],
  high: ['Price: high to low', (a, b) => b.price - a.price],
  liked: ['Most liked', (a, b) => b.likes - a.likes],
  ending: ['Ending soon', (a, b) => (a.status === 'auction' ? a.endsAt : Infinity) - (b.status === 'auction' ? b.endsAt : Infinity)],
}

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [status, setStatus] = useState(params.get('status') || 'all')
  const [cats, setCats] = useState(() => new Set(params.get('cat') ? [params.get('cat')] : []))
  const [colls, setColls] = useState(() => new Set())
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [sort, setSort] = useState('recent')
  const [dense, setDense] = useState(false)
  const [showFilters, setShowFilters] = useState(() => typeof window === 'undefined' || window.innerWidth > 960)

  // keep in sync when navbar search / links change the URL
  useEffect(() => {
    setQ(params.get('q') || '')
    if (params.get('status')) setStatus(params.get('status'))
    if (params.get('cat')) setCats(new Set([params.get('cat')]))
  }, [params])

  const toggleIn = (setter, v) => setter((s) => { const n = new Set(s); n.has(v) ? n.delete(v) : n.add(v); return n })

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    return nfts
      .filter((n) => !s || n.name.toLowerCase().includes(s) || n.collectionId.includes(s))
      .filter((n) => status === 'all' || n.status === status)
      .filter((n) => !cats.size || cats.has(n.category))
      .filter((n) => !colls.size || colls.has(n.collectionId))
      .filter((n) => (min === '' || n.price >= +min) && (max === '' || n.price <= +max))
      .sort(SORTS[sort][1])
  }, [q, status, cats, colls, min, max, sort])

  const active = [
    ...(status !== 'all' ? [[`Status: ${status}`, () => setStatus('all')]] : []),
    ...[...cats].map((c) => [c, () => toggleIn(setCats, c)]),
    ...[...colls].map((c) => [collections.find((x) => x.id === c).name, () => toggleIn(setColls, c)]),
    ...(min !== '' || max !== '' ? [[`${min || 0} – ${max || '∞'} ETH`, () => { setMin(''); setMax('') }]] : []),
  ]
  const clearAll = () => { setStatus('all'); setCats(new Set()); setColls(new Set()); setMin(''); setMax(''); setQ(''); setParams({}) }

  return (
    <div className="container">
      <header className="page-head">
        <span className="eyebrow">Marketplace</span>
        <h1 className="display">Explore <span className="outline">everything</span></h1>
      </header>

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
                {CATEGORIES.map((c) => <button key={c} className={`cat ${cats.has(c) ? 'on' : ''}`} style={{ height: 32, fontSize: 13, padding: '0 12px' }} onClick={() => toggleIn(setCats, c)}>{c}</button>)}
              </div>
            </div>
            <div>
              <h5>Collections</h5>
              {collections.map((c) => (
                <label key={c.id} className="check">
                  <input type="checkbox" checked={colls.has(c.id)} onChange={() => toggleIn(setColls, c.id)} />
                  <NFTArt seed={c.seed} />
                  <span>{c.name}</span>
                  <span>{nfts.filter((n) => n.collectionId === c.id).length}</span>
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
              {Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <button className={`icon-btn ${!dense ? 'on' : ''}`} aria-label="Large grid" onClick={() => setDense(false)}><Grid /></button>
            <button className={`icon-btn ${dense ? 'on' : ''}`} aria-label="Dense grid" onClick={() => setDense(true)}><Grid9 /></button>
          </div>

          <div className="result-meta">
            <strong className="mono">{results.length}</strong><span className="muted">items</span>
            {active.map(([l, fn]) => (
              <button key={l} className="chip chip-line chip-x" onClick={fn}>{l} <Close width="12" height="12" /></button>
            ))}
            {active.length > 0 && <button className="link-arrow small" onClick={clearAll}>Clear all</button>}
          </div>

          {results.length ? (
            <div className={`grid ${dense ? 'dense' : ''}`}>{results.map((n) => <NFTCard key={n.id} nft={n} />)}</div>
          ) : (
            <div className="empty">
              <h3>Nothing here… yet.</h3>
              <p className="muted">Try widening your price range or clearing a filter.</p>
              <button className="btn btn-primary" onClick={clearAll} style={{ marginTop: 16 }}>Reset filters</button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
