import { mulberry, pick } from './lib/util'
import { registerArt } from './lib/art'

export const BRAND = 'VPNFT'

const r = mulberry(20261128)
const round = (n, d = 3) => +n.toFixed(d)

export const CHAINS = ['All', 'Ethereum', 'Base', 'Polygon', 'Arbitrum', 'Solana']

const ART_BY_CATEGORY = { PFPs: 'pfp', Gaming: 'pfp', Art: '3d', Music: '3d', 'Virtual Worlds': '3d', Generative: 'abstract', Photography: 'abstract' }

export const CATEGORIES = ['Art', 'Generative', 'PFPs', 'Gaming', 'Photography', 'Music', 'Virtual Worlds']

const CREATOR_NAMES = [
  'Mira Vale', 'Kofi Ansah', 'Juno Park', 'Ari Solis', 'Theo Brandt', 'Lena Okafor',
  'Rui Tanaka', 'Sasha Ivers', 'Noor Haddad', 'Elio Marchetti', 'Yara Quinn', 'Dex Moreau',
]

export const creators = CREATOR_NAMES.map((name, i) => ({
  id: String(i + 1),
  name,
  handle: '@' + name.toLowerCase().replace(/\s+/g, '.'),
  seed: registerArt(1000 + i * 37, 'pfp'),
  verified: r() > 0.3,
  volume: round(r() * 900 + 40, 1),
  followers: Math.floor(r() * 48000 + 1200),
  items: Math.floor(r() * 240 + 12),
}))

const COLLS = [
  ['Acid Bloom', 'Generative'], ['Neon Monks', 'PFPs'], ['Citrus Cartel', 'PFPs'],
  ['Void Walkers', 'Gaming'], ['Lemonade Labs', 'Art'], ['Glitch Saints', 'Art'],
  ['Solar Drift', 'Photography'], ['Zest Protocol', 'Generative'], ['Night Orchard', 'Art'],
  ['Hyper Peel', 'Music'], ['Static Bloom', 'Virtual Worlds'], ['Kinetic Ghosts', 'Gaming'],
]

export const collections = COLLS.map(([name, category], i) => {
  const floor = round(r() * 2.4 + 0.04)
  return {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    category,
    chain: CHAINS[1 + (i % (CHAINS.length - 1))],
    art: ART_BY_CATEGORY[category],
    seed: registerArt(500 + i * 91, ART_BY_CATEGORY[category]),
    creatorId: String((i % creators.length) + 1),
    verified: r() > 0.25,
    floor,
    volume: round(floor * (r() * 4000 + 600), 1),
    items: Math.floor(r() * 9000 + 1000),
    owners: Math.floor(r() * 4000 + 400),
    listed: round(r() * 14 + 1, 1),
    description: `${name} is a ${category.toLowerCase()} series exploring texture, signal and colour — every piece is generated on-chain and shaped by its collector community.`,
  }
})

export const collectionById = Object.fromEntries(collections.map((c) => [c.id, c]))
export const creatorById = Object.fromEntries(creators.map((c) => [c.id, c]))

const TRAITS = {
  Background: ['Lemon', 'Obsidian', 'Fog', 'Acid', 'Ultraviolet', 'Chrome'],
  Form: ['Orb', 'Ring', 'Lattice', 'Wave', 'Sun', 'Shard'],
  Aura: ['Calm', 'Static', 'Radiant', 'Hollow', 'Electric'],
  Texture: ['Matte', 'Gloss', 'Grain', 'Liquid'],
  Edition: ['Genesis', 'Second Wave', 'Artist Proof'],
}

const NOW = Date.now()

export const nfts = Array.from({ length: 60 }, (_, i) => {
  const c = collections[i % collections.length]
  const roll = r()
  const status = roll < 0.34 ? 'auction' : roll < 0.82 ? 'buy' : 'new'
  const price = round(c.floor * (0.9 + r() * 2.6))
  return {
    id: String(i + 1),
    name: `${c.name.split(' ')[0]} #${Math.floor(r() * 9000) + 100}`,
    collectionId: c.id,
    category: c.category,
    art: c.art,
    seed: registerArt(7000 + i * 131, c.art),
    price,
    lastSale: round(price * (0.6 + r() * 0.6)),
    likes: Math.floor(r() * 900 + 4),
    creatorId: c.creatorId,
    ownerId: String(Math.floor(r() * creators.length) + 1),
    status,
    listedAt: NOW - Math.floor(r() * 7 * 864e5),
    endsAt: NOW + Math.floor(r() * 30 * 36e5 + 20 * 6e4),
    bids: Math.floor(r() * 24),
    traits: Object.entries(TRAITS).map(([type, values]) => ({
      type,
      value: pick(r, values),
      rarity: round(r() * 28 + 1, 1),
    })),
    history: Array.from({ length: 14 }, () => round(price * (0.5 + r() * 0.8))),
  }
})

export const nftById = Object.fromEntries(nfts.map((n) => [n.id, n]))

/** Ranking data for a given time window — deterministic per window. */
export function getRanking(window) {
  const rr = mulberry(window.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 7, 13))
  const mult = { '1h': 0.04, '6h': 0.2, '24h': 1, '7d': 6.5 }[window]
  return collections
    .map((c) => ({
      ...c,
      windowVolume: round(c.volume * mult * (0.4 + rr()), 1),
      change: round((rr() - 0.4) * 80, 1),
      floorNow: round(c.floor * (0.85 + rr() * 0.3)),
    }))
    .sort((a, b) => b.windowVolume - a.windowVolume)
}

export const DROP = {
  name: 'Zest Genesis',
  supply: 10000,
  minted: 6842,
  price: 0.045,
  maxPerWallet: 5,
  previewSeeds: [9101, 9233, 9377, 9419, 9551, 9683].map((s) => registerArt(s, 'pfp')),
  phases: [
    { name: 'Allowlist', price: 0.035, status: 'ended', note: '1,500 wallets · 2 per wallet' },
    { name: 'Public', price: 0.045, status: 'live', note: 'Open to all · 5 per wallet' },
    { name: 'Reveal', price: null, status: 'upcoming', note: '48h after sell-out' },
  ],
  endsAt: NOW + 2 * 864e5 + 5 * 36e5 + 17 * 6e4,
}

/** Collection for any item, including ones the user created without a catalogue collection. */
export const collectionOf = (nft) =>
  collectionById[nft.collectionId] || { id: null, name: nft.collectionName || 'Unlisted', verified: false }

/** Seven-point floor trend for sparklines. */
export function trendFor(seed, up) {
  const rr = mulberry(seed * 7 + 3)
  let v = 50
  return Array.from({ length: 7 }, (_, i) => (v += (rr() - (up ? 0.38 : 0.62)) * 18 + (i ? 0 : 0)))
}
