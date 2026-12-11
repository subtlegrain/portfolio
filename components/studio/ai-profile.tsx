import { HeroChat } from '@/components/ask/hero-chat'
import { createEngine } from '@/lib/ask/engine'
import { formatDate, getPosts } from '@/lib/blog'
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'
import { SiteFrame } from './site-frame'

const skills = [
  { title: 'LLM applications', items: ['Multi-step workflows with LangGraph', 'Structured generation and validation', 'LLM API integration', 'Workflow state and checkpoints'] },
  { title: 'Retrieval', items: ['Ingestion and chunking', 'Embeddings and pgvector', 'Dense, sparse and hybrid search', 'RRF and reranking'] },
  { title: 'Backend', items: ['Python, FastAPI, Pydantic', 'PostgreSQL and SQLAlchemy', 'TypeScript and Next.js', 'Docker'] },
  { title: 'Reliability', items: ['Row-level security', 'Idempotent commands', 'Append-only ledgers and audit', 'Evaluation suites'] },
]

const pipeline = ['Instructor brief and PDFs', 'Ingest and retrieve', 'Plan lessons', 'Write and validate', 'Review and revise', 'Render to LMS']

/** The Ask engine's real ranking for one question, worked out when the site is built. */
function ranking(question: string) {
  const { answer } = createEngine().ask(question, {})
  const hits = answer.trace.hits.slice(0, 4)
  const top = hits[0]?.score || 1
  return { question, hits: hits.map((h) => ({ title: h.title.split(' › ').pop() ?? h.title, score: h.score, pct: Math.round((h.score / top) * 100) })), ms: answer.trace.ms }
}

