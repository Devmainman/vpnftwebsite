import { useNow, splitTime, pad } from '../lib/util'

export default function Countdown({ to, variant = 'inline' }) {
  const now = useNow()
  const left = to - now
  const { days, h, m, s } = splitTime(left)

  if (left <= 0) return <span className="cd-ended">Ended</span>

  if (variant === 'blocks') {
    const parts = [['Days', days], ['Hrs', h], ['Min', m], ['Sec', s]]
    return (
      <div className="cd-blocks">
        {parts.map(([l, v]) => (
          <div key={l} className="cd-block"><strong className="mono">{pad(v)}</strong><span>{l}</span></div>
        ))}
      </div>
    )
  }

  const hours = days * 24 + h
  return <span className="mono">{pad(hours)}h {pad(m)}m {pad(s)}s</span>
}
