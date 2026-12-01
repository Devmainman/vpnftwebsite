const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = (children) => (props) => <svg {...base} {...props} aria-hidden="true">{children}</svg>

export const Search = I(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>)
export const Heart = I(<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />)
export const Arrow = I(<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>)
export const ArrowUR = I(<><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>)
export const Menu = I(<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h10" /></>)
export const Close = I(<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>)
export const Wallet = I(<><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M16 12.5h2" /><path d="M3 9h15a3 3 0 0 0-3-3H6" /></>)
export const Filter = I(<><path d="M4 6h16" /><path d="M7 12h10" /><path d="M10 18h4" /></>)
export const Grid = I(<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>)
export const Grid9 = I(<>{[4, 10, 16].flatMap((x) => [4, 10, 16].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="4" rx="1" />))}</>)
export const Plus = I(<><path d="M12 5v14" /><path d="M5 12h14" /></>)
export const Minus = I(<path d="M5 12h14" />)
export const Check = I(<path d="m5 12 5 5 9-10" />)
export const Bolt = I(<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />)
export const Clock = I(<><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>)
export const Share = I(<><path d="M12 3v12" /><path d="m7 8 5-5 5 5" /><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></>)
export const Chevron = I(<path d="m6 9 6 6 6-6" />)

export const Verified = (props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" aria-label="Verified" {...props}>
    <path style={{ fill: 'var(--accent)' }} d="M12 1.5l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3.1L2.6 15.8l1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2L12 1.5Z" />
    <path d="m8 12.2 2.7 2.7L16.2 9.3" style={{ stroke: 'var(--on-accent)' }} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Eth = (props) => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M12 2 5 12.2l7 4.1 7-4.1L12 2Zm0 15.7-7-4.1L12 22l7-8.4-7 4.1Z" />
  </svg>
)
