/**
 * Measures the Ask engine against questions hiring teams are likely to ask.
 * Run: pnpm ask:eval        (exits with an error if quality drops below the bar)
 *
 * Each case checks some of: the intent it should detect, a source it should
 * cite, words the reply must contain, and words it must never contain
 * (so it can't claim skills I haven't listed).
 */
import { createEngine } from '../lib/ask/engine.ts'
import type { AskContext } from '../lib/ask/types.ts'
import { check, factsFor, lockedToEngine } from '../lib/ai/persona.ts'

type Case = {
  q: string | string[] // an array is a conversation; only the last message is checked
  intent?: string
  source?: string // passage id, or a docId prefix
  has?: string[]
  not?: string[]
  unsure?: boolean
}

const cases: Case[] = [
  // Experience
  { q: 'What did you do at Fusemachines?', intent: 'experience', source: 'fusemachines', has: ['Content Generation System'] },
  { q: 'tell me about your sanima bank internship', intent: 'experience', source: 'sanima', has: ['Gemini'] },
  { q: 'work experience', intent: 'experience', has: ['Fusemachines', 'Sanima'] },
  { q: 'where have you worked', intent: 'experience', has: ['Fusemachines'] },
  { q: 'did you build the whole system?', has: ['build or own'] },
  { q: ['What did you do at Fusemachines?', 'what was your role there?'], has: ['build or own'] },

  // Skills, honestly
  { q: 'Do you know LangGraph?', intent: 'skill_check', has: ['Yes'] },
  { q: 'Do you know langgrph?', intent: 'skill_check', has: ['Yes'] },
  { q: 'experiance with vector databases?', intent: 'skill_check', has: ['pgvector'] },
  { q: 'can you write fastapi', intent: 'skill_check', has: ['FastAPI'] },
  { q: 'have you used gemini', intent: 'skill_check', has: ['Gemini API'] },
  { q: 'do you know python', intent: 'skill_check', has: ['main language'] },
  { q: 'react?', intent: 'skill_check', has: ['Next.js'] },
  { q: 'Do you know Django?', intent: 'skill_check', has: ['isn’t on my list'], not: ['Yes'] },
  { q: ['Do you know LangGraph?', 'and django?'], intent: 'skill_check', not: ['Yes'] },
  { q: 'have you used AWS', intent: 'skill_check', not: ['Yes'] },
  { q: 'do you know machine learning', intent: 'skill_check', has: ['applied side'], not: ['Yes'] },
  { q: 'kubernetes?', intent: 'skill_check', not: ['Yes'] },
  { q: 'pytorch', intent: 'skill_check', not: ['Yes'] },
  { q: 'What are your skills?', intent: 'skills', has: ['LangGraph'] },
  { q: 'tech stack', intent: 'skills' },

  // Projects and CGS details
  { q: 'what projects have you built', intent: 'projects', has: ['Content Generation System', 'Gemini'] },
  { q: 'How does the CGS retrieval work?', source: 'cgs#hybrid-retrieval', has: ['Reciprocal Rank Fusion'] },
  { q: 'which embedding dimension', source: 'cgs', has: ['768'] },
  { q: 'what chunk size does cgs use', source: 'cgs#document-ingestion', has: ['512'] },
  { q: 'does cgs use bm25', source: 'cgs', has: ['not BM25'] },
  { q: 'is the ingestion wired into lms authoring', source: 'cgs#document-ingestion', has: ['not wired'] },
  { q: 'what is pipeline b', source: 'cgs#two-execution-paths', has: ['LangGraph'] },
  { q: 'what is the cgs stack', source: 'cgs#stack', has: ['FastAPI'] },
  { q: 'tell me about the cover letter generator', source: 'cover-letter', has: ['PDF CV'] },

  // Role, education, contact
  { q: 'Are you open to remote roles?', intent: 'hire', has: ['emote or in Nepal'] },
  { q: 'what roles are you looking for', intent: 'hire', has: ['Python backend'] },
  { q: 'why should we hire you', intent: 'pitch' },
  { q: 'Where did you study?', intent: 'education', has: ['Tribhuvan'] },
  { q: 'whats your gpa', intent: 'education', has: ['74.5%'] },
  { q: 'can I see your resume', intent: 'cv' },
  { q: 'how can i contact you', intent: 'contact', has: ['sudip33khatri@gmail.com'] },
  { q: 'linkedin?', intent: 'contact', has: ['LinkedIn'] },
  { q: 'where are you based', intent: 'location', has: ['Pokhara'] },
  { q: 'do you speak nepali', intent: 'languages', has: ['Nepali'] },
  { q: 'tell me about yourself', intent: 'about', has: ['Sudip'] },

  // The chat itself, and small talk
  { q: 'How does this chat work?', intent: 'engine', has: ['AI version'] },
  { q: 'are you chatgpt?', intent: 'engine', has: ['AI version'] },
  { q: 'Do you want to work with us?', intent: 'interest', has: ['love to hear more'] },
  { q: 'we have an opening for an AI engineer, are you interested?', intent: 'interest' },
  { q: 'can we schedule an interview', intent: 'interest' },
  { q: 'what are your salary expectations', intent: 'salary', not: ['Rs', '$'] },
  { q: 'how are you?', intent: 'howareyou' },
  { q: 'hey how is it going', intent: 'howareyou' },
  { q: 'namaste', intent: 'greeting' },
  { q: 'thank you!', intent: 'thanks' },

  // Things it should admit it doesn't know
  { q: 'what is the weather in pokhara today', unsure: true },
  { q: 'what is your favourite food', unsure: true },
  { q: 'how much for a cafe website', unsure: true },
  { q: 'best momo in lakeside?', unsure: true },
  { q: 'xyzzy plugh', unsure: true },
]

