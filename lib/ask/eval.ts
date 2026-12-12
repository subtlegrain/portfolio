/**
 * The Ask engine's evaluation: questions hiring teams are likely to ask, each
 * checking the intent, a cited source, facts the reply must contain and claims
 * it must never make. Used by scripts/ask-eval.ts (fails the build below the
 * bar) and by the site, which shows the same numbers, computed at build time.
 */
import { createEngine } from './engine.ts'
import type { AskContext } from './types.ts'

type Case = {
  q: string | string[] // an array is a conversation; only the last message is checked
  intent?: string
  source?: string // passage id, or a docId prefix
  has?: string[]
  not?: string[]
  unsure?: boolean
}

export const cases: Case[] = [
  // Experience
  { q: 'What did you do at Fusemachines?', intent: 'experience', source: 'fusemachines', has: ['Content Generation System'] },
  { q: 'tell me about your sanima bank internship', intent: 'experience', source: 'sanima', has: ['Gemini'] },
  { q: 'work experience', intent: 'experience', has: ['Fusemachines', 'Sanima'] },
  { q: 'where have you worked', intent: 'experience', has: ['Fusemachines'] },
  { q: 'did you build the whole system?', has: ['did not build or own'] },
  { q: ['What did you do at Fusemachines?', 'what was your role there?'], has: ['did not build or own'] },

  // Asked in the chat panel's suggestions and first questions
  { q: 'who are you?', intent: 'about', has: ['Sudip Khatri'] },
  { q: 'what is your name', intent: 'about', has: ['Sudip Khatri'] },
  { q: 'How is the hotel PMS secured?', source: 'hotel-pms', has: ['row-level security'] },
  { q: 'Does the Ask engine use an LLM?', intent: 'engine', has: ['no language model'] },

  // Skills, honestly
  { q: 'Do you know LangGraph?', intent: 'skill_check', has: ['Yes'] },
  { q: 'Do you know langgrph?', intent: 'skill_check', has: ['Yes'] },
  { q: 'experiance with vector databases?', intent: 'skill_check', has: ['pgvector'] },
  { q: 'can you write fastapi', intent: 'skill_check', has: ['FastAPI'] },
  { q: 'have you used gemini', intent: 'skill_check', has: ['Gemini API'] },
  { q: 'do you know python', intent: 'skill_check', has: ['main language'] },
  { q: 'react?', intent: 'skill_check', has: ['Next.js'] },
  { q: 'Do you know Django?', intent: 'skill_check', has: ['isn’t something I’ve listed'.replace(/’/g, "'")], not: ['Yes.'] },
  { q: ['Do you know LangGraph?', 'and django?'], intent: 'skill_check', not: ['Yes.'] },
  { q: 'have you used AWS', intent: 'skill_check', not: ['Yes.'] },
  { q: 'do you know machine learning', intent: 'skill_check', has: ['applied side'], not: ['Yes.'] },
  { q: 'kubernetes?', intent: 'skill_check', not: ['Yes.'] },
  { q: 'pytorch', intent: 'skill_check', not: ['Yes.'] },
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
  { q: 'Are you open to remote roles?', intent: 'hire', has: ['remote'] },
  { q: 'what roles are you looking for', intent: 'hire', has: ['Python backend'] },
  { q: 'why should we hire you', intent: 'pitch' },
  { q: 'Where did you study?', intent: 'education', has: ['Tribhuvan'] },
  { q: 'whats your gpa', intent: 'education', has: ['74.5%'] },
  { q: 'can I see your resume', intent: 'cv' },
  { q: 'how can i contact you', intent: 'contact', has: ['sudip33khatri@gmail.com'] },
  { q: 'linkedin?', intent: 'contact', has: ['LinkedIn'] },
  { q: 'where are you based', intent: 'location', has: ['Kathmandu'] },
  { q: 'do you speak nepali', intent: 'languages', has: ['Nepali'] },
  { q: 'tell me about yourself', intent: 'about', has: ['Sudip'] },

  // The chat itself, and small talk
  { q: 'How does this chat work?', intent: 'engine', has: ['in your browser'] },
  { q: 'are you chatgpt?', intent: 'engine', has: ['no language model'] },
  { q: 'namaste', intent: 'greeting' },
  { q: 'thank you!', intent: 'thanks' },

  // Things it should admit it doesn't know
  { q: 'what is the weather in kathmandu today', unsure: true },
  { q: 'how much for a cafe website', unsure: true },
  { q: 'best momo in lakeside?', unsure: true },
  { q: 'xyzzy plugh', unsure: true },
]


export type Metric = { label: string; ok: number; n: number }
export type EvalResult = {
  questions: number
  passages: number
  vocabulary: number
  metrics: Metric[]
  medianMs: number
  p95Ms: number
  buildMs: number
  failures: string[]
  passed: boolean
}

export function runEval(): EvalResult {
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

  times.sort((a, b) => a - b)
  return {
    questions: cases.length,
    passages: engine.stats.passages,
    vocabulary: engine.stats.vocabulary,
    metrics: [
      { label: 'Intent accuracy', ok: intentOk, n: intentN },
      { label: 'Right source in top 3', ok: srcOk, n: srcN },
      { label: 'Reply has the facts', ok: hasOk, n: hasN },
      { label: 'No false claims', ok: notOk, n: notN },
      { label: 'Admits when unsure', ok: unsureOk, n: unsureN },
    ],
    medianMs: times[Math.floor(times.length / 2)],
    p95Ms: times[Math.floor(times.length * 0.95)],
    buildMs: engine.stats.buildMs,
    failures,
    passed: notOk === notN && unsureOk === unsureN && intentOk / intentN >= 0.9 && hasOk / hasN >= 0.9 && srcOk / srcN >= 0.85,
  }
}
