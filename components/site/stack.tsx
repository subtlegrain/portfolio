'use client'

/** Pick a skill and see where I used it. */
import { useState } from 'react'

export type Use = { id: string; title: string; where: string; what: string; skills: string[] }

export function StackExplorer({ skills, uses }: { skills: string[]; uses: Use[] }) {
  const [pick, setPick] = useState<string | null>(null)
  const count = (s: string) => uses.filter((u) => u.skills.includes(s)).length
  return (
    <div className="stack-grid">
      <div>
        <div className="chips" role="group" aria-label="Skills">
          {skills.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              aria-pressed={pick === s}
              onClick={() => setPick(pick === s ? null : s)}
              onPointerEnter={() => setPick(s)}
            >
              {s}<small>{count(s)}</small>
            </button>
          ))}
        </div>
        <p className="stack-hint">{pick ? `${pick}: used in ${count(pick)} of these.` : 'Point at a skill to see where I used it.'}</p>
      </div>
      <div className="uses" aria-live="polite">
        {uses.map((u) => {
          const hit = pick ? u.skills.includes(pick) : false
          return (
            <article key={u.id} className="use" data-hit={hit} data-dim={pick ? !hit : false}>
              <h3>{u.title}</h3>
              <span className="pill">{u.where}</span>
              <p>{u.what}</p>
            </article>
          )
        })}
      </div>
    </div>
  )
}
