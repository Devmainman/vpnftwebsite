import { memo, useMemo } from 'react'
import { mulberry, pick, shade } from './util'
import { API_BASE_URL } from './api'

const INK = '#0A0A0A'

/* ---------- Abstract (original 5 styles) ---------- */
const PALETTES = [
  ['#111110', '#FF4F1A', '#F1EEE6', '#2B4BFF'],
  ['#F1EEE6', '#111110', '#FF4F1A', '#F2B705'],
  ['#2B4BFF', '#F1EEE6', '#FF4F1A', '#111110'],
  ['#FF4F1A', '#111110', '#F1EEE6', '#FFB5C8'],
  ['#E9E3D3', '#1E5C3A', '#FF4F1A', '#111110'],
  ['#111110', '#F2B705', '#FFB5C8', '#F1EEE6'],
  ['#FFB5C8', '#111110', '#2B4BFF', '#FF4F1A'],
]

function abstract(r, id) {
  const pal = pick(r, PALETTES)
  const [bg, a, b, c] = pal
  const fg = [a, b, c]
  const style = Math.floor(r() * 5)
  const els = []
  const defs = []

  if (style === 0) {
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
    const cx = 120 + r() * 160
    const cy = 120 + r() * 160
    for (let i = 12; i > 0; i--) els.push(<circle key={i} cx={cx} cy={cy} r={i * 34} fill={i % 2 ? pick(r, fg) : bg} />)
  } else if (style === 2) {
    const n = 5
    const s = 400 / n
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const t = Math.floor(r() * 4)
        const col = pick(r, fg)
        const k = `${x}-${y}`
        const px = x * s
        const py = y * s
        const rot = `translate(${px},${py}) rotate(${Math.floor(r() * 4) * 90} ${s / 2} ${s / 2})`
        if (t === 0) els.push(<circle key={k} cx={px + s / 2} cy={py + s / 2} r={s * 0.42} fill={col} />)
        else if (t === 1) els.push(<path key={k} d={`M0 0 L${s} 0 A${s} ${s} 0 0 1 0 ${s} Z`} fill={col} transform={rot} />)
        else if (t === 2) els.push(<rect key={k} x={px + s * 0.18} y={py + s * 0.18} width={s * 0.64} height={s * 0.64} rx={r() > 0.5 ? s * 0.32 : 4} fill={col} />)
        else els.push(<path key={k} d={`M0 ${s / 2} A${s / 2} ${s / 2} 0 0 1 ${s} ${s / 2} Z`} fill={col} transform={rot} />)
      }
    }
  } else if (style === 3) {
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
    const sunR = 110 + r() * 40
    const cy = 190 + r() * 30
    els.push(<circle key="sun" cx="200" cy={cy} r={sunR} fill={a} />)
    for (let i = 0; i < 6; i++) els.push(<rect key={`s${i}`} x="0" y={cy + 10 + i * 18} width="400" height={3 + i * 2.2} fill={bg} />)
    els.push(<rect key="ground" x="0" y={cy + sunR * 0.55} width="400" height="400" fill={b} opacity="0.9" />)
    for (let i = 0; i < 9; i++) els.push(<line key={`l${i}`} x1={200} y1={cy + sunR * 0.55} x2={-200 + i * 100} y2={400} stroke={bg} strokeWidth="2" opacity="0.5" />)
    els.push(<circle key="moon" cx={60 + r() * 280} cy={40 + r() * 60} r={8 + r() * 10} fill={c} />)
  }
  return { bg, els, defs }
}

/* ---------- Characters (original sticker-style collectibles) ---------- */
const BGS = ['#FF4F1A', '#2B4BFF', '#F2B705', '#FFB5C8', '#1E5C3A', '#E9E3D3', '#111110', '#9FD3C7', '#C8B6FF']
const SKINS = ['#F1EEE6', '#F2B705', '#FFB5C8', '#9FD3C7', '#FF8A5C', '#C8B6FF', '#E8D5B5', '#2B2B2B', '#FFE66D']
const ACCENTS = ['#FF4F1A', '#2B4BFF', '#F2B705', '#1E5C3A', '#FFB5C8', '#111110', '#F1EEE6']

