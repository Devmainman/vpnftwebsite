import { memo, useMemo } from 'react'
import { mulberry, pick } from '../lib/util'

/* Every palette leans into lemon + black, with one accent for variety. */
const PALETTES = [
  ['#0A0A0A', '#E4FF1A', '#F5F5F0', '#2E2E2E'],
  ['#E4FF1A', '#0A0A0A', '#FF5C39', '#F5F5F0'],
  ['#111111', '#B6FF3B', '#5CE1E6', '#E4FF1A'],
  ['#161616', '#FFD60A', '#FF7AC6', '#F5F5F0'],
  ['#F5F5F0', '#0A0A0A', '#E4FF1A', '#7B61FF'],
  ['#0D0D0D', '#7B61FF', '#E4FF1A', '#00F5A0'],
  ['#E4FF1A', '#111111', '#7B61FF', '#FFFFFF'],
]

function build(seed) {
  const r = mulberry(seed)
  const pal = pick(r, PALETTES)
  const [bg, a, b, c] = pal
  const fg = [a, b, c]
  const style = Math.floor(r() * 5)
  const id = `a${seed}`
  const els = []
  const defs = []

  if (style === 0) {
    // Soft orbs + crisp ring
    for (let i = 0; i < 5; i++) {
      const col = pick(r, fg)
      defs.push(
        <radialGradient key={`g${i}`} id={`${id}o${i}`}>
          <stop offset="0" stopColor={col} stopOpacity="1" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>,
      )
      els.push(<circle key={`o${i}`} cx={r() * 400} cy={r() * 400} r={120 + r() * 140} fill={`url(#${id}o${i})`} />)
    }
    els.push(<circle key="ring" cx="200" cy="200" r={70 + r() * 50} fill="none" stroke={a} strokeWidth={6 + r() * 10} />)
    els.push(<circle key="dot" cx="200" cy="200" r={10 + r() * 14} fill={b} />)
  } else if (style === 1) {
    // Concentric rings, off-centre
    const cx = 120 + r() * 160
    const cy = 120 + r() * 160
    for (let i = 12; i > 0; i--) {
      els.push(<circle key={i} cx={cx} cy={cy} r={i * 34} fill={i % 2 ? pick(r, fg) : bg} />)
    }
  } else if (style === 2) {
    // Bauhaus-ish lattice
    const n = 5
    const s = 400 / n
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const t = Math.floor(r() * 4)
        const col = pick(r, fg)
        const k = `${x}-${y}`
        const px = x * s
        const py = y * s
        if (t === 0) els.push(<circle key={k} cx={px + s / 2} cy={py + s / 2} r={s * 0.42} fill={col} />)
        else if (t === 1)
          els.push(
            <path key={k} d={`M0 0 L${s} 0 A${s} ${s} 0 0 1 0 ${s} Z`} fill={col}
              transform={`translate(${px},${py}) rotate(${Math.floor(r() * 4) * 90} ${s / 2} ${s / 2})`} />,
          )
        else if (t === 2) els.push(<rect key={k} x={px + s * 0.18} y={py + s * 0.18} width={s * 0.64} height={s * 0.64} rx={r() > 0.5 ? s * 0.32 : 4} fill={col} />)
        else
          els.push(
            <path key={k} d={`M0 ${s / 2} A${s / 2} ${s / 2} 0 0 1 ${s} ${s / 2} Z`} fill={col}
              transform={`translate(${px},${py}) rotate(${Math.floor(r() * 4) * 90} ${s / 2} ${s / 2})`} />,
          )
      }
    }
  } else if (style === 3) {
    // Layered waves
    const layers = 7
    for (let i = 0; i < layers; i++) {
      const y0 = 70 + i * 48
      const amp = 10 + r() * 30
      const freq = 0.01 + r() * 0.02
      const ph = r() * 6
      let d = `M0 400 L0 ${y0}`
      for (let x = 0; x <= 400; x += 16) d += ` L${x} ${(y0 + Math.sin(x * freq + ph) * amp).toFixed(1)}`
      d += ' L400 400 Z'
      els.push(<path key={i} d={d} fill={i % 2 ? fg[i % 3] : pick(r, fg)} opacity={0.65 + (i / layers) * 0.35} />)
    }
  } else {
    // Striped sun + horizon
    const sunR = 110 + r() * 40
    const cy = 190 + r() * 30
    els.push(<circle key="sun" cx="200" cy={cy} r={sunR} fill={a} />)
    for (let i = 0; i < 6; i++) {
      els.push(<rect key={`s${i}`} x="0" y={cy + 10 + i * 18} width="400" height={3 + i * 2.2} fill={bg} />)
    }
    els.push(<rect key="ground" x="0" y={cy + sunR * 0.55} width="400" height="400" fill={b} opacity="0.9" />)
    for (let i = 0; i < 9; i++) {
      els.push(<line key={`l${i}`} x1={200} y1={cy + sunR * 0.55} x2={-200 + i * 100} y2={400} stroke={bg} strokeWidth="2" opacity="0.5" />)
    }
    els.push(<circle key="moon" cx={60 + r() * 280} cy={40 + r() * 60} r={8 + r() * 10} fill={c} />)
  }

  return { bg, els, defs }
}

function NFTArt({ seed, className = '', label }) {
  const { bg, els, defs } = useMemo(() => build(seed), [seed])
  return (
    <svg className={`nft-art ${className}`} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"
      role="img" aria-label={label || 'Generative artwork'}>
      {defs.length > 0 && <defs>{defs}</defs>}
      <rect width="400" height="400" fill={bg} />
      {els}
    </svg>
  )
}

export default memo(NFTArt)
