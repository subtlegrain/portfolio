import { CopyEmail, LocalTime } from '@/components/site/contact'
import { EvalTable } from '@/components/site/eval-table'
import { OpenAgent } from '@/components/site/agent'
import { Field } from '@/components/site/field'
import { Ink } from '@/components/site/ink'
import { Rail } from '@/components/site/motion'
import { Story } from '@/components/site/story'
import { StackExplorer, type Use } from '@/components/site/stack'
import { createEngine } from '@/lib/ask/engine'
import { runEval } from '@/lib/ask/eval'
import { buildMap } from '@/lib/ask/map'
import { formatDate, getPosts } from '@/lib/blog'
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'
import { SiteFrame } from './site-frame'

/** Hotel PMS test counts from its last full run (11 Dec 2026). */
const PMS = { unit: 277, db: 286, live: 8, migrations: 18 }

const cgsStages = [
  ['Instructor brief and PDFs', 'input'],
  ['Docling ingest, ~512-token chunks', 'ingest'],
  ['Hybrid retrieval, RRF k = 60', 'retrieve'],
  ['LangGraph plan and write', 'generate'],
  ['Schema validation and review', 'check'],
  ['TipTap content to the LMS', 'output'],
] as const

const skills = ['Python', 'FastAPI', 'LangGraph', 'RAG', 'pgvector', 'PostgreSQL', 'TypeScript', 'Next.js', 'Evaluation', 'Docker', 'Security']
const uses: Use[] = [
  { id: 'cgs', title: 'Content Generation System', where: 'Fusemachines', what: 'Backend and AI workflow engineering on a course-generation system.', skills: ['Python', 'FastAPI', 'LangGraph', 'RAG', 'pgvector', 'PostgreSQL', 'Docker'] },
  { id: 'pms', title: 'Hotel PMS for Nepal', where: 'Personal', what: 'Multi-tenant hotel system with row-level security and an append-only ledger.', skills: ['TypeScript', 'Next.js', 'PostgreSQL', 'Docker', 'Security', 'Evaluation'] },
  { id: 'ask', title: 'Ask engine', where: 'This site', what: 'Retrieval and answering engine with a build-time evaluation suite.', skills: ['TypeScript', 'Next.js', 'RAG', 'Evaluation'] },
  { id: 'cover', title: 'Cover-letter generator', where: 'Sanima Bank', what: 'PDF CV plus job description in, a tailored letter out, on the Gemini API.', skills: ['Python'] },
]

