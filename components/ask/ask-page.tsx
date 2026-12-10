'use client'

import { useEffect, useState } from 'react'
import { Chat, loadAsk } from './ask'

/** The /ask page: a full-size chat that reads ?q= so a conversation can start from a link. */
export function AskPageClient() {
  const [request, setRequest] = useState<{ q: string; n: number } | undefined>()
  const [stats, setStats] = useState<{ passages: number; vocabulary: number } | null>(null)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) setRequest({ q: q.slice(0, 300), n: 1 })
    loadAsk().then((e) => setStats(e.stats)).catch(() => {})
  }, [])

  return (
    <div className="ask-page-grid">
      <Chat request={request} embedded />
      <aside className="ask-how-it-works" aria-labelledby="hiw-title">
        <h2 id="hiw-title">How it works</h2>
        <p>No server, no API and no language model. I wrote the engine in TypeScript, and this site’s content ships inside the page.</p>
        <ol className="ask-steps">
          <li><div><strong>Clean up the words</strong><span>Lowercase, accents removed, “next.js” and “fast api” joined.</span></div></li>
          <li><div><strong>Stem and expand</strong><span>“worked” and “internship” reach experience; “embeddings” and “vector” reach retrieval.</span></div></li>
          <li><div><strong>Fix typos</strong><span>Unknown words are matched to the closest word in the content, within one or two letters.</span></div></li>
          <li><div><strong>Rank passages</strong><span>BM25F across titles, tags and text, plus a bonus when your words sit close together.</span></div></li>
          <li><div><strong>Work out the question</strong><span>Skill check, experience, a project detail and more, remembering the topic of your last message.</span></div></li>
          <li><div><strong>Reply and cite</strong><span>Answers from the site’s own data or its best sentences, with sources. If it isn’t sure, it says so.</span></div></li>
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
