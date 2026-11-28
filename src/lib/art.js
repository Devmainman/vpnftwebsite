/** Which art style a given seed should render as. Filled in by data.js. */
export const ART_KIND = new Map()

export const registerArt = (seed, kind) => { ART_KIND.set(seed, kind); return seed }

export function shade(hex, amt) {
  // amt > 0 lightens toward white, < 0 darkens toward black
  const n = parseInt(hex.slice(1), 16)
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  const t = amt < 0 ? 0 : 255
  const p = Math.abs(amt)
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}
