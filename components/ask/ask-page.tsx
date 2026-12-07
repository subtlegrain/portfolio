'use client'

import { useEffect, useState } from 'react'
import { AskPanel, loadAsk } from './ask'

type Audience = 'clients' | 'employers'

/** The /ask page's panel: reads ?q= and ?for= so an answer can be shared as a link. */
export function AskPageClient() {
  const [audience, setAudience] = useState<Audience>('clients')
  const [request, setRequest] = useState<{ q: string; n: number } | undefined>()
  const [stats, setStats] = useState<{ passages: number; vocabulary: number; buildMs: number } | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('for') === 'employers') setAudience('employers')
    const q = params.get('q')
    if (q) setRequest({ q: q.slice(0, 300), n: 1 })
    loadAsk().then(({ engine }) => setStats(engine.stats)).catch(() => {})
  }, [])

  return (
    <div className="ask-page-grid">
      <AskPanel audience={audience} onAudience={setAudience} request={request} embedded />
      <aside className="ask-how-it-works" aria-labelledby="hiw-title">
        <h2 id="hiw-title">How it works</h2>
        <p>No server, no API and no language model. I wrote the engine in TypeScript, and the site’s content ships inside the page.</p>
        <ol className="ask-steps">
          <li><div><strong>Clean up the words</strong><span>Lowercase, accents removed, “next.js” and “e-sewa” joined, Devanagari digits read.</span></div></li>
          <li><div><strong>Stem and expand</strong><span>“prices” and “pricing” match “price”. “Cost”, “kati” and “मूल्य” count as the same idea.</span></div></li>
          <li><div><strong>Fix typos</strong><span>Words it doesn’t know are matched to the closest word in the content, within one or two letters.</span></div></li>
          <li><div><strong>Rank passages</strong><span>BM25F across titles, tags and text, plus a bonus when your words sit close together.</span></div></li>
          <li><div><strong>Work out the question</strong><span>Price, timeline, skill check and more, with the package, business type, company or budget you mentioned.</span></div></li>
          <li><div><strong>Answer and cite</strong><span>Exact answers from the site’s own data, or the best sentences with links to their pages. If it isn’t sure, it says so.</span></div></li>
        </ol>
        <dl className="ask-stats">
          <div><dt>Passages</dt><dd>{stats ? stats.passages : '…'}</dd></div>
          <div><dt>Words known</dt><dd>{stats ? stats.vocabulary.toLocaleString('en') : '…'}</dd></div>
          <div><dt>Server calls</dt><dd>0</dd></div>
        </dl>
      </aside>
    </div>
  )
}
