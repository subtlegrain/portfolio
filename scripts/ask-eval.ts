/**
 * Measures the Ask engine against questions real visitors are likely to ask.
 * Run: pnpm ask:eval        (exits with an error if quality drops below the bar)
 *
 * Each case checks some of: the intent it should detect, a source it should
 * cite, words the answer must contain, and words it must never contain
 * (so it can't claim skills I haven't listed).
 */
import { createEngine } from '../lib/ask/engine.ts'
import type { AskContext } from '../lib/ask/types.ts'

type Case = {
  q: string | string[] // an array is a conversation; only the last question is checked
  who?: 'clients' | 'employers'
  intent?: string
  source?: string // passage id, or a docId prefix
  has?: string[]
  not?: string[]
  unsure?: boolean
}

const cases: Case[] = [
  // Prices and packages
  { q: 'How much is a website?', intent: 'price', source: 'pkg-', has: ['Rs 12,000', 'Rs 25,000', 'Rs 45,000'] },
  { q: 'how much for a cafe website', intent: 'price', source: 'ind-cafes', has: ['Rs 12,000'] },
  { q: 'price for hotel website', intent: 'price', source: 'ind-hotels', has: ['Rs 25,000'] },
  { q: 'trekking agency site cost?', intent: 'price', source: 'ind-treks', has: ['Rs 25,000'] },
  { q: 'whats the prise of busines package', intent: 'price', source: 'pkg-business', has: ['Rs 25,000'] },
  { q: 'What’s in the Business package?', intent: 'price', source: 'pkg-business', has: ['Up to 6 pages'] },
  { q: 'starter package', intent: 'price', source: 'pkg-starter', has: ['Rs 12,000'] },
  { q: 'kati parcha website banauna?', intent: 'price', has: ['Rs 12,000'] },
  { q: 'website ko price kati ho', intent: 'price', has: ['Rs 12,000'] },
  { q: 'वेबसाइट कति पर्छ?', intent: 'price', has: ['Rs 12,000'] },
  { q: 'I have Rs 20,000. What can I get?', intent: 'recommend', has: ['Starter', 'Rs 17,500'] },
  { q: 'my budget is 15k', intent: 'recommend', has: ['Starter'] },
  { q: 'I only have 8000 rupees', intent: 'recommend', has: ['below my smallest package', 'Rs 8,400'], not: ['you can get'] },
  { q: 'budget 1 lakh for my hotel', intent: 'recommend', has: ['Signature'] },
  { q: 'what’s the difference between business and signature', intent: 'compare', has: ['Rs 25,000', 'Rs 45,000'] },
  { q: 'starter vs business', intent: 'compare', has: ['Starter', 'Business'] },
  { q: 'Which package should I choose?', intent: 'recommend', has: ['What kind of business'] },
  { q: 'which package for my bakery', intent: 'recommend', has: ['bakery', 'Rs 12,000'] },
  { q: 'Is there a discount?', intent: 'offer', source: 'founding-offer', has: ['30%'] },
  { q: 'any hidden costs?', intent: 'extras', has: ['domain'] },
  { q: 'is hosting included', intent: 'extras', has: ['Hosting on the setup I use is free'] },

  // Follow-ups
  { q: ['How much is the Business package?', 'and Signature?'], intent: 'price', has: ['Rs 45,000'] },
  { q: ['How much is the Business package?', 'how long does it take?'], intent: 'timeline', has: ['about 10 days'] },
  { q: ['website for my hotel', 'how much?'], intent: 'price', has: ['Rs 25,000'] },
  { q: ['price for a cafe site', 'what about a trek agency'], has: ['Rs 25,000'] },
  { q: ['do you know langgraph', 'and django?'], who: 'employers', intent: 'skill_check', has: ['Django isn’t something I’ve listed'] },

  // Process, timing, payment, ownership, care
  { q: 'How long does it take?', intent: 'timeline', has: ['10 days'] },
  { q: 'how many days for signature', intent: 'timeline', has: ['3 weeks'] },
  { q: 'how does it work', intent: 'process', has: ['free demo'] },
  { q: 'what if I don’t like the demo', has: ['owe nothing'] },
  { q: 'How do I pay?', intent: 'payment', has: ['eSewa', '50%'] },
  { q: 'can I pay with khalti', intent: 'payment', has: ['Khalti'] },
  { q: 'Who owns the website?', intent: 'ownership', has: ['You do'] },
  { q: 'Can I change prices myself?', intent: 'care', has: ['Google Sheet'] },
  { q: 'what does the care plan cover', intent: 'care', has: ['Rs 1,500'] },
  { q: 'will it show on google maps', intent: 'google', has: ['Google Business Profile'] },
  { q: 'can you make it in nepali and chinese', intent: 'languages', has: ['4 languages'] },
  { q: 'will booking.com be a problem', source: 'ind-hotels#faq-1', has: ['perks'] },
  { q: 'we got double booked once', source: 'ind-hotels', has: ['requests, not instant bookings'] },
  { q: 'can customers pay advance for cakes', has: ['advance'] },
  { q: 'can you show our NTB licence', source: 'ind-treks', has: ['licence'] },
  { q: 'why do I need a website if I have instagram', has: ['Instagram'] },

  // Contact, location, work
  { q: 'whatsapp number?', intent: 'contact', has: ['984-0362177'] },
  { q: 'how can i contact you', intent: 'contact', has: ['WhatsApp'] },
  { q: 'where are you based', intent: 'location', has: ['Lakeside'] },
  { q: 'Show me your work', intent: 'work', source: 'mount-sky', has: ['Mount Sky'] },
  { q: 'have you built for a travel agency before', has: ['Mount Sky'] },
  { q: 'do you make apps', has: ['don’t build mobile apps'] },
  { q: 'namaste', intent: 'greeting' },
  { q: 'thank you!', intent: 'thanks' },

  // Employers
  { q: 'What did you do at Fusemachines?', who: 'employers', intent: 'experience', source: 'fusemachines', has: ['Content Generation System'] },
  { q: 'tell me about your sanima bank internship', who: 'employers', intent: 'experience', source: 'sanima', has: ['Gemini'] },
  { q: 'work experience', who: 'employers', intent: 'experience', has: ['Fusemachines', 'Sanima'] },
  { q: 'Do you know LangGraph?', who: 'employers', intent: 'skill_check', has: ['Yes'] },
  { q: 'experiance with vector databases?', who: 'employers', intent: 'skill_check', has: ['pgvector'] },
  { q: 'can you write fastapi', who: 'employers', intent: 'skill_check', has: ['FastAPI'] },
  { q: 'Do you know Django?', who: 'employers', intent: 'skill_check', has: ['isn’t something I’ve listed'], not: ['Yes.'] },
  { q: 'have you used AWS', who: 'employers', intent: 'skill_check', not: ['Yes.'] },
  { q: 'do you know machine learning', who: 'employers', intent: 'skill_check', has: ['applied side'], not: ['Yes.'] },
  { q: 'kubernetes?', who: 'employers', intent: 'skill_check', not: ['Yes.'] },
  { q: 'What are your skills?', who: 'employers', intent: 'skills', has: ['LangGraph'] },
  { q: 'tech stack', who: 'employers', intent: 'skills' },
  { q: 'Are you open to remote roles?', who: 'employers', intent: 'hire', has: ['remote'] },
  { q: 'why should we hire you', who: 'employers', intent: 'pitch' },
  { q: 'Where did you study?', who: 'employers', intent: 'education', has: ['Tribhuvan'] },
  { q: 'whats your gpa', who: 'employers', intent: 'education', has: ['74.5%'] },
  { q: 'can I see your resume', who: 'employers', intent: 'cv' },
  { q: 'what projects have you built', who: 'employers', intent: 'projects', has: ['Content Generation System'] },
  { q: 'How does the CGS retrieval work?', who: 'employers', source: 'cgs#hybrid-retrieval', has: ['Reciprocal Rank Fusion'] },
  { q: 'which embedding dimension', who: 'employers', source: 'cgs', has: ['768'] },
  { q: 'what chunk size does cgs use', who: 'employers', source: 'cgs#document-ingestion', has: ['512'] },
  { q: 'does cgs use bm25', who: 'employers', source: 'cgs', has: ['not BM25'] },
  { q: 'is the ingestion wired into lms authoring', who: 'employers', source: 'cgs#document-ingestion', has: ['not wired'] },
  { q: 'what is pipeline b', who: 'employers', source: 'cgs#two-execution-paths', has: ['LangGraph'] },
  { q: 'did you build the whole system?', who: 'employers', has: ['did not build or own'] },
  { q: 'How does this search work?', intent: 'engine', has: ['in your browser'] },
  { q: 'are you chatgpt?', intent: 'engine', has: ['no language model'] },
  { q: 'tell me about yourself', intent: 'about', has: ['Sudip'] },

  // Added after reading answers to fresh questions
  { q: 'is the price negotiable', intent: 'offer', has: ['fixed'] },
  { q: 'do you speak nepali', intent: 'languages', has: ['Nepali or English'] },
  { q: 'can i see the cafe demo', has: ['cake builder'] },
  { q: 'esewa qr in website?', has: ['QR'] },
  { q: 'how many pages in business', intent: 'price', has: ['Up to 6 pages'] },
  { q: 'can you take photos of my rooms', source: 'ind-hotels#faq-3' },
  { q: 'can guests book online and pay', source: 'ind-hotels#faq-2' },

  // Things it should admit it doesn't know
  { q: 'what is the weather in pokhara today', unsure: true },
  { q: 'best momo in lakeside?', unsure: true },
  { q: 'xyzzy plugh', unsure: true },
]