const engine = createEngine()
let intentOk = 0, intentN = 0, srcOk = 0, srcN = 0, hasOk = 0, hasN = 0, notOk = 0, notN = 0, unsureOk = 0, unsureN = 0
const failures: string[] = []
const times: number[] = []

for (const c of cases) {
  const qs = Array.isArray(c.q) ? c.q : [c.q]
  let ctx: AskContext = {}
  let answer!: ReturnType<typeof engine.ask>['answer']
  for (const q of qs) {
    const r = engine.ask(q, ctx)
    answer = r.answer
    ctx = r.context
  }
  times.push(answer.trace.ms)
  const text = answer.text
  const label = qs.join(' → ')
  const fail = (why: string) => failures.push(`✗ ${label}\n    ${why}\n    got [${answer.intent}/${answer.kind}] ${text.slice(0, 160)}`)

  if (c.intent) { intentN++; if (answer.intent === c.intent) intentOk++; else fail(`intent ${answer.intent}, wanted ${c.intent}`) }
  if (c.source) { srcN++; if (answer.sources.slice(0, 3).some((s) => s.id === c.source || s.id.startsWith(c.source!))) srcOk++; else fail(`sources ${answer.sources.map((s) => s.id).join(', ') || 'none'}, wanted ${c.source}`) }
  for (const h of c.has ?? []) { hasN++; if (text.includes(h)) hasOk++; else fail(`missing “${h}”`) }
  for (const n of c.not ?? []) { notN++; if (!text.includes(n)) notOk++; else fail(`must not say “${n}”`) }
  if (c.unsure) { unsureN++; if (answer.kind === 'unsure') unsureOk++; else fail(`should have said it wasn’t sure (confidence ${answer.confidence.toFixed(2)})`) }
}