export function AiProfile() {
  const posts = getPosts().slice(0, 3)
  const rank = ranking('Do you know LangGraph?')

  return (
    <SiteFrame>
      <section className="wrap hero" id="home">
        <h1>I build LLM applications and the backend systems that keep them reliable.</h1>
        <div className="hero-grid">
          <HeroChat />
          <div>
            <dl className="facts">
              <div><dt>Name</dt><dd>Sudip Khatri</dd></div>
              <div><dt>Most recently</dt><dd>AI Engineering Intern at Fusemachines Nepal, on the Content Generation System</dd></div>
              <div><dt>Works with</dt><dd>Python, FastAPI, LangGraph, PostgreSQL, pgvector, TypeScript</dd></div>
              <div><dt>Based in</dt><dd>Kathmandu, Nepal. Remote or on site</dd></div>
              <div><dt>Status</dt><dd><span className="open">Open to junior AI and backend roles</span></dd></div>
            </dl>
            <div className="actions facts-actions">
              <a className="btn btn-solid" href={CV_URL} target="_blank" rel="noreferrer">CV (PDF)</a>
              <a className="btn" href={`mailto:${EMAIL}`}>Email me</a>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band" id="work" aria-labelledby="work-title">
        <div className="head"><h2 id="work-title">Selected work</h2></div>
        <div className="work">
          <article className="case" id="projects" aria-labelledby="cgs-title">
            <div className="route" role="img" aria-label="CGS pipeline: instructor brief, ingest and retrieve, plan lessons, write and validate, review and revise, render to the LMS">
              <ol>
                {pipeline.map((p, i) => (
                  <li key={p} className={i === 3 ? 'hot' : undefined}><b>{i + 1}</b>{p}</li>
                ))}
              </ol>
              <p className="route-note">A LangGraph workflow with PostgreSQL checkpoints. Each lesson is generated against retrieved sources, then validated against a schema before review.</p>
            </div>
            <div className="case-body">
              <div>
                <h3 id="cgs-title">Content Generation System</h3>
                <p className="case-when">Fusemachines Nepal, 2026</p>
              </div>
              <p>An asynchronous backend that turns an instructor’s brief and reference PDFs into structured course content for an LMS.</p>
              <dl>
                <div><dt>My part</dt><dd>Backend and AI workflow engineering. A team system: I contributed, I did not own it.</dd></div>
                <div><dt>Stack</dt><dd>Python, FastAPI, LangGraph, Pydantic, PostgreSQL, pgvector</dd></div>
              </dl>
              <div className="actions"><a className="btn" href="/about">Read the case study</a></div>
            </div>
          </article>

          <article className="case" aria-labelledby="pms-title">
            <figure className="shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blog/hotel-pms/check-in-to-check-out.gif" alt="Checking a guest in, taking payment and checking another guest out on the rooms board" width={960} height={600} loading="lazy" />
              <figcaption>Check-in, payment and check-out on the rooms board</figcaption>
            </figure>
            <div className="case-body">
              <div>
                <h3 id="pms-title">Hotel PMS for Nepal</h3>
                <p className="case-when">Personal project, 2026, paused</p>
              </div>
              <p>A multi-tenant system for independent hotels: rooms board, check-in, immigration details for foreign guests, payments in paisa, check-out and housekeeping.</p>
              <dl>
                <div><dt>Reliability</dt><dd>Forced row-level security per hotel, idempotent commands, an append-only ledger, encrypted guest data, about 560 tests</dd></div>
                <div><dt>Stack</dt><dd>Next.js, TypeScript, PostgreSQL, Drizzle, Better Auth, Docker</dd></div>
              </dl>
              <div className="actions"><a className="btn" href="/blog/building-a-hotel-pms-for-nepal">Read the write-up</a></div>
            </div>
          </article>

          <article className="case" aria-labelledby="ask-title">
            <div className="rank" aria-label={`How the Ask engine ranked passages for “${rank.question}”`}>
              <p className="rank-q">“{rank.question}”</p>
              {rank.hits.map((h, i) => (
                <div className={i === 0 ? 'rank-row top' : 'rank-row'} key={h.title + i}>
                  <span>{h.title}</span>
                  <span className="rank-bar"><i style={{ width: `${h.pct}%` }} /></span>
                  <em>{h.score.toFixed(2)}</em>
                </div>
              ))}
              <p className="rank-foot">BM25F scores from this site’s own engine for that question, computed when the site was built.</p>
            </div>
            <div className="case-body">
              <div>
                <h3 id="ask-title">Ask, the chat on this site</h3>
                <p className="case-when">This site, 2026</p>
              </div>
              <p>A retrieval and answering engine written from scratch. It runs in your browser: no server, no API and no language model, so it cannot make things up.</p>
              <dl>
                <div><dt>Inside</dt><dd>Stemming, typo correction, BM25F ranking with a proximity bonus, intent detection, cited extractive answers</dd></div>
                <div><dt>Tested</dt><dd>An evaluation suite of questions with expected intents, sources and banned words</dd></div>
              </dl>
              <div className="actions"><a className="btn" href="/ask">Try it and see the trace</a></div>
            </div>
          </article>
        </div>

        <div className="minor" style={{ marginTop: 'clamp(36px, 5vw, 64px)' }}>
          <article>
            <h3>Cover-letter generator</h3>
            <p>Sanima Bank, 2026. Reads a PDF CV and a job description and drafts a letter for that job with the Gemini API.</p>
          </article>
          <article>
            <h3>More on GitHub</h3>
            <p>Smaller experiments and this site’s source. <a href={GITHUB} target="_blank" rel="noreferrer">github.com/subtlegrain</a></p>
          </article>
        </div>
      </section>

      {posts.length ? (
        <section className="wrap band" aria-labelledby="writing-title" style={{ paddingTop: 0 }}>
          <div className="head"><h2 id="writing-title">Writing</h2><a href="/blog">All posts</a></div>
          <ul className="posts">
            {posts.map((p) => (
              <li key={p.slug}>
                <a href={`/blog/${p.slug}`}>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <div><h3>{p.title}</h3><p>{p.summary}</p></div>
                  <span className="go">{p.minutes} min read</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="wrap band two" aria-label="Experience and education" style={{ paddingTop: 0 }}>
        <div id="experience">
          <h2>Experience</h2>
          <ol className="tl">
            <li>
              <time>Aug–Nov 2026</time>
              <div><h3>AI Engineering Intern, Fusemachines Nepal</h3><p>Python and FastAPI services, LangGraph workflows, structured generation and validation, document ingestion and retrieval, LMS integration.</p></div>
            </li>
            <li>
              <time>Jun–Aug 2026</time>
              <div><h3>Core IT Intern, Sanima Bank</h3><p>Built the cover-letter generator on the Gemini API. IT operations and networking basics.</p></div>
            </li>
          </ol>
        </div>
        <div id="education">
          <h2>Education</h2>
          <ol className="tl">
            <li><time>2026</time><div><h3>BSc CSIT, Trinity International College</h3><p>Tribhuvan University. 74.5%.</p></div></li>
            <li><time>2021</time><div><h3>+2 Science, Khwopa Higher Secondary School</h3></div></li>
          </ol>
        </div>
      </section>

      <section className="wrap band" id="capabilities" aria-labelledby="skills-title" style={{ paddingTop: 0 }}>
        <h2 className="skills-title" id="skills-title">What I work with</h2>
        <div className="skills">
          {skills.map((s) => (
            <div key={s.title}>
              <h3>{s.title}</h3>
              <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="contact band" id="contact" aria-labelledby="contact-title">
        <div className="wrap">
          <div>
            <h2 id="contact-title">Hiring for AI or backend work?</h2>
            <p>I’m looking for junior roles in AI engineering, LLM applications and Python backends, remote or in Kathmandu.</p>
          </div>
          <div>
            <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="actions">
              <a className="btn btn-solid" href={CV_URL} target="_blank" rel="noreferrer">CV (PDF)</a>
              <a className="btn" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="btn" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </div>
        </div>
      </section>
    </SiteFrame>
  )
}