export function AiProfile() {
  const map = buildMap()
  const ev = runEval()
  const posts = getPosts().slice(0, 3)
  const allPct = Math.round((100 * ev.metrics.reduce((a, m) => a + m.ok, 0)) / ev.metrics.reduce((a, m) => a + m.n, 0))
  const rankAns = createEngine().ask('Do you know LangGraph?', {}).answer
  const rTop = rankAns.trace.hits[0]?.score || 1
  const rank = rankAns.trace.hits.slice(0, 4).map((h) => ({ title: h.title.split(' › ').pop() ?? h.title, score: h.score, pct: Math.round((h.score / rTop) * 100) }))

  const ticker = [
    [`${allPct}%`, `of ${ev.questions} eval questions passed`],
    [`${ev.medianMs.toFixed(2)} ms`, 'median answer time'],
    [String(PMS.unit + PMS.db), 'tests on the Hotel PMS'],
    ['0', 'servers behind the chat'],
    ['768', 'dimension embeddings in CGS'],
    [String(ev.passages), 'passages the chat can cite'],
    ['RLS', 'forced on every hotel table'],
  ]

  return (
    <SiteFrame>
      <section className="hero" id="intro" data-blue-hero aria-labelledby="hero-title">
        <Ink />
        <Field map={map} />
        <div className="wrap hero-in">
          <div className="hero-top fade-in">
            <span className="status">Open to junior AI and backend roles</span>
            <span className="hero-hint">Drag the map · it lights up what my agent reads</span>
          </div>
          <div className="hero-main">
            <h1 id="hero-title" className="lines">
              <span className="line"><span style={{ '--i': 0 } as React.CSSProperties}>I build AI</span></span>
              <span className="line"><span style={{ '--i': 1 } as React.CSSProperties}>that <em>shows</em></span></span>
              <span className="line"><span style={{ '--i': 2 } as React.CSSProperties}><em>its work.</em></span></span>
            </h1>
            <p className="hero-lede fade-in">I’m Sudip Khatri, an AI engineer in Kathmandu. I build LLM applications, retrieval and the backend systems that keep them honest. Every point in the map is something this site knows.</p>
            <div className="actions fade-in">
              <a className="btn btn-lime" href="#work" data-magnetic>See my work <span className="arr">↓</span></a>
              <OpenAgent className="btn">Ask my agent</OpenAgent>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Numbers from my work">
        <div className="ticker-track">
          {[0, 1].map((k) => ticker.map(([b, s]) => (
            <span className="ticker-item" key={`${k}-${s}`} aria-hidden={k === 1 ? true : undefined}><b>{b}</b>{s}</span>
          )))}
        </div>
      </div>

      <section className="wrap band" id="work" aria-labelledby="work-title">
        <div className="sec-head rv">
          <h2 id="work-title">Selected work</h2>
          <p>Three systems, each with numbers I can defend and a write-up of what broke.</p>
        </div>
        <div className="projects stack-cards">
          <a className="pcard stackcard" href="/about" data-tilt data-cursor="Read" aria-labelledby="cgs-title" style={{ '--k': 0 } as React.CSSProperties}>
            <div className="pcard-media">
              <div className="route" aria-hidden="true">
                <ol>
                  {cgsStages.map(([label, tag], i) => (
                    <li key={label} className={i === 2 ? 'hot' : undefined} style={{ '--i': i } as React.CSSProperties}>{label}<small>{tag}</small></li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="pcard-body">
              <div className="pcard-top"><span>Fusemachines Nepal, 2026</span><span className="pill">Team system</span></div>
              <h3 id="cgs-title">Content Generation System</h3>
              <p>An asynchronous backend that turns an instructor’s brief and reference PDFs into structured course content: LangGraph workflows, hybrid retrieval and schema-validated generation. I contributed to backend and AI workflow engineering.</p>
              <div className="metrics">
                <div className="metric"><b>768</b><span>dimension embeddings, HNSW index</span></div>
                <div className="metric"><b>k = 60</b><span>reciprocal rank fusion</span></div>
                <div className="metric"><b>6</b><span>stages, brief to LMS</span></div>
              </div>
              <span className="go-link">Read the case study <span className="arr">→</span></span>
            </div>
          </a>

          <a className="pcard stackcard" href="/work/hotel-pms" data-tilt data-cursor="Open" aria-labelledby="pms-title" style={{ '--k': 1 } as React.CSSProperties}>
            <div className="pcard-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blog/hotel-pms/check-in-to-check-out.gif" alt="Checking a guest in, taking payment and checking another guest out" width={960} height={600} loading="lazy" />
            </div>
            <div className="pcard-body">
              <div className="pcard-top"><span>Personal, 2026</span><span className="pill">Paused</span></div>
              <h3 id="pms-title">Hotel PMS for Nepal</h3>
              <p>Multi-tenant hotel software with row-level security per hotel, an append-only ledger in paisa and encrypted passport data.</p>
              <div className="metrics">
                <div className="metric"><b className="num" data-count={PMS.unit + PMS.db}>{PMS.unit + PMS.db}</b><span>unit and database tests</span></div>
                <div className="metric"><b className="num" data-count={PMS.migrations}>{PMS.migrations}</b><span>SQL migrations</span></div>
                <div className="metric"><b>0</b><span>double bookings: a DB constraint</span></div>
              </div>
              <span className="go-link">See how it’s built <span className="arr">→</span></span>
            </div>
          </a>

          <a className="pcard stackcard" href="/work/ask" data-tilt data-cursor="Open" aria-labelledby="ask-title" style={{ '--k': 2 } as React.CSSProperties}>
            <div className="pcard-media">
              <div className="rank" aria-hidden="true">
                <p className="rank-q">Do you know LangGraph?</p>
                {rank.map((h, i) => (
                  <div className={i === 0 ? 'rank-row top' : 'rank-row'} key={h.title + i}>
                    <span>{h.title}</span>
                    <span className="rank-bar"><i style={{ '--w': `${h.pct}%` } as React.CSSProperties} /></span>
                    <em>{h.score.toFixed(2)}</em>
                  </div>
                ))}
                <p className="rank-foot">BM25F scores from this build</p>
              </div>
            </div>
            <div className="pcard-body">
              <div className="pcard-top"><span>This site, 2026</span><span className="pill live">Live</span></div>
              <h3 id="ask-title">Ask, a retrieval engine</h3>
              <p>A search-and-answer engine written from scratch that runs in your browser. No model, so it cites or admits it doesn’t know.</p>
              <div className="metrics">
                <div className="metric"><b className="num" data-count={allPct} data-suffix="%">{allPct}%</b><span>eval checks passed</span></div>
                <div className="metric"><b className="num">{ev.medianMs.toFixed(2)}</b><span>ms median answer</span></div>
                <div className="metric"><b className="num" data-count={ev.questions}>{ev.questions}</b><span>test questions</span></div>
              </div>
              <span className="go-link">Read the engineering notes <span className="arr">→</span></span>
            </div>
          </a>
        </div>
        <div className="small-work">
          <div className="mini rv">
            <h3>Cover-letter generator</h3>
            <p>Sanima Bank, 2026. Reads a PDF CV and a job description and drafts a letter for that job with the Gemini API.</p>
          </div>
          <a className="mini rv" href={GITHUB} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
            <h3>More on GitHub <span aria-hidden="true">↗</span></h3>
            <p>Experiments, this site’s source and the smaller things in between.</p>
          </a>
        </div>
      </section>

      <Story />

      <section className="evals band" id="evals" aria-labelledby="evals-title">
        <div className="wrap">
          <div className="sec-head rv">
            <h2 id="evals-title">I measure before I claim</h2>
            <p>The chat on this site is graded on {ev.questions} questions a hiring team might ask. These numbers come from that test, run when this page was built.</p>
          </div>
          <div className="eval-grid">
            <EvalTable ev={ev} />
            <div className="eval-side">
              <div className="stat-big rv"><b className="num">{ev.medianMs.toFixed(2)} ms</b><span>median time to answer, p95 {ev.p95Ms.toFixed(1)} ms, with no server</span></div>
              <div className="stat-big rv"><b className="num" data-count={ev.vocabulary}>{ev.vocabulary}</b><span>words it knows, across {ev.passages} passages it can cite</span></div>
            </div>
          </div>
          <div className="test-strip">
            <div className="rv"><b className="num" data-count={PMS.unit}>{PMS.unit}</b><span>Hotel PMS unit tests</span></div>
            <div className="rv"><b className="num" data-count={PMS.db}>{PMS.db}</b><span>real-PostgreSQL tests, cross-hotel included</span></div>
            <div className="rv"><b className="num" data-count={PMS.live}>{PMS.live}</b><span>production-mode server and browser tests</span></div>
            <div className="rv"><b>1 review</b><span>by an independent agent on every change</span></div>
          </div>
        </div>
      </section>

      <section className="wrap band" id="experience" aria-labelledby="xp-title">
        <div className="xp">
          <div className="xp-side">
            <h2 id="xp-title" className="rv">Experience</h2>
            <p className="rv">Two internships, one serious side project and a degree, each with a link to the work.</p>
            <div className="actions rv">
              <a className="btn btn-blue" href={CV_URL} target="_blank" rel="noreferrer" data-magnetic>Download CV <span className="arr">↓</span></a>
            </div>
          </div>
          <ol className="tl">
            <li className="rv">
              <time>Aug–Nov 2026</time>
              <h3>AI Engineering Intern, Fusemachines Nepal</h3>
              <p>Backend and AI workflow engineering on the Content Generation System.</p>
              <ul>
                <li>Python and FastAPI services, LangGraph workflows with PostgreSQL checkpoints</li>
                <li>Structured generation and validation; document ingestion and hybrid retrieval</li>
                <li>Integration with LMS authoring. <a className="ul" href="/about">Case study</a></li>
              </ul>
            </li>
            <li className="rv">
              <time>Nov–Dec 2026</time>
              <h3>Hotel PMS for Nepal, personal project</h3>
              <p>Took a demo to a pilot-ready system: tenancy in the database, idempotent commands, an append-only ledger, encrypted guest data, Docker deployment. <a className="ul" href="/work/hotel-pms">How it’s built</a></p>
            </li>
            <li className="rv">
              <time>Jun–Aug 2026</time>
              <h3>Core IT Intern, Sanima Bank</h3>
              <p>Built a cover-letter generator on the Gemini API; IT operations and networking basics.</p>
            </li>
            <li className="rv edu">
              <time>2026</time>
              <h3>BSc CSIT, Trinity International College</h3>
              <p>Tribhuvan University. 74.5%.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="stack band" id="capabilities" aria-labelledby="stack-title">
        <div className="wrap">
          <div className="sec-head rv">
            <h2 id="stack-title">What I work with</h2>
            <p>Only things I have shipped with. Pick one to see where.</p>
          </div>
          <StackExplorer skills={skills} uses={uses} />
        </div>
      </section>

      {posts.length ? (
        <section className="wrap band" aria-labelledby="writing-title">
          <div className="sec-head rv">
            <h2 id="writing-title">Writing</h2>
            <a className="btn" href="/blog">All posts <span className="arr">→</span></a>
          </div>
          <ul className="posts">
            {posts.map((p) => (
              <li key={p.slug} className="rv">
                <a href={`/blog/${p.slug}`}>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <div><h3>{p.title}</h3><p>{p.summary}</p></div>
                  <span className="go">{p.minutes} min →</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="wrap band" aria-labelledby="now-title" style={{ paddingTop: 0 }}>
        <div className="sec-head rv"><h2 id="now-title">Now</h2><p>December 2026.</p></div>
        <div className="now">
          <div className="now-card rv"><span className="ico" aria-hidden="true">AI</span><h3>An AI internship in Kathmandu</h3><p>Three months of applied AI work, after moving from Pokhara.</p></div>
          <div className="now-card rv"><span className="ico" aria-hidden="true">✓</span><h3>Hotel PMS, wrapped up</h3><p>Paused with a one-command demo, a full README and a write-up of every decision.</p></div>
          <div className="now-card rv"><span className="ico" aria-hidden="true">→</span><h3>Looking for my first full-time role</h3><p>AI engineering, LLM applications or Python backends. Remote or in Kathmandu.</p></div>
        </div>
      </section>

      <section className="contact band" id="contact" aria-labelledby="contact-title">
        <Ink />
        <div className="wrap contact-in">
          <h2 id="contact-title" className="rv">Let’s build something <em>reliable.</em></h2>
          <div className="contact-row">
            <CopyEmail email={EMAIL} />
            <div className="actions">
              <a className="btn btn-lime" href={CV_URL} target="_blank" rel="noreferrer" data-magnetic>CV (PDF)</a>
              <a className="btn" href={LINKEDIN} target="_blank" rel="noreferrer" data-magnetic>LinkedIn</a>
              <a className="btn" href={GITHUB} target="_blank" rel="noreferrer" data-magnetic>GitHub</a>
            </div>
          </div>
          <div className="contact-meta">
            <span>Kathmandu, <LocalTime /> now</span>
            <span>English and Nepali</span>
            <span>Remote or on site</span>
          </div>
        </div>
      </section>
      <div className="bigname" aria-hidden="true"><span>Sudip Khatri / AI engineer / Kathmandu / Sudip Khatri / AI engineer / Kathmandu / </span></div>
      <Rail sections={[{ id: 'intro', label: 'Intro' }, { id: 'work', label: 'Work' }, { id: 'how', label: 'How it thinks' }, { id: 'evals', label: 'Evals' }, { id: 'experience', label: 'Experience' }, { id: 'capabilities', label: 'Stack' }, { id: 'contact', label: 'Contact' }]} />
    </SiteFrame>
  )
}