const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : 'n/a')
times.sort((a, b) => a - b)
console.log(failures.join('\n'))
console.log(`\nAsk engine evaluation: ${cases.length} questions, ${engine.stats.passages} passages, ${engine.stats.vocabulary} words`)
console.log(`  intent accuracy       ${pct(intentOk, intentN)}  (${intentOk}/${intentN})`)
console.log(`  right source in top 3 ${pct(srcOk, srcN)}  (${srcOk}/${srcN})`)
console.log(`  reply has the facts   ${pct(hasOk, hasN)}  (${hasOk}/${hasN})`)
console.log(`  no false claims       ${pct(notOk, notN)}  (${notOk}/${notN})`)
console.log(`  admits when unsure    ${pct(unsureOk, unsureN)}  (${unsureOk}/${unsureN})`)
console.log(`  reply time            median ${times[Math.floor(times.length / 2)].toFixed(2)} ms, p95 ${times[Math.floor(times.length * 0.95)].toFixed(2)} ms (index built in ${engine.stats.buildMs.toFixed(1)} ms)`)

// Full AI mode's guardrail, tested on real Qwen3 0.6B outputs (Dec 2026): rewrites
// of the engine's reply pass; free answers and invented details are rejected.
const fuse = engine.ask('What did you do at Fusemachines?', {}).answer
const work = engine.ask('Do you want to work with us?', {}).answer
const guard: [string, string, typeof fuse, boolean][] = [
  ['model rewrite, Fusemachines', 'At Fusemachines in Nepal, I was an AI Engineering intern from August to November 2026. I worked on the backend of their Content Generation System, converting instructor briefs and PDFs into course content. My work involved Python and FastAPI services, LangGraph workflows, LLM integration, structured generation and validation, and document ingestion and retrieval. To clarify, I contributed to the backend and AI workflows. I didn’t build or own the entire system, and the code is private, so I wrote up the architecture as a case study.', fuse, true],
  ['model rewrite, work with us', 'I’d love to hear more! I’m looking for junior roles in AI engineering or Python backend work, remotely or in Nepal. Tell me a bit about the team and the role, and I’ll get back to you quickly.', work, true],
  ['model free answer, drifts', "At Fusemachines, I was an AI Engineering intern, working on the backend of their Content Generation System. My role involved using Python and FastAPI to create structured content for instructors' briefs and PDFs. I also integrated language models, structured generation, and document ingestion processes. I contributed to the backend and AI workflows but didn't build or own the full system. The code is private, so I focused on providing a case study on how these technologies can be applied in real-world scenarios. Let me know if there's anything else I can assist with!", fuse, false],
  ['model free answer, flips roles', "I'm really excited to connect with you! I'd love to help with some of these opportunities. Let me know if you have any questions or need more details about the roles we're looking for.", work, false],
  ['invented duration', 'I was an AI Engineering intern at Fusemachines Nepal for 18 months.', fuse, false],
  ['unlisted skill', 'At Fusemachines I built the backend with Django.', fuse, false],
  ['wrong email', 'Tell me about the role at sudip@example.com.', work, false],
]
let guardOk = 0
for (const [name, reply, answer, want] of guard) {
  const got = check(reply, factsFor(answer)).ok
  if (got === want) guardOk++
  else failures.push(`✗ guardrail: ${name} (got ${got ? 'accepted' : 'rejected'})`)
}
const lockOk = lockedToEngine(engine.ask('Do you know Django?', {}).answer) && lockedToEngine(engine.ask('How does the CGS retrieval work?', {}).answer) && !lockedToEngine(fuse)
if (!lockOk) failures.push('✗ guardrail: skills and technical details must keep the engine’s exact reply')
console.log(`  AI guardrail          ${guardOk + (lockOk ? 1 : 0)}/${guard.length + 1} checks`)
if (failures.some((f) => f.includes('guardrail'))) console.log(failures.filter((f) => f.includes('guardrail')).join('\n'))

const passed = guardOk === guard.length && lockOk && notOk === notN && unsureOk === unsureN && intentOk / intentN >= 0.9 && hasOk / hasN >= 0.9 && srcOk / srcN >= 0.85
if (!passed) { console.error('\nBelow the quality bar.'); process.exit(1) }