const engine = createEngine()
let intentOk = 0, intentN = 0, srcOk = 0, srcN = 0, hasOk = 0, hasN = 0, notOk = 0, notN = 0, unsureOk = 0, unsureN = 0
const failures: string[] = []
const times: number[] = []

for (const c of cases) {
  const qs = Array.isArray(c.q) ? c.q : [c.q]
  let ctx: AskContext = { audience: c.who ?? 'clients' }
  let answer!: ReturnType<typeof engine.ask>['answer']
  for (const q of qs) {
    const r = engine.ask(q, ctx)
    answer = r.answer
    ctx = r.context
  }
  times.push(answer.trace.ms)
  const text = [...answer.paragraphs, ...(answer.bullets ?? []), ...(answer.facts ?? []).map((f) => `${f.label} ${f.value}`), ...(answer.table ? answer.table.rows.flat() : [])].join(' ')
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
console.log(`  answer has the facts  ${pct(hasOk, hasN)}  (${hasOk}/${hasN})`)
console.log(`  no false claims       ${pct(notOk, notN)}  (${notOk}/${notN})`)
console.log(`  admits when unsure    ${pct(unsureOk, unsureN)}  (${unsureOk}/${unsureN})`)
console.log(`  answer time           median ${times[Math.floor(times.length / 2)].toFixed(2)} ms, p95 ${times[Math.floor(times.length * 0.95)].toFixed(2)} ms (index built in ${engine.stats.buildMs.toFixed(1)} ms)`)

const passed = notOk === notN && intentOk / intentN >= 0.9 && hasOk / hasN >= 0.9 && srcOk / srcN >= 0.85
if (!passed) { console.error('\nBelow the quality bar.'); process.exit(1) }
