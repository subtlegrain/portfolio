import type { EvalResult } from '@/lib/ask/eval'

/** The Ask engine's evaluation as a table of bars. */
export function EvalTable({ ev }: { ev: EvalResult }) {
  return (
    <div className="eval-table rv" role="table" aria-label="Ask engine evaluation">
      {ev.metrics.map((m) => (
        <div className="eval-row" role="row" key={m.label}>
          <span role="cell">{m.label}</span>
          <span className="eval-bar" role="presentation"><i style={{ '--w': `${(100 * m.ok) / m.n}%` } as React.CSSProperties} /></span>
          <em role="cell">{((100 * m.ok) / m.n).toFixed(0)}%<small>{m.ok}/{m.n}</small></em>
        </div>
      ))}
      <p className="eval-note">Checks include intent, the source it cites, facts the reply must contain and claims it must never make (it may not say yes to Django or Kubernetes). The build fails below the bar: <code>pnpm ask:eval</code>.</p>
    </div>
  )
}
