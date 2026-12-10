/**
 * Works out what a message is asking for (its intent) and what it is about
 * (its entities), and carries the topic over from the previous message when
 * the new one is a follow-up such as "and Django?".
 */
import { COMPANY_WORDS, conceptOf, TECH_PHRASES, techByAlias } from './lexicon.ts'
import { normalize, tokenize } from './text.ts'
import type { AskContext, Entities, Intent } from './types.ts'

type Rule = { intent: Intent; re: RegExp; w: number }

const RULES: Rule[] = [
  { intent: 'greeting', re: /^(hi+|hello+|hey+|namaste|namaskar|hola|yo|good (morning|afternoon|evening)|नमस्ते|नमस्कार)\b/, w: 3 },
  { intent: 'howareyou', re: /\bhow (are|r) (you|u)\b|\bhow('?s| is) it going\b|\bwhat'?s up\b|\bhow do you do\b|\bkasto (cha|chha)\b/, w: 3.4 },
  { intent: 'interest', re: /\b(want|like|love|interested|keen|open) to (work|join|collaborate) (with|for) (us|our|me|my)\b|\bwork (with|for) us\b|\bjoin (us|our team|my team)\b|\b(are|r) (you|u) interested\b|\bcan we (talk|chat|schedule|set up|have)\b|\b(schedule|set up|book) (a |an )?(call|interview|meeting|chat)\b|\binterview\b|\bwe(?:'re| are) hiring\b|\bwe have (a|an) (role|opening|position|job)\b|\bwould you (consider|be interested)\b|\b(job )?offer\b/, w: 4.4 },
  { intent: 'salary', re: /\b(salary|salaries|compensation|ctc|pay expectations?|expected pay|expected salary|how much do you (charge|expect|want)|stipend|package expectation)\b/, w: 4.6 },
  { intent: 'thanks', re: /\b(thanks|thank you|thank u|thx|ty|dhanyabad|dhanyavad|धन्यवाद|great|awesome|perfect|nice|cool)\b/, w: 2.6 },
  { intent: 'bye', re: /\b(bye|goodbye|see you|see ya|later|cya)\b/, w: 2.6 },

  { intent: 'contact', re: /\b(contact|reach|phone|number|call|email|get in touch|talk to (you|sudip)|meet|meeting|linkedin|github|message you|dm)\b/, w: 3 },
  { intent: 'location', re: /\bwhere (are|r) (you|u)\b|\bwhere.*\b(based|from|live)\b|\blocated\b|\blocation\b|\brelocat\w*\b|\btime ?zone\b/, w: 3 },
  { intent: 'languages', re: /\b(speak|languages? (do|can) you)\b|\b(nepali|english|hindi)\b/, w: 2.4 },
  { intent: 'about', re: /\bwho (are|r) (you|u)\b|\babout (you|yourself|sudip)\b|\bintroduce\b|\bwho is sudip\b|\byour background\b|^sudip\b|\bhow old\b|\byour age\b/, w: 3.2 },
  { intent: 'pitch', re: /\bwhy (should|would|do) (we|i|you|anyone) (hire|choose|pick|work with)\b|\bwhat makes you (different|special|stand out|a good fit)\b|\bwhy you\b|\bwhy (choose|pick|hire) (you|sudip)\b|\bconvince me\b|\bstrengths?\b/, w: 4 },
  { intent: 'hire', re: /\b(hire|hiring|jobs?|vacanc\w+|open to|available|availability|looking for (work|a job|roles?|opportunit\w+)|full ?time|part ?time|freelanc\w*|remote|join (us|our|my)|salary|notice period|opportunit\w+|start date)\b|\b(?<!(your|my) )roles?\b(?! (there|at|in|on)\b)/, w: 2.6 },
  { intent: 'experience', re: /\b(your|my) (role|responsibilit\w+|contribution) (there|at|in|on)\b|\bwhat did you (do|work on|contribute)\b/, w: 3.6 },
  { intent: 'experience', re: /\b(experiences?|worked|work history|internships?|interned|previous (jobs?|compan\w+)|where (have|did) (you|u) work|employment|career|job history|last job|current job|recent job)\b/, w: 2.6 },
  { intent: 'education', re: /\b(education|degree|university|college|studied|study|graduat\w*|school|bsc|csit|bachelor\w*|qualifications?|academic\w*|gpa|percentage|marks|plustwo|tribhuvan|trinity|khwopa)\b/, w: 3 },
  { intent: 'skills', re: /\bskills?\b|\btech stack\b|\bstack\b|\bwhat (tools|technologies|languages|frameworks)\b|\bwhat can you (do|build)\b|\bcapabilit\w+\b|\bgood at\b/, w: 2.8 },
  { intent: 'projects', re: /\bprojects?\b|\bwhat (have|did) you (built|build|made|make)\b|\bside projects?\b|\bwhat (else )?have you (made|done)\b|\bportfolio\b/, w: 2.6 },
  { intent: 'cv', re: /\b(cv|resume|curriculum vitae)\b/, w: 4 },
  { intent: 'engine', re: /\b(this|the|your) (search|ask|chat ?bot|chat|bot|assistant|engine)\b|\bare (you|u) (an? )?(ai|bot|robot|chatgpt|gpt|llm|real|human|person)\b|\bwhat powers\b|\bis this (ai|chatgpt|gpt|an llm|a bot)\b|\bhow (do|does|did) (you|u) (answer|search|find|know)\b|\bhow (does|did) (this|it) (search|answer|find|know|work)\b/, w: 3.4 },
]

const KNOW = /\b(do|did|can|have|could) (you|u)\b|\bknow\b|\bfamiliar\b|\bexperience (with|in)\b|\bworked (with|on)\b|\b(use|used|using)\b|\bproficien\w+\b|\bcomfortable\b|\bskilled\b|\bexpert\b|\bheard of\b/

/** Words that mean "the same thing as before": "and Django?", "what did you do there?" */
const FOLLOWUP = /^(and|what about|how about|what of|also|same for|then|ok and|okay and|so)\b|\b(it|that|this|they|them|those|there)\b/

export function extractEntities(query: string): Entities {
  const t = normalize(query)
  const toks = tokenize(query, true).map((x) => x.surface)
  const e: Entities = {}
  for (const w of toks) {
    if (!e.company && COMPANY_WORDS[w] && !(w === 'bank' && /\bbank (transfer|account)\b/.test(t))) e.company = COMPANY_WORDS[w]
  }
  for (const [re, alias] of TECH_PHRASES) if (!e.tech && re.test(t)) e.tech = techByAlias.get(alias)?.label
  if (!e.tech) for (const w of toks) { const tech = techByAlias.get(w); if (tech) { e.tech = tech.label; break } }
  return e
}

export type IntentResult = {
  ranked: { intent: Intent; score: number }[]
  entities: Entities
  carried: string[]
}

export function detectIntent(query: string, ctx: AskContext): IntentResult {
  const t = normalize(query).replace(/\s+/g, ' ').trim()
  const content = tokenize(query)
  const words = t.split(' ').filter(Boolean).length
  const entities = extractEntities(query)
  const scores = new Map<Intent, number>()
  const add = (i: Intent, w: number) => scores.set(i, (scores.get(i) ?? 0) + w)

  for (const r of RULES) if (r.re.test(t)) add(r.intent, r.w)

  // Small talk only wins when the message is mostly small talk.
  for (const i of ['greeting', 'howareyou', 'thanks', 'bye'] as Intent[]) if (scores.has(i) && content.length > 3) scores.set(i, (scores.get(i) ?? 0) - 2.5)

  // Concept evidence: a word that means "skills" or "education" nudges that intent.
  const concepts = new Set(content.flatMap((tok) => conceptOf.get(tok.surface) ?? conceptOf.get(tok.stem) ?? []))
  const nudge: [string, Intent, number][] = [
    ['contact', 'contact', 0.8], ['education', 'education', 1.2], ['skill', 'skills', 1], ['experience', 'experience', 1],
    ['job', 'hire', 1], ['project', 'projects', 0.6], ['location', 'location', 0.4],
  ]
  for (const [c, i, w] of nudge) if (concepts.has(c)) add(i, w)

  const aboutAProject = /\b(cgs|content generation|cover[- ]letter|this (site|chat|engine)|pipeline [ab])\b/.test(t)
  if (entities.tech && KNOW.test(t)) add('skill_check', aboutAProject ? 1.2 : 4.2)
  else if (entities.tech && content.length <= 2 && content.every((tok) => techByAlias.has(tok.surface) || /^(and|what|about)$/.test(tok.surface))) add('skill_check', 3.2)
  if (entities.company) add('experience', 2.6)
  if (scores.has('engine') && scores.has('projects')) scores.set('projects', (scores.get('projects') ?? 0) - 2)
  if (scores.has('skills') && scores.has('skill_check')) scores.set('skills', (scores.get('skills') ?? 0) - 2)
  // "How does the CGS retrieval work?" is a detail question, not a list of projects.
  if (aboutAProject && /\b(how|what|which|why|does|did|is)\b/.test(t)) for (const i of ['projects', 'experience', 'skills'] as Intent[]) if (scores.has(i)) scores.set(i, (scores.get(i) ?? 0) - 2.2)

  // Follow-ups: keep the topic of the previous message.
  const carried: string[] = []
  const isFollowup = FOLLOWUP.test(t) || words <= 3
  const best = Math.max(0, ...scores.values())
  if (ctx.intent && isFollowup && ctx.entities) {
    const prev = ctx.entities
    const fresh = entities.company || entities.tech
    if (best < 2.4 && fresh && ['experience', 'skill_check'].includes(ctx.intent)) {
      add(entities.tech ? 'skill_check' : 'experience', 2.6)
      carried.push(`topic: ${ctx.intent === 'skill_check' ? 'skill check' : 'experience'}`)
    }
    if (!entities.company && scores.has('experience') && prev.company && /\b(there|it|that|this)\b/.test(t)) { entities.company = prev.company; carried.push(`company: ${prev.company}`) }
  }

  if (!scores.size) add('search', 0.5)
  const ranked = [...scores.entries()].map(([intent, score]) => ({ intent, score })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)
  if (!ranked.length) ranked.push({ intent: 'search', score: 0.5 })
  return { ranked, entities, carried }
}
