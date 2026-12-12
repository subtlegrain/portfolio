import { OpenAgent } from '@/components/site/agent'
import { CopyEmail, LocalTime } from '@/components/site/contact'
import { EvalTable } from '@/components/site/eval-table'
import { FoldGallery } from '@/components/site/fold-gallery'
import { Inference } from '@/components/site/inference'
import { Rail } from '@/components/site/motion'
import { StackExplorer, type Use } from '@/components/site/stack'
import { Story } from '@/components/site/story'
import { runEval } from '@/lib/ask/eval'
import { formatDate, getPosts } from '@/lib/blog'
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'
import { getProjects } from '@/lib/projects'
import { SiteFrame } from './site-frame'

/** Hotel PMS test counts from its last full run (11 Dec 2026). */
const PMS = { unit: 277, db: 286, live: 8 }

const skills = ['Python', 'FastAPI', 'LangGraph', 'RAG', 'pgvector', 'PostgreSQL', 'TypeScript', 'Next.js', 'Evaluation', 'Docker', 'Security']
const uses: Use[] = [
  { id: 'cgs', title: 'Content Generation System', where: 'Fusemachines', what: 'Backend and AI workflow engineering on a course-generation system.', skills: ['Python', 'FastAPI', 'LangGraph', 'RAG', 'pgvector', 'PostgreSQL', 'Docker'] },
  { id: 'pms', title: 'Hotel PMS for Nepal', where: 'Personal', what: 'Multi-tenant hotel system with row-level security and an append-only ledger.', skills: ['TypeScript', 'Next.js', 'PostgreSQL', 'Docker', 'Security', 'Evaluation'] },
  { id: 'ask', title: 'Ask engine', where: 'This site', what: 'Retrieval and answering engine with a build-time evaluation suite.', skills: ['TypeScript', 'Next.js', 'RAG', 'Evaluation'] },
  { id: 'cover', title: 'Cover-letter generator', where: 'Sanima Bank', what: 'PDF CV plus job description in, a tailored letter out, on the Gemini API.', skills: ['Python'] },
]

function letters(word: string, from: number) {
  return [...word].map((c, i) => (<span key={i} className="ch" style={{ '--i': i + from } as React.CSSProperties}>{c}</span>))
}

export function AiProfile() {
  const ev = runEval()
  const posts = getPosts().slice(0, 3)
  const projects = getProjects()

  return (
    <SiteFrame>
      <section className="intro" id="intro" data-dark data-scrub="sticky" aria-labelledby="hero-title">
        <div className="intro-stick">
          <div className="grid-lines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <div className="wrap intro-in">
            <p className="intro-top"><span>AI engineer</span><span>Kathmandu, Nepal</span><span>Open to junior roles</span></p>
            <h1 id="hero-title" className="mark" aria-label="Sudip Khatri">
              <span className="mark-row" aria-hidden="true">{letters('Sudip', 0)}</span>
              <span className="mark-row" aria-hidden="true">{letters('Khatri', 5)}</span>
            </h1>
            <div className="intro-low">
              <div className="intro-say">
                <p>I build LLM applications, retrieval and the backend systems that keep them honest.</p>
                <div className="actions">
                  <a className="btn btn-solid" href="#work">See the work</a>
                  <a className="btn" href={CV_URL} target="_blank" rel="noreferrer">CV</a>
                </div>
              </div>
              <Inference />
            </div>
          </div>
          <p className="scroll-cue" aria-hidden="true">scroll</p>
        </div>
      </section>

      <FoldGallery projects={projects} />

      <Story />

      <section className="evals band" id="evals" data-dark aria-labelledby="evals-title">
        <div className="wrap">
          <div className="sec-head build">
            <h2 id="evals-title">Measured, not claimed</h2>
            <p>The agent on this site is graded on {ev.questions} questions a hiring team might ask. These numbers come from that test, run when this page was built.</p>
          </div>
          <div className="eval-grid">
            <EvalTable ev={ev} />
            <div className="eval-side">
              <div className="stat-big rv"><b className="num">{ev.medianMs.toFixed(2)} ms</b><span>median time to answer, p95 {ev.p95Ms.toFixed(1)} ms, no server</span></div>
              <div className="stat-big rv"><b className="num" data-count={ev.vocabulary}>{ev.vocabulary}</b><span>terms it knows, across {ev.passages} passages it can cite</span></div>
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
            <h2 id="xp-title" className="build">Experience</h2>
            <p className="rv">Two internships, one serious side project and a degree.</p>
          </div>
          <ol className="tl" data-scrub>
            <li className="rv">
              <time>Aug–Nov 2026</time>
              <h3>AI Engineering Intern, Fusemachines Nepal</h3>
              <p>Backend and AI workflow engineering on the Content Generation System: Python and FastAPI services, LangGraph workflows with PostgreSQL checkpoints, structured generation and validation, document ingestion and hybrid retrieval. <a className="ul" href="/about">Case study</a></p>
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
            <li className="rv">
              <time>2026</time>
              <h3>BSc CSIT, Trinity International College</h3>
              <p>Tribhuvan University. 74.5%.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band stack" id="capabilities" aria-labelledby="stack-title">
        <div className="wrap">
          <div className="sec-head build">
            <h2 id="stack-title">What I work with</h2>
            <p>Only things I have shipped with. Pick one to see where.</p>
          </div>
          <StackExplorer skills={skills} uses={uses} />
        </div>
      </section>

      {posts.length ? (
        <section className="wrap band" aria-labelledby="writing-title">
          <div className="sec-head build">
            <h2 id="writing-title">Writing</h2>
            <a className="btn" href="/blog">All posts</a>
          </div>
          <ul className="posts">
            {posts.map((p) => (
              <li key={p.slug} className="rv">
                <a href={`/blog/${p.slug}`}>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <div><h3>{p.title}</h3><p>{p.summary}</p></div>
                  <span className="go">{p.minutes} min</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="contact band" id="contact" data-dark aria-labelledby="contact-title">
        <div className="wrap contact-in">
          <h2 id="contact-title" className="build">Let’s talk.</h2>
          <div className="contact-row">
            <CopyEmail email={EMAIL} />
            <div className="actions">
              <OpenAgent className="btn">Ask my agent</OpenAgent>
              <a className="btn" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="btn" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </div>
          <div className="contact-meta">
            <span>Kathmandu, <LocalTime /></span>
            <span>English and Nepali</span>
            <span>Remote or on site</span>
          </div>
        </div>
      </section>
      <div className="bigname" data-dark data-scrub aria-hidden="true"><span>Sudip Khatri</span></div>
      <Rail sections={[{ id: 'intro', label: 'Intro' }, { id: 'work', label: 'Work' }, { id: 'how', label: 'Inference' }, { id: 'evals', label: 'Evals' }, { id: 'experience', label: 'Experience' }, { id: 'capabilities', label: 'Stack' }, { id: 'contact', label: 'Contact' }]} />
    </SiteFrame>
  )
}
