import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getRanking, trendFor, CATEGORIES, CHAINS } from '../data'
import { fmt, compact } from '../lib/util'
import NFTArt from '../components/NFTArt'
import { Verified, Chevron } from '../components/Icons'

function Spark({ data, up }) {
  const lo = Math.min(...data), hi = Math.max(...data)
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${28 - ((v - lo) / (hi - lo || 1)) * 24}`).join(' ')
  return (
    <svg className="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={up ? 'var(--up)' : 'var(--down)'} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

const COLS = [
  ['floorNow', 'Floor'],
  ['change', 'Change'],
  ['windowVolume', 'Volume'],
  ['owners', 'Owners'],
  ['items', 'Items'],
]

export default function Rankings() {
  const [win, setWin] = useState('24h')
  const [cat, setCat] = useState('All')
  const [chain, setChain] = useState('All')
  const [sort, setSort] = useState(['windowVolume', -1])

  const rows = useMemo(() => {
    const [key, dir] = sort
    return getRanking(win)
      .filter((c) => (cat === 'All' || c.category === cat) && (chain === 'All' || c.chain === chain))
      .sort((a, b) => (a[key] - b[key]) * dir)
  }, [win, cat, chain, sort])

  const totals = useMemo(() => {
    const all = getRanking(win)
    return {
      vol: all.reduce((s, c) => s + c.windowVolume, 0),
      up: all.filter((c) => c.change >= 0).length,
      owners: all.reduce((s, c) => s + c.owners, 0),
    }
  }, [win])

  const sortBy = (key) => setSort(([k, d]) => [key, k === key ? -d : -1])

  return (
    <div className="container">
      <header className="page-head">
        <span className="eyebrow">Market data</span>
        <h1 className="display">Rankings</h1>
        <p className="muted" style={{ maxWidth: 560 }}>The top collections by volume, floor price and momentum. Updated continuously across every chain we support.</p>
      </header>

      <div className="kpis">
        <div className="stat"><span className="label">{win} volume</span><strong className="mono">{compact(totals.vol)} ETH</strong></div>
        <div className="stat"><span className="label">Collections up</span><strong className="mono up">{totals.up} / 12</strong></div>
        <div className="stat"><span className="label">Unique owners</span><strong className="mono">{compact(totals.owners)}</strong></div>
        <div className="stat"><span className="label">Marketplace fee</span><strong className="mono accent">0%</strong></div>
      </div>

      <div className="toolbar" style={{ marginTop: 28 }}>
        <div className="pill-tabs">
          {['1h', '6h', '24h', '7d'].map((w) => <button key={w} className={win === w ? 'on' : ''} onClick={() => setWin(w)}>{w}</button>)}
        </div>
        <select className="select" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          {['All', ...CATEGORIES].map((c) => <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>)}
        </select>
        <select className="select" value={chain} onChange={(e) => setChain(e.target.value)} aria-label="Chain">
          {CHAINS.map((c) => <option key={c} value={c}>{c === 'All' ? 'All chains' : c}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table className="rtable">
          <thead>
            <tr>
              <th>#</th>
              <th>Collection</th>
              {COLS.map(([k, l]) => (
                <th key={k} className="num">
                  <button className={sort[0] === k ? 'on' : ''} onClick={() => sortBy(k)}>
                    {l} {sort[0] === k && <Chevron width="12" height="12" style={{ transform: sort[1] === 1 ? 'rotate(180deg)' : 'none' }} />}
                  </button>
                </th>
              ))}
              <th className="num">Last 7d</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => (
              <tr key={c.id}>
                <td className="mono muted">{i + 1}</td>
                <td>
                  <Link to={`/collection/${c.id}`} className="rt-name">
                    <NFTArt seed={c.seed} />
                    <span><strong>{c.name} {c.verified && <Verified />}</strong><span className="tiny muted">{c.category} · {c.chain}</span></span>
                  </Link>
                </td>
                <td className="num mono">{fmt(c.floorNow, 3)}</td>
                <td className={`num mono ${c.change >= 0 ? 'up' : 'down'}`}>{c.change >= 0 ? '+' : ''}{c.change}%</td>
                <td className="num mono">{compact(c.windowVolume)}</td>
                <td className="num mono">{compact(c.owners)}</td>
                <td className="num mono">{compact(c.items)}</td>
                <td className="num"><Spark data={trendFor(c.seed, c.change >= 0)} up={c.change >= 0} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="empty"><h3>No collections match.</h3><p className="muted">Try another category or chain.</p></div>}
      </div>
    </div>
  )
}