function character(r, id) {
  const bg = pick(r, BGS)
  let skin = pick(r, SKINS)
  if (skin.toLowerCase() === bg.toLowerCase()) skin = SKINS[(SKINS.indexOf(skin) + 3) % SKINS.length]
  const shirt = pick(r, ACCENTS.filter((c) => c !== bg && c !== skin))
  const acc = pick(r, ACCENTS.filter((c) => c !== skin))
  const feat = skin === '#2B2B2B' ? '#F5F5F0' : INK
  const sw = 8
  const els = []
  const defs = []
  const S = { stroke: INK, strokeWidth: sw, strokeLinejoin: 'round', strokeLinecap: 'round' }

  // background pattern
  const pat = Math.floor(r() * 4)
  const ptn = bg === '#161616' ? '#2a2a2a' : shade(bg, -0.12)
  if (pat === 0) for (let i = 0; i < 12; i++) els.push(<rect key={`ray${i}`} x="190" y="-200" width="20" height="400" fill={ptn} transform={`rotate(${i * 30} 200 200)`} />)
  else if (pat === 1) for (let y = 20; y < 400; y += 40) for (let x = 20 + ((y / 40) % 2) * 20; x < 400; x += 40) els.push(<circle key={`d${x}-${y}`} cx={x} cy={y} r="4" fill={ptn} />)
  else if (pat === 2) for (let i = -400; i < 400; i += 36) els.push(<rect key={`st${i}`} x={i} y="0" width="14" height="800" fill={ptn} transform="rotate(30 200 200)" />)
  if (r() > 0.55) {
    const sx = 40 + r() * 60, sy = 40 + r() * 60
    els.push(<path key="spark" d={`M${sx} ${sy - 22} Q${sx} ${sy} ${sx + 22} ${sy} Q${sx} ${sy} ${sx} ${sy + 22} Q${sx} ${sy} ${sx - 22} ${sy} Q${sx} ${sy} ${sx} ${sy - 22}Z`} fill={bg === '#F5F5F0' ? INK : '#F5F5F0'} />)
  }

  // body
  els.push(<path key="body" d="M62 410 Q62 300 200 296 Q338 300 338 410 Z" fill={shirt} {...S} />)
  const collar = Math.floor(r() * 3)
  if (collar === 0) els.push(<path key="zip" d="M200 300 L200 410" {...S} fill="none" />)
  if (collar === 1) els.push(<path key="vneck" d="M160 300 L200 345 L240 300" {...S} fill={skin} />)
  if (collar === 2) els.push(<path key="hood" d="M120 312 Q200 360 280 312" {...S} fill="none" />)
  els.push(<rect key="neck" x="172" y="250" width="56" height="60" rx="10" fill={skin} {...S} />)

  // head
  const shape = Math.floor(r() * 4)
  const top = [78, 82, 58, 96][shape]
  const ears = Math.floor(r() * 4)
  if (ears === 1) { // round side ears
    els.push(<circle key="el" cx="92" cy="200" r="30" fill={skin} {...S} />, <circle key="er" cx="308" cy="200" r="30" fill={skin} {...S} />)
  } else if (ears === 2) { // pointy ears
    els.push(<path key="pl" d={`M110 ${top + 50} L104 ${top - 40} L170 ${top + 10} Z`} fill={skin} {...S} />, <path key="pr" d={`M290 ${top + 50} L296 ${top - 40} L230 ${top + 10} Z`} fill={skin} {...S} />)
  }
  if (shape === 0) els.push(<circle key="head" cx="200" cy="190" r="112" fill={skin} {...S} />)
  else if (shape === 1) els.push(<rect key="head" x="88" y="82" width="224" height="210" rx="74" fill={skin} {...S} />)
  else if (shape === 2) els.push(<ellipse key="head" cx="200" cy="184" rx="104" ry="126" fill={skin} {...S} />)
  else els.push(<rect key="head" x="76" y="96" width="248" height="186" rx="93" fill={skin} {...S} />)
  // face shine
  els.push(<path key="shine" d={`M${132} ${top + 52} Q${150} ${top + 26} ${184} ${top + 22}`} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="10" strokeLinecap="round" fill="none" />)

  // blush
  if (r() > 0.4) els.push(<ellipse key="bl" cx="138" cy="226" rx="20" ry="11" fill="#FF7AC6" opacity="0.55" />, <ellipse key="br" cx="262" cy="226" rx="20" ry="11" fill="#FF7AC6" opacity="0.55" />)

  // eyes
  const eye = Math.floor(r() * 7)
  const dx = (r() - 0.5) * 10, dy = (r() - 0.5) * 8
  if (eye === 0) els.push(<circle key="e1" cx="160" cy="185" r="14" fill={feat} />, <circle key="e2" cx="240" cy="185" r="14" fill={feat} />)
  else if (eye === 1) {
    for (const x of [158, 242]) {
      els.push(<circle key={`w${x}`} cx={x} cy="182" r="30" fill="#fff" {...S} strokeWidth="6" />)
      els.push(<circle key={`p${x}`} cx={x + dx} cy={182 + dy} r="13" fill={INK} />)
      els.push(<circle key={`h${x}`} cx={x + dx + 5} cy={182 + dy - 5} r="4" fill="#fff" />)
    }
  } else if (eye === 2) {
    els.push(<rect key="visor" x="112" y="152" width="176" height="60" rx="30" fill={INK} />)
    els.push(<rect key="vgl" x="132" y="166" width="70" height="10" rx="5" fill={acc} opacity="0.9" />)
    els.push(<rect key="vgl2" x="214" y="166" width="20" height="10" rx="5" fill={acc} opacity="0.6" />)
  } else if (eye === 3) {
    els.push(<path key="s1" d="M138 186 Q160 170 182 186" {...S} stroke={feat} fill="none" />, <path key="s2" d="M218 186 Q240 170 262 186" {...S} stroke={feat} fill="none" />)
  } else if (eye === 4) {
    for (const x of [160, 240]) els.push(<path key={`x${x}`} d={`M${x - 14} 172 L${x + 14} 200 M${x + 14} 172 L${x - 14} 200`} {...S} stroke={feat} fill="none" />)
  } else if (eye === 5) {
    els.push(<circle key="cy" cx="200" cy="180" r="44" fill="#fff" {...S} />)
    els.push(<circle key="cyp" cx={200 + dx * 1.4} cy={180 + dy} r="20" fill={INK} />)
    els.push(<circle key="cyh" cx={208 + dx * 1.4} cy={172 + dy} r="6" fill="#fff" />)
  } else {
    els.push(<rect key="g1" x="118" y="160" width="78" height="52" rx="18" fill={INK} />, <rect key="g2" x="204" y="160" width="78" height="52" rx="18" fill={INK} />)
    els.push(<path key="gb" d="M190 176 L210 176" {...S} />)
    els.push(<path key="gs" d="M132 176 L156 196 M216 176 L240 196" stroke="#fff" strokeOpacity="0.5" strokeWidth="6" strokeLinecap="round" />)
  }

  // mouth
  const mouth = Math.floor(r() * 6)
  if (mouth === 0) els.push(<path key="m" d="M168 236 Q200 266 232 236" {...S} stroke={feat} fill="none" />)
  else if (mouth === 1) els.push(<ellipse key="m" cx="200" cy="246" rx="16" ry="20" fill={INK} />)
  else if (mouth === 2) els.push(<path key="m" d="M176 246 L224 246" {...S} stroke={feat} />)
  else if (mouth === 3) {
    els.push(<rect key="m" x="164" y="230" width="72" height="34" rx="14" fill="#fff" {...S} strokeWidth="6" />)
    els.push(<path key="t" d="M188 232 L188 262 M212 232 L212 262" stroke={INK} strokeWidth="5" />)
  } else if (mouth === 4) {
    els.push(<path key="tg" d="M188 244 Q188 272 204 272 Q218 272 216 246 Z" fill="#FF5C8A" {...S} strokeWidth="6" />)
    els.push(<path key="m" d="M166 236 Q200 262 234 236" {...S} stroke={feat} fill="none" />)
  } else els.push(<path key="m" d="M176 246 Q206 252 228 232" {...S} stroke={feat} fill="none" />)

  // accessory
  const a = Math.floor(r() * 8)
  if (a === 1) { // cap
    els.push(<path key="cap" d={`M96 ${top + 66} Q100 ${top - 14} 200 ${top - 16} Q300 ${top - 14} 304 ${top + 66} Z`} fill={acc} {...S} />)
    els.push(<rect key="brim" x="186" y={top + 54} width="168" height="26" rx="13" fill={acc} {...S} />)
    els.push(<circle key="btn" cx="200" cy={top - 14} r="10" fill={acc} {...S} />)
  } else if (a === 2) { // halo
    els.push(<ellipse key="halo0" cx="200" cy={top - 34} rx="72" ry="18" fill="none" stroke={INK} strokeWidth="18" />)
    els.push(<ellipse key="halo" cx="200" cy={top - 34} rx="72" ry="18" fill="none" stroke="#FFD60A" strokeWidth="8" />)
  } else if (a === 3) { // antenna
    els.push(<path key="ant" d={`M200 ${top} L200 ${top - 56}`} {...S} />)
    els.push(<circle key="antb" cx="200" cy={top - 66} r="16" fill={acc} {...S} />)
  } else if (a === 4) { // crown
    els.push(<path key="crown" d={`M136 ${top + 16} L132 ${top - 44} L166 ${top - 14} L200 ${top - 56} L234 ${top - 14} L268 ${top - 44} L264 ${top + 16} Z`} fill="#FFD60A" {...S} />)
    els.push(<circle key="gem" cx="200" cy={top - 2} r="9" fill="#FF5C39" {...S} strokeWidth="5" />)
  } else if (a === 5) { // headphones
    els.push(<path key="hp" d={`M90 196 Q90 ${top - 30} 200 ${top - 30} Q310 ${top - 30} 310 196`} stroke={INK} strokeWidth="18" fill="none" strokeLinecap="round" />)
    els.push(<rect key="hpl" x="66" y="160" width="44" height="80" rx="18" fill={acc} {...S} />, <rect key="hpr" x="290" y="160" width="44" height="80" rx="18" fill={acc} {...S} />)
  } else if (a === 6) { // beanie
    els.push(<path key="bea" d={`M94 ${top + 70} Q96 ${top - 34} 200 ${top - 36} Q304 ${top - 34} 306 ${top + 70} Z`} fill={acc} {...S} />)
    els.push(<rect key="beab" x="86" y={top + 46} width="228" height="38" rx="16" fill={shade(acc, -0.15)} {...S} />)
    els.push(<circle key="pom" cx="200" cy={top - 46} r="22" fill="#F5F5F0" {...S} />)
  } else if (a === 7) { // horns
    els.push(<path key="h1" d={`M132 ${top + 28} Q110 ${top - 30} 146 ${top - 46} Q140 ${top - 6} 166 ${top + 10} Z`} fill={acc} {...S} />)
    els.push(<path key="h2" d={`M268 ${top + 28} Q290 ${top - 30} 254 ${top - 46} Q260 ${top - 6} 234 ${top + 10} Z`} fill={acc} {...S} />)
  }

  return { bg, els, defs }
}

