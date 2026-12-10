import { CV_URL, EMAIL, GITHUB, LINKEDIN, PHOTO } from '@/lib/profile'
import { HeroChat } from '@/components/ask/hero-chat'
import { Sparkle } from './sparkle'
import { StudioFooter } from './studio-footer'
import { StudioNav } from './studio-nav'

const capabilities = [
  { title: 'LLM applications and agents', items: ['Multi-step AI workflows', 'Graph orchestration with LangGraph', 'LLM API integration', 'Structured generation and validation', 'Workflow state'] },
  { title: 'RAG and retrieval', items: ['Document ingestion and chunking', 'Embeddings and pgvector', 'Dense, sparse and hybrid search', 'RRF and reranking', 'Grounded generation'] },
  { title: 'Backend engineering', items: ['Python', 'FastAPI and REST APIs', 'PostgreSQL', 'SQLAlchemy', 'Pydantic'] },
]

const pipeline = ['Instructor brief and PDFs', 'Ingest and retrieve', 'Plan lessons', 'Write and validate', 'Review and revise', 'Render to LMS']

export function AiProfile() {
  return (
    <div className="sk">
      <a className="skip" href="#main">Skip to content</a>
      <div className="sheet">
        <StudioNav />
        <main id="main">
          <section className="hero2" id="home" aria-labelledby="hero-title">
            <div className="hero2-copy">
              <p className="hero2-hello">
                <span className="hero2-face">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={PHOTO} alt="" width={72} height={131} />
                </span>
                Hi, I’m Sudip Khatri
              </p>
              <h1 id="hero-title">AI engineer and Python backend developer</h1>
              <p className="hero2-lede">I build LLM applications, retrieval systems and the backend services around them. Most recently, the Content Generation System at Fusemachines Nepal.</p>
              <ul className="hero2-proof">
                <li><strong>AI Engineering Intern</strong><span>Fusemachines Nepal, 2026</span></li>
                <li><strong>LangGraph, RAG, FastAPI</strong><span>pgvector and PostgreSQL</span></li>
                <li><strong>Open to junior roles</strong><span>Remote or in Nepal</span></li>
              </ul>
              <div className="hero2-actions">
                <a className="btn btn-pop btn-yellow" href={CV_URL} target="_blank" rel="noreferrer">View CV (PDF)</a>
                <a className="btn btn-pop" href="/about">Read the CGS case study</a>
                <span className="hero2-links">
                  <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
                  <a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
                </span>
              </div>
            </div>
            <HeroChat />
          </section>

          <section className="block" id="experience" aria-labelledby="exp-title">
            <div className="block-head"><h2 id="exp-title">Experience</h2></div>
            <ol className="timeline">
              <li>
                <p className="tl-date">Aug 2026 to Nov 2026</p>
                <h3>AI Engineering Intern, Fusemachines Nepal</h3>
                <p>Backend engineering on the Content Generation System: Python and FastAPI services, LangGraph workflows, LLM integration, structured generation and validation, document ingestion and retrieval, and integration with LMS authoring.</p>
              </li>
              <li>
                <p className="tl-date">Jun 2026 to Aug 2026</p>
                <h3>Core IT Intern, Sanima Bank</h3>
                <p>Built a cover-letter generator on the Gemini API that takes a PDF CV and a job description and drafts a tailored letter. Also worked with IT operations and networking basics.</p>
              </li>
            </ol>
          </section>

          <section className="block" id="projects" aria-labelledby="proj-title">
            <div className="block-head"><h2 id="proj-title">Projects</h2></div>
            <article className="proj-main" aria-labelledby="cgs-title">
              <h3 id="cgs-title">Content Generation System</h3>
              <p>An asynchronous backend at Fusemachines Nepal that turns an instructor’s requirements and reference material into course content.</p>
              <ol className="pipeline" aria-label="How CGS generates content">
                {pipeline.map((p, i) => (<li key={p}><span>{i + 1}</span>{p}</li>))}
              </ol>
              <dl className="facts">
                <div><dt>My role</dt><dd>Contributor to backend and AI workflow engineering. I did not build or own the whole system.</dd></div>
                <div><dt>Stack</dt><dd>Python, FastAPI, LangGraph, LLM APIs, Pydantic, PostgreSQL, pgvector</dd></div>
                <div><dt>Code</dt><dd>Company-owned and private. The case study explains the architecture.</dd></div>
              </dl>
              <a className="btn btn-outline" href="/about">Read the technical case study</a>
            </article>
            <div className="proj-cards">
              <article>
                <p className="proj-meta">Sanima Bank, 2026</p>
                <h3>Cover-letter generator</h3>
                <p>Takes a PDF CV and a job description and drafts a cover letter tailored to that job, using the Gemini API.</p>
                <p className="proj-stack">Python, Gemini API, PDF parsing</p>
              </article>
              <article>
                <p className="proj-meta">This site, 2026</p>
                <h3>Ask, a chat that runs in your browser</h3>
                <p>A retrieval and answering engine I wrote from scratch: BM25F ranking, stemming, typo correction, intent detection and grounded, cited answers. No server and no API.</p>
                <p className="proj-stack">TypeScript, information retrieval, NLP</p>
                <a className="btn btn-outline" href="/ask">Try it</a>
              </article>
            </div>
          </section>
          <section className="block" id="capabilities" aria-labelledby="cap-title">
            <div className="block-head"><h2 id="cap-title">What I work with</h2></div>
            <div className="caps">
              {capabilities.map((c) => (
                <div key={c.title}>
                  <h3>{c.title}</h3>
                  <ul>{c.items.map((i) => (<li key={i}><Sparkle size={12} />{i}</li>))}</ul>
                </div>
              ))}
            </div>
          </section>

          <section className="block" id="education" aria-labelledby="edu-title">
            <div className="block-head"><h2 id="edu-title">Education</h2></div>
            <ol className="timeline">
              <li><p className="tl-date">Graduated 2026</p><h3>BSc CSIT, Trinity International College</h3><p>Tribhuvan University. Transcript percentage 74.5%.</p></li>
              <li><p className="tl-date">Graduated 2021</p><h3>+2 Science, Khwopa Higher Secondary School</h3></li>
            </ol>
          </section>

          <section className="block" id="looking-for" aria-labelledby="look-title">
            <div className="block-head"><h2 id="look-title">Roles I’m looking for</h2></div>
            <ul className="roles">
              <li>AI and automation engineering</li>
              <li>Python backend development</li>
              <li>LLM applications, agents and RAG</li>
              <li>Workflow automation and API integrations</li>
            </ul>
          </section>

          <section className="block contact" id="contact" aria-labelledby="ai-contact-title">
            <div className="contact-head">
              <p className="contact-kicker">Remote or in Nepal</p>
              <h2 id="ai-contact-title">Let’s <span className="hl">talk</span></h2>
              <p><a className="ai-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            </div>
            <div className="about-actions center">
              <a className="btn btn-pop" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="btn btn-pop" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
              <a className="btn btn-pop btn-yellow" href={CV_URL} target="_blank" rel="noreferrer">CV (PDF)</a>
            </div>
          </section>
        </main>
        <StudioFooter />
      </div>
    </div>
  )
}
