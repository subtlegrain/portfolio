import type { Metadata } from 'next'
import { AskPageClient } from '@/components/ask/ask-page'
import { EvalTable } from '@/components/site/eval-table'
import { Ink } from '@/components/site/ink'
import { SiteFrame } from '@/components/studio/site-frame'
import { runEval } from '@/lib/ask/eval'

export const metadata: Metadata = {
  title: 'Ask, a retrieval engine',
  description: 'A search-and-answer engine written from scratch that runs in the browser: BM25F ranking, typo correction, intent detection, cited answers and a build-time evaluation suite.',
  alternates: { canonical: '/work/ask' },
}

const stages = [
  ['Normalise', 'lowercase, accents, “next.js” and “fast api” joined'],
  ['Stem', 'a light suffix stemmer, so forms of a word meet'],
  ['Correct', 'unknown words matched within one or two edits'],
  ['Expand', 'concept links at lower weight: “vector” reaches retrieval'],
  ['Rank', 'BM25F over title, tags and text, plus a proximity bonus'],
  ['Decide', 'intent scores pick a direct answer or the best sentences'],
  ['Cite', 'sources, follow-ups, and “not sure” below the bar'],
]

const limits = [
  { t: 'It cannot paraphrase', p: 'Answers are sentences from the site. That is why it can’t make things up, and also why some replies read stiffly.' },
  { t: 'Synonyms are hand-made', p: 'The concept links are a small list I maintain. Embeddings would generalise better, at the cost of a model download.' },
  { t: 'It only knows this site', p: 'By design. Off-topic questions get an honest “I don’t know” and a way to email me, which the evaluation checks.' },
]

export default function AskWorkPage() {
  const ev = runEval()
  const pct = Math.round((100 * ev.metrics.reduce((a, m) => a + m.ok, 0)) / ev.metrics.reduce((a, m) => a + m.n, 0))
  return (
    <SiteFrame active="/#work">
      <section className="page-hero" data-blue-hero>
        <Ink />
        <div className="wrap">
          <p className="crumbs"><a className="ul" href="/#work">Work</a><span aria-hidden="true">/</span><span>Ask engine</span></p>
          <h1>A chat that can’t make things up</h1>
          <p>I wrote a retrieval and answering engine from scratch in TypeScript. It runs in your browser, with no server and no language model, answers only from this site and says when it isn’t sure. Try it below.</p>
          <div className="hero-facts"><span>This site, 2026</span><span>TypeScript · information retrieval</span><span>0 server calls</span></div>
        </div>
      </section>

      <section className="wrap band">
        <div className="facts-row">
          <div className="rv"><b className="num" data-count={pct} data-suffix="%">{pct}%</b><span>of evaluation checks passed</span></div>
          <div className="rv"><b className="num" data-count={ev.questions}>{ev.questions}</b><span>test questions, run on every build</span></div>
          <div className="rv"><b className="num">{ev.medianMs.toFixed(2)} ms</b><span>median answer, p95 {ev.p95Ms.toFixed(1)} ms</span></div>
          <div className="rv"><b className="num" data-count={ev.passages}>{ev.passages}</b><span>passages it can cite</span></div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 'clamp(56px, 8vw, 128px)' }}>
        <AskPageClient />
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="sec-head rv"><h2>The pipeline</h2><p>Seven steps between your words and a cited answer, all in under a few milliseconds.</p></div>
        <div className="arch rv-scale" style={{ padding: 0, background: 'none' }}>
          <ol className="route" style={{ position: 'relative', inset: 'auto', borderRadius: 'var(--r)' }}>
            {stages.map(([t, d], i) => (<li key={t} className={i === 4 ? 'hot' : undefined} style={{ '--i': i } as React.CSSProperties}><span><b>{t}</b>: {d}</span><small>{String(i + 1).padStart(2, '0')}</small></li>))}
          </ol>
        </div>
      </section>

      <section className="evals band">
        <div className="wrap">
          <div className="sec-head rv"><h2>How it is graded</h2><p>The same suite that fails the build, run when this page was built.</p></div>
          <div className="eval-grid">
            <EvalTable ev={ev} />
            <div className="eval-side">
              <div className="stat-big rv"><b className="num">{ev.medianMs.toFixed(2)} ms</b><span>median time to answer, with the index built in {ev.buildMs.toFixed(1)} ms</span></div>
              <div className="stat-big rv"><b className="num" data-count={ev.vocabulary}>{ev.vocabulary}</b><span>words in its vocabulary</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <div className="sec-head rv"><h2>Limits, on purpose</h2><p>What I traded away for an engine that never invents a fact.</p></div>
        <div className="broke">
          {limits.map((l) => (<div key={l.t} className="rv" style={{ borderColor: 'var(--blue)', background: 'var(--tint)' }}><h3>{l.t}</h3><p>{l.p}</p></div>))}
        </div>
        <div className="actions" style={{ marginTop: 40 }}>
          <a className="btn btn-blue" href="/#how" data-magnetic>Watch one question go through it <span className="arr">→</span></a>
          <a className="btn" href="/#work" data-magnetic>Back to work</a>
        </div>
      </section>
    </SiteFrame>
  )
}
