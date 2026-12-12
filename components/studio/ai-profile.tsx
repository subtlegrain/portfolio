import Link from 'next/link'
import { OpenAgent } from '@/components/site/agent'
import { CopyEmail } from '@/components/site/contact'
import { EvalTable } from '@/components/site/eval-table'
import { Kathmandu } from '@/components/site/kathmandu'
import { Scrollspy } from '@/components/site/scrollspy'
import { Story } from '@/components/site/story'
import { BioToggle, WorkList } from '@/components/site/work-list'
import { runEval } from '@/lib/ask/eval'
import { formatDate, getPosts } from '@/lib/blog'
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'
import { getProjects } from '@/lib/projects'
import { SiteFrame } from './site-frame'

/** Hotel PMS test counts from its last full run (11 Dec 2026). */
const PMS = { unit: 277, db: 286 }

const sections = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'how', label: 'How my agent thinks' },
  { id: 'evals', label: 'Evals' },
  { id: 'experience', label: 'Experience' },
  { id: 'writing', label: 'Writing' },
  { id: 'contact', label: 'Contact' },
]

const experience = [
  { when: 'Dec 2026 –', role: 'AI internship', org: 'Kathmandu', note: 'A three-month applied AI internship.' },
  { when: 'Aug – Nov 2026', role: 'AI Engineering Intern', org: 'Fusemachines Nepal', note: 'Backend and AI workflows on the Content Generation System: FastAPI services, LangGraph with PostgreSQL checkpoints, structured generation, ingestion and hybrid retrieval.', href: '/about' },
  { when: 'Jun – Aug 2026', role: 'Core IT Intern', org: 'Sanima Bank', note: 'Built a cover-letter generator on the Gemini API; IT operations and networking basics.' },
  { when: '2026', role: 'BSc CSIT', org: 'Trinity International College, TU', note: 'Graduated with 74.5%.' },
]

const n = (i: number) => ({ '--stagger': i } as React.CSSProperties)

export function AiProfile() {
  const ev = runEval()
  const posts = getPosts().slice(0, 4)
  const projects = getProjects()
  const pct = Math.round((100 * ev.metrics.reduce((a, m) => a + m.ok, 0)) / ev.metrics.reduce((a, m) => a + m.n, 0))

  return (
    <SiteFrame>
      <div className="home wrap">
        <aside className="side">
          <div className="side-in">
            <h1 data-animate style={n(0)}>Sudip Khatri</h1>
            <p className="side-role" data-animate style={n(1)}>AI engineer in Kathmandu. I build LLM applications and the backends that keep them <em>honest</em>.</p>
            <div className="actions" data-animate style={n(2)}>
              <OpenAgent className="btn btn-solid">Ask my agent</OpenAgent>
              <a className="btn" href={CV_URL} target="_blank" rel="noreferrer">CV</a>
            </div>
            <div data-animate style={n(3)}><Scrollspy sections={sections} /></div>
            <p className="side-links" data-animate style={n(4)}>
              <a className="ul" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
              <a className="ul" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="ul" href={`mailto:${EMAIL}`}>Email</a>
            </p>
          </div>
        </aside>

        <div className="content">
          <section id="about" className="sec" aria-label="About">
            <div data-animate style={n(2)}><Kathmandu /></div>
            <div data-animate style={n(3)}>
              <BioToggle
                short={<>
                  <p>I’m an AI engineer in Kathmandu. I build LLM applications, retrieval systems and the services around them, and I care most about the unglamorous part: making them <em>measurably</em> reliable.</p>
                  <p>Most recently I worked on the Content Generation System at Fusemachines Nepal. I’m now on a three-month AI internship and looking for my first full-time role, remote or in Kathmandu.</p>
                </>}
                long={<>
                  <p>I studied Computer Science and IT at Trinity International College, Tribhuvan University, and graduated in 2026.</p>
                  <p>At Sanima Bank I built a cover-letter generator on the Gemini API: give it a PDF CV and a job description and it drafts a letter for that job. It was my first time putting a model in front of real people.</p>
                  <p>At Fusemachines Nepal I worked on the Content Generation System, an asynchronous backend that turns an instructor’s brief and reference PDFs into course content with LangGraph workflows, hybrid retrieval and schema-validated generation. I contributed to it; I didn’t own it.</p>
                  <p>Then I took a hotel management demo and rebuilt it into a pilot-ready system where the database enforces the rules. I built it with AI coding agents under written rules and an independent reviewer, which taught me as much about evaluating AI output as anything I’ve read.</p>
                  <p>The agent on this site is the same idea in miniature: it answers only from what’s here, shows its work, and is graded on every build.</p>
                </>}
              />
            </div>
          </section>

          <section id="work" className="sec" aria-labelledby="work-h">
            <h2 id="work-h" className="sec-title reveal"><span>Selected work</span></h2>
            <WorkList projects={projects} />
          </section>

          <Story />

          <section id="evals" className="sec" aria-labelledby="evals-h">
            <h2 id="evals-h" className="sec-title reveal"><span>Measured, <em>not claimed</em></span></h2>
            <p className="sec-lead rv">My agent is graded on {ev.questions} questions a hiring team might ask, every time this site is built. If it drops below the bar, the build fails.</p>
            <div className="ev-stats rv">
              <div><b className="num" data-count={pct} data-suffix="%">{pct}%</b><span>checks passed</span></div>
              <div><b className="num">{ev.medianMs.toFixed(2)}</b><span>ms median answer</span></div>
              <div><b className="num" data-count={PMS.unit + PMS.db}>{PMS.unit + PMS.db}</b><span>tests on the Hotel PMS</span></div>
            </div>
            <EvalTable ev={ev} />
          </section>

          <section id="experience" className="sec" aria-labelledby="xp-h">
            <h2 id="xp-h" className="sec-title reveal"><span>Experience</span></h2>
            <ol className="rows">
              {experience.map((x) => (
                <li key={x.role + x.org} className="rv">
                  {x.href ? (
                    <Link className="row" href={x.href}><time>{x.when}</time><span><b>{x.role}</b>, {x.org}<small>{x.note}</small></span><i aria-hidden="true">↗</i></Link>
                  ) : (
                    <div className="row"><time>{x.when}</time><span><b>{x.role}</b>, {x.org}<small>{x.note}</small></span></div>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section id="writing" className="sec" aria-labelledby="w-h">
            <h2 id="w-h" className="sec-title reveal"><span>Writing</span></h2>
            <ol className="rows">
              {posts.map((p) => (
                <li key={p.slug} className="rv">
                  <Link className="row" href={`/blog/${p.slug}`}><time>{formatDate(p.date)}</time><span><b>{p.title}</b><small>{p.summary}</small></span><i aria-hidden="true">→</i></Link>
                </li>
              ))}
            </ol>
          </section>

          <section id="contact" className="sec contact" aria-labelledby="c-h">
            <h2 id="c-h" className="contact-title reveal"><span>Let’s <em>talk</em>.</span></h2>
            <p className="sec-lead rv">Junior roles in AI engineering, LLM applications or Python backends. Remote or in Kathmandu.</p>
            <div className="contact-row rv">
              <CopyEmail email={EMAIL} />
              <div className="actions">
                <a className="btn btn-solid" href={`mailto:${EMAIL}`} data-magnetic>Email me</a>
                <OpenAgent className="btn">Ask my agent first</OpenAgent>
              </div>
            </div>
          </section>
        </div>
      </div>
    </SiteFrame>
  )
}