/* ---------- Glossy 3D scenes ---------- */
const SCENES = [
  ['#111110', '#1d1c1a', ['#FF4F1A', '#F1EEE6', '#2B4BFF']],
  ['#FF4F1A', '#d63c0c', ['#111110', '#F1EEE6', '#F2B705']],
  ['#2B4BFF', '#1a33c9', ['#F2B705', '#F1EEE6', '#FF4F1A']],
  ['#E9E3D3', '#d4ccb8', ['#111110', '#FF4F1A', '#2B4BFF']],
  ['#1E5C3A', '#123b25', ['#F2B705', '#F1EEE6', '#FFB5C8']],
]

function scene3d(r, id) {
  const [bgA, bgB, cols] = pick(r, SCENES)
  const defs = [
    <linearGradient key="bg" id={`${id}bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={bgA} /><stop offset="1" stopColor={bgB} /></linearGradient>,
    <radialGradient key="sh" id={`${id}sh`}><stop offset="0" stopColor="#000" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>,
  ]
  cols.forEach((c, i) => defs.push(
    <radialGradient key={`s${i}`} id={`${id}s${i}`} cx="0.36" cy="0.32" r="0.75">
      <stop offset="0" stopColor={shade(c, 0.75)} />
      <stop offset="0.35" stopColor={c} />
      <stop offset="1" stopColor={shade(c, -0.65)} />
    </radialGradient>,
    <linearGradient key={`l${i}`} id={`${id}l${i}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={shade(c, 0.6)} />
      <stop offset="0.5" stopColor={c} />
      <stop offset="1" stopColor={shade(c, -0.6)} />
    </linearGradient>,
  ))

  const els = [<rect key="bgr" width="400" height="400" fill={`url(#${id}bg)`} />]
  // horizon line + floor
  els.push(<rect key="floor" x="0" y="300" width="400" height="100" fill="#000" opacity="0.12" />)

  const cx = 150 + r() * 100
  const cy = 170 + r() * 40
  const R = 82 + r() * 30
  const ringTilt = -25 + r() * 50
  const hasRing = r() > 0.35
  const main = Math.floor(r() * 3)

  els.push(<ellipse key="shadow" cx={cx} cy="318" rx={R * 1.2} ry="20" fill={`url(#${id}sh)`} />)
  // small floating spheres
  const smalls = 2 + Math.floor(r() * 3)
  for (let i = 0; i < smalls; i++) {
    const sr = 14 + r() * 26
    const sx = 40 + r() * 320
    const sy = 50 + r() * 230
    els.push(<circle key={`sm${i}`} cx={sx} cy={sy} r={sr} fill={`url(#${id}s${(i + 1) % 3})`} />)
  }
  if (hasRing) {
    els.push(<g key="ringback" transform={`rotate(${ringTilt} ${cx} ${cy})`}>
      <path d={`M${cx - R * 1.55} ${cy} A${R * 1.55} ${R * 0.42} 0 0 1 ${cx + R * 1.55} ${cy}`} fill="none" stroke={`url(#${id}l${(main + 1) % 3})`} strokeWidth="18" strokeLinecap="round" />
    </g>)
  }
  if (main === 1) {
    // pill
    els.push(<rect key="pill" x={cx - R * 0.6} y={cy - R * 1.05} width={R * 1.2} height={R * 2.1} rx={R * 0.6} fill={`url(#${id}l0)`} transform={`rotate(${20 + r() * 30} ${cx} ${cy})`} />)
  } else {
    els.push(<circle key="main" cx={cx} cy={cy} r={R} fill={`url(#${id}s0)`} />)
    if (main === 2) els.push(<circle key="hole" cx={cx} cy={cy} r={R * 0.36} fill={bgB} opacity="0.85" />)
  }
  if (hasRing) {
    els.push(<g key="ringfront" transform={`rotate(${ringTilt} ${cx} ${cy})`}>
      <path d={`M${cx - R * 1.55} ${cy} A${R * 1.55} ${R * 0.42} 0 0 0 ${cx + R * 1.55} ${cy}`} fill="none" stroke={`url(#${id}l${(main + 1) % 3})`} strokeWidth="18" strokeLinecap="round" />
    </g>)
  }
  // specular glint
  els.push(<ellipse key="glint" cx={cx - R * 0.35} cy={cy - R * 0.42} rx={R * 0.18} ry={R * 0.1} fill="#fff" opacity="0.7" transform={`rotate(-30 ${cx - R * 0.35} ${cy - R * 0.42})`} />)
  return { bg: bgA, els, defs }
}

const BUILDERS = { abstract, pfp: character, '3d': scene3d }

function NFTArt({ seed, kind, className = '', label }) {
  const k = BUILDERS[kind] ? kind : 'abstract'
  const { bg, els, defs } = useMemo(() => BUILDERS[k](mulberry(seed), `a${k}${seed}`), [seed, k])
  return (
    <svg className={`nft-art ${className}`} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"
      role="img" aria-label={label || 'Artwork'}>
      {defs.length > 0 && <defs>{defs}</defs>}
      <rect width="400" height="400" fill={bg} />
      {els}
    </svg>
  )
}

export default memo(NFTArt)

/** Renders an uploaded image (served by the API) when the item has one, otherwise its generated art. */
export function ItemArt({ nft, className = '' }) {
  if (nft.preview) return <img src={nft.preview} alt={nft.name} className={`nft-art ${className}`} style={{ objectFit: 'cover' }} />
  if (nft.hasImage) return <img src={`${API_BASE_URL}/nfts/${nft.id}/image`} alt={nft.name} loading="lazy" className={`nft-art ${className}`} style={{ objectFit: 'cover' }} />
  return <NFTArt seed={nft.seed} kind={nft.art} label={nft.name} className={className} />
}
