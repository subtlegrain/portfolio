/**
 * "How Ask answers": one real question, followed through the engine in four
 * scroll steps. Everything shown is the engine's own trace for that question,
 * computed when the site is built. The sticky panel changes as each step
 * reaches the middle of the screen (StoryObserver).
 */
import { createEngine } from '@/lib/ask/engine'
import { StoryObserver } from './story-observer'

const QUESTION = 'how does cgs combine dense and sparse serch'

export function Story() {
  const engine = createEngine()
  const { answer } = engine.ask(QUESTION, {})
  const t = answer.trace
  const hits = t.hits.slice(0, 6)
  const top = hits[0]?.score || 1
  const src = answer.sources[0]
  const sentence = answer.text.split(/(?<=\.)\s/).slice(0, 2).join(' ')

  const steps = [
    { n: '01', title: 'Read the question', body: 'Lowercase, strip accents, drop filler words, then stem what is left, so “combining” and “combine” meet. Words it doesn’t know are matched to the nearest word it does.' },
    { n: '02', title: 'Correct and expand', body: 'A typo costs less than a wrong answer: “serch” is read as “search”. Each term also pulls in related concepts at a lower weight, so a question about search can reach passages about retrieval.' },
    { n: '03', title: `Rank ${t.passages} passages`, body: 'BM25F scores every passage across its title, tags and text, with a bonus when the question’s words sit close together. The winner here is clear: no second guess needed.' },
    { n: '04', title: 'Answer and cite', body: 'The reply is built from the best sentences of the top passage, never generated, and it always says where it came from. Below the confidence bar it says it isn’t sure.' },
  ]

  return (
    <section className="story" id="how" data-paper aria-labelledby="story-title" data-step="1">
      <div className="wrap">
        <div className="sec-head build">
          <h2 id="story-title">How it thinks</h2>
          <p>One real question, followed through this site’s engine. Scroll; every number is from its trace.</p>
        </div>
        <div className="story-grid">
          <ol className="story-steps">
            {steps.map((s, i) => (
              <li key={s.n} className="story-step" data-n={i + 1}>
                <span className="story-n">{s.n} / 04</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="story-stage" aria-label={`The question “${QUESTION}” moving through the engine`}>
            <div className="story-q"><span aria-hidden="true">&gt;</span> {QUESTION.split(' ').map((w, i) => (<span key={i} className={w === 'serch' ? 'typo' : undefined}>{w} </span>))}</div>

            <div className="layer" data-l="1">
              <p className="layer-label">Tokens, then stems</p>
              <ul className="tokens">
                {t.tokens.map((k) => (
                  <li key={k.surface} className={k.note ? 'fixed' : undefined}><span>{k.surface}</span><b>{k.stem}</b></li>
                ))}
              </ul>
              <p className="layer-foot">“how”, “does” and “and” carry no meaning here, so they are dropped.</p>
            </div>

            <div className="layer" data-l="2">
              <p className="layer-label">Corrections and expansions</p>
              <ul className="expand">
                {t.expansions.map((x) => (
                  <li key={x.term + x.from}><span>{x.from}</span><i aria-hidden="true">→</i><b>{x.term.replace(/^~/, '')}</b><em>{x.via}, ×{x.weight}</em></li>
                ))}
              </ul>
              <p className="layer-foot">Detected intent: <b>{t.intents[0]?.intent ?? 'search'}</b>. Query terms: {t.tokens.length + t.expansions.length}.</p>
            </div>

            <div className="layer" data-l="3">
              <p className="layer-label">BM25F scores, top {hits.length} of {t.passages}</p>
              <ul className="scores">
                {hits.map((h, i) => (
                  <li key={h.id} className={i === 0 ? 'win' : undefined}>
                    <span>{h.title.split(' › ').pop()}</span>
                    <span className="sbar"><i style={{ '--w': `${(h.score / top) * 100}%`, '--d': `${i * 90}ms` } as React.CSSProperties} /></span>
                    <em>{h.score.toFixed(2)}</em>
                  </li>
                ))}
              </ul>
            </div>

            <div className="layer" data-l="4">
              <p className="layer-label">Reply, with its source</p>
              <blockquote className="reply">{sentence}</blockquote>
              <p className="layer-foot">{src ? <>Source: <b>{src.title}{src.section ? ` › ${src.section}` : ''}</b>. </> : null}Confidence {answer.confidence.toFixed(2)}. Built in your browser, no model.</p>
            </div>

            <div className="story-dots" aria-hidden="true">{[1, 2, 3, 4].map((d) => <i key={d} data-d={d} />)}</div>
          </div>
        </div>
      </div>
      <StoryObserver />
    </section>
  )
}
