import { useEffect, useState } from 'react'

/** Deterministic PRNG so every NFT always renders the same art. */
export function mulberry(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const pick = (r, arr) => arr[Math.floor(r() * arr.length)]

export const fmt = (n, d = 2) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d })

export const compact = (n) =>
  Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

export const shortAddr = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`

export function randomAddress() {
  const hex = '0123456789abcdef'
  let s = '0x'
  for (let i = 0; i < 40; i++) s += hex[Math.floor(Math.random() * 16)]
  return s
}

/* One shared 1s ticker for every countdown on screen. */
const subs = new Set()
let timer = null
export function useNow() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    subs.add(setNow)
    if (!timer) timer = setInterval(() => { const t = Date.now(); subs.forEach((f) => f(t)) }, 1000)
    return () => {
      subs.delete(setNow)
      if (!subs.size) { clearInterval(timer); timer = null }
    }
  }, [])
  return now
}

export function splitTime(ms) {
  const d = Math.max(0, ms)
  return {
    days: Math.floor(d / 864e5),
    h: Math.floor((d % 864e5) / 36e5),
    m: Math.floor((d % 36e5) / 6e4),
    s: Math.floor((d % 6e4) / 1000),
  }
}

export const pad = (n) => String(n).padStart(2, '0')

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  const t = amt < 0 ? 0 : 255
  const p = Math.abs(amt)
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

export const BRAND = 'VPNFT'
