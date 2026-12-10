'use client'

import type { Answer } from '@/lib/ask/engine'

const INTENT_LABEL: Record<string, string> = {
  greeting: 'greeting', thanks: 'thanks', bye: 'goodbye', contact: 'contact', location: 'location', languages: 'languages',
  about: 'about me', pitch: 'why hire me', hire: 'roles', experience: 'experience', education: 'education',
  skill_check: 'skill check', skills: 'skills', projects: 'projects', cv: 'CV', engine: 'this chat', search: 'search the content',
}

const fmt = (n: number, d = 2) => n.toFixed(d)

/** Shows how the engine reached a reply: words, synonyms, typo fixes, intent, and the passages it ranked. */
export function AnswerTrace({ answer }: { answer: Answer }) {
  const t = answer.trace
  const maxIntent = Math.max(...t.intents.map((i) => i.score), 1)
  const maxHit = Math.max(...t.hits.map((h) => h.score), 0.001)
  const understood = [
    t.entities.company ? ['Company', t.entities.company === 'fusemachines' ? 'Fusemachines' : 'Sanima Bank'] : null,
    t.entities.tech ? ['Technology', t.entities.tech] : null,
  ].filter(Boolean) as [string, string][]

  return (
    <div className="trace">
      <p className="trace-sum">
        Found in <strong>{t.ms < 1 ? `${fmt(t.ms)} ms` : `${fmt(t.ms, 1)} ms`}</strong> by searching {t.passages} passages and {t.vocabulary.toLocaleString('en')} words, in your browser. Confidence {Math.round(answer.confidence * 100)}%.
      </p>

      <div className="trace-row">
        <h4>Words it matched on</h4>
        <ul className="trace-chips">
          {t.tokens.length ? t.tokens.map((k, i) => (
            <li key={i} className={k.note ? 'is-fixed' : undefined}>
              {k.surface}{k.stem !== k.surface ? <span> → {k.stem}</span> : null}{k.note ? <em> {k.note}</em> : null}
            </li>
          )) : <li>none, only small talk</li>}
        </ul>
        {t.expansions.length ? (
          <>
            <h4>Also searched for</h4>
            <ul className="trace-chips trace-chips--soft">
              {t.expansions.slice(0, 12).map((x, i) => (
                <li key={i} title={`from “${x.from}”, weight ${x.weight}`}>
                  {x.term.startsWith('~') ? <>the idea of <b>{x.term.slice(1)}</b></> : x.term}
                  <span> {x.via === 'concept' ? 'synonym' : x.via === 'prefix' ? 'completion' : 'typo fix'}</span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      <div className="trace-row">
        <h4>What it thinks you’re asking</h4>
        <ul className="trace-bars">
          {t.intents.map((i) => (
            <li key={i.intent}>
              <span>{INTENT_LABEL[i.intent] ?? i.intent}</span>
              <span className="trace-bar"><span style={{ width: `${(i.score / maxIntent) * 100}%` }} /></span>
              <span className="trace-num">{fmt(i.score, 1)}</span>
            </li>
          ))}
        </ul>
        {understood.length || t.carried.length ? (
          <dl className="trace-kv">
            {understood.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            {t.carried.length ? <div><dt>Kept from your last message</dt><dd>{t.carried.join(', ')}</dd></div> : null}
          </dl>
        ) : null}
      </div>

      {t.hits.length ? (
        <div className="trace-row">
          <h4>Best-ranked passages</h4>
          <ol className="trace-hits">
            {t.hits.map((h) => (
              <li key={h.id}>
                <span className="trace-hit-title">{h.title}</span>
                <span className="trace-bar"><span style={{ width: `${(h.score / maxHit) * 100}%` }} /></span>
                <span className="trace-num">{fmt(h.score)}</span>
                <span className="trace-parts">
                  BM25F {fmt(h.parts.bm25)}, words covered {Math.round(h.parts.coverage * 100)}%, closeness {Math.round(h.parts.proximity * 100)}%, boost ×{fmt(h.parts.prior)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <p className="trace-note">
        {answer.kind === 'direct' ? 'Built from the same data the site uses, so it matches the pages exactly.' : answer.kind === 'passages' ? 'Made of the best-matching sentences, quoted from the sources above.' : answer.kind === 'unsure' ? 'Confidence was too low, so it didn’t guess.' : 'Small talk, answered without searching.'}
        {' '}The reply is written out word by word for readability; it is retrieved, not generated.
      </p>
    </div>
  )
}
