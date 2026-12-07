/**
 * Works out what a question is asking for (its intent) and what it is about
 * (its entities), and carries the topic over from the previous question when
 * the new one is a follow-up such as "and Signature?" or "how long does it take?".
 */
import { BAKERY_WORDS, COMPANY_WORDS, conceptOf, INDUSTRY_WORDS, PACKAGE_WORDS, TECH_PHRASES, techByAlias } from './lexicon.ts'
import { normalize, readAmounts, tokenize } from './text.ts'
import type { AskContext, Entities, Intent, PackageName } from './types.ts'

type Rule = { intent: Intent; re: RegExp; w: number }

const RULES: Rule[] = [
  { intent: 'greeting', re: /^(hi+|hello+|hey+|namaste|namaskar|hola|yo|good (morning|afternoon|evening)|नमस्ते|नमस्कार)\b/, w: 3 },
  { intent: 'thanks', re: /\b(thanks|thank you|thank u|thx|ty|dhanyabad|dhanyavad|धन्यवाद|great|awesome|perfect|nice|cool)\b/, w: 2.6 },
  { intent: 'bye', re: /\b(bye|goodbye|see you|see ya|later|cya)\b/, w: 2.6 },

  { intent: 'price', re: /\bhow much\b|\bkati\b|\b(what|whats) (is |are )?(the |your )?(price|cost|rate|charge)|\bprice|\bcost|\bcharge|\bfees?\b|\brates?\b|\bpackages?\b|\bplans?\b|\bmulya\b|कति|मूल्य/, w: 2.6 },
  { intent: 'extras', re: /\bhidden (costs?|fees?|charges?)\b|\bextra (costs?|fees?|charges?|money)\b|\banything else to pay\b|\bwhat else (will|do|would|should) (i|we) pay\b|\bhosting (cost|fee|free|included|price|charges?)\b|\b(is|are) (the )?hosting\b|\bdomain (cost|fee|price|name cost)\b|\bother (costs?|fees?|charges?)\b|\byearly (cost|fee)\b/, w: 4.2 },
  { intent: 'google', re: /\bgoogle ?maps?\b|\bgooglemaps\b|\bshow (up )?on google\b|\bon google\b|\bseo\b|\bsearch results?\b|\brank(ing)? (on|in|higher)\b|\bbusiness profile\b|\bfind (us|me|my)\b.*\bgoogle\b/, w: 3.2 },
  { intent: 'compare', re: /\b(difference|differ|differences|compare|comparison|vs|versus|between|better)\b/, w: 2.4 },
  { intent: 'recommend', re: /\b(recommend|suggest|which (package|plan|one|option)|what (package|plan|option)|right (package|plan|one)|best (package|plan|option|for me|for my)|should i (get|choose|pick|take|go)|what can i get|is .* enough|enough for|suits? me|fit for)\b/, w: 4.5 },
  { intent: 'timeline', re: /\bhow (long|fast|soon|quick|quickly)\b|\bhow many (days|weeks)\b|\bwhen (will|can|could|would).*\b(ready|live|done|finish|finished|launch)\b|\bturnaround\b|\bkati (din|samay|time)\b|\bkahile\b|\bdeadline\b|\bhow much time\b/, w: 3.2 },
  { intent: 'payment', re: /\bhow (do|can|should|would|will) (i|we) pay\b|\bpayment|\bpay (in|by|with|for|upfront|later)\b|\besewa\b|\bkhalti\b|\bfonepay\b|\badvance\b|\bdeposit\b|\binstal+ments?\b|\bupfront\b|\bbank transfer\b|\b50 ?%/, w: 3 },
  { intent: 'ownership', re: /\bwho owns\b|\bownership\b|\b(is|will) (it|the site|the website|everything) (be )?mine\b|\bbelongs?\b|\bin my name\b|\bmy (own )?domain\b|\bown (the|my) (site|website|domain)\b/, w: 3.2 },
  { intent: 'care', re: /\bcare plan\b|\bafter (the )?launch\b/, w: 2 },
  { intent: 'care', re: /\bcare plan\b|\bmaintenance\b|\bmaintain\b|\bafter (the )?launch\b|\bmonthly\b|\bhosting\b|\bupdates? (after|later)\b|\bchanges? (after|later)\b|\b(change|edit|update) (the )?(prices?|menu|rates?)\b|\b(change|edit|update) .* (myself|ourselves)\b|\bsupport\b/, w: 2.6 },
  { intent: 'offer', re: /\b(discount|discounts|offer|offers|deal|deals|cheaper|founding|sale|bargain|negotia\w*|less price|kam garnu)\b|\b\d+ ?% off\b/, w: 3.8 },
  { intent: 'contact', re: /\b(contact|reach|whatsapp|phone|number|call|email|get in touch|talk to (you|sudip)|meet|meeting|linkedin|github|sampark|viber|message you|dm)\b|सम्पर्क/, w: 3 },
  { intent: 'location', re: /\bwhere (are|r) (you|u)\b|\bwhere.*\bbased\b|\blocated\b|\blocation\b|\byour (office|address)\b|\bin person\b|\bkaha\b|\boutside pokhara\b|\bkathmandu\b|\bother cit(y|ies)\b/, w: 3 },
  { intent: 'languages', re: /\b(languages?|nepali|chinese|korean|hindi|japanese|translate|translation|multilingual|bhasa)\b|भाषा/, w: 2.5 },
  { intent: 'process', re: /\bhow (does it|do you|will it|would it|does this|do we) (work|start|go)\b|\bprocess\b|\bsteps\b|\bwhat happens\b|\bget started\b|\bstart\b|\bbegin\b|\bnext steps?\b|\bfree demo\b|\bdemo\b|\bprocedure\b|\bhow to (start|order|begin)\b/, w: 2.6 },
  { intent: 'work', re: /\byour work\b|\bportfolio\b|\bexamples?\b|\bsamples?\b|\bprevious (work|clients)\b|\bpast (work|clients)\b|\bcase stud(y|ies)\b|\bclients?\b|\bmount sky\b|\bshow me\b|\bbuilt for\b|\bbefore\?|\bdone (this|before)\b/, w: 2.8 },
  { intent: 'about', re: /\bwho (are|r) (you|u)\b|\babout (you|yourself|sudip)\b|\bintroduce\b|\bwho is sudip\b|\byour background\b|^sudip\b|\bhow old\b|\byour age\b/, w: 3.2 },
  { intent: 'hire', re: /\b(hire|hiring|jobs?|vacanc\w+|open to|available|availability|looking for (work|a job|roles?|opportunit\w+)|full ?time|part ?time|freelanc\w*|remote|relocat\w+|join (us|our|my)|salary|notice period|opportunit\w+|employ\w*)\b|\broles?\b/, w: 2.6 },
  { intent: 'pitch', re: /\bwhy (should|would|do) (we|i|you|anyone) (hire|choose|pick|work with)\b|\bwhat makes you (different|special|stand out|a good fit)\b|\bwhy you\b|\bwhy (choose|pick|hire) (you|sudip)\b|\bconvince me\b/, w: 4 },
  { intent: 'experience', re: /\b(experiences?|worked|work history|internships?|interned|previous (jobs?|compan\w+)|where (have|did) (you|u) work|employment|career|job history|last job|current job|recent job)\b/, w: 2.6 },
  { intent: 'education', re: /\b(education|degree|university|college|studied|study|graduat\w*|school|bsc|csit|bachelor\w*|qualifications?|academic\w*|gpa|percentage|marks|plustwo|tribhuvan|trinity|khwopa)\b/, w: 3 },
  { intent: 'skills', re: /\bskills?\b|\btech stack\b|\bstack\b|\bwhat (tools|technologies|languages|frameworks)\b|\bwhat can you (do|build)\b|\bcapabilit\w+\b|\bstrengths?\b|\bgood at\b/, w: 2.8 },
  { intent: 'projects', re: /\bprojects?\b|\bwhat (have|did) you (built|build|made|make)\b|\bside projects?\b|\bwhat (else )?have you (made|done)\b/, w: 2.6 },
  { intent: 'cv', re: /\b(cv|resume|curriculum vitae)\b/, w: 4 },
  { intent: 'engine', re: /\b(this|the|your) (search|ask( box)?|chat ?bot|bot|assistant|engine|search box|q ?& ?a)\b|\bare (you|u) (an? )?(ai|bot|robot|chatgpt|gpt|llm|real|human|person)\b|\bwhat powers\b|\bis this (ai|chatgpt|gpt|an llm|a bot)\b|\bhow (do|does|did) (you|u) (answer|search|find|know)\b|\bhow (does|did) (this|it) (search|answer|find|know)\b/, w: 3.4 },
]

const KNOW = /\b(do|did|can|have|could) (you|u)\b|\bknow\b|\bfamiliar\b|\bexperience (with|in)\b|\bworked (with|on)\b|\b(use|used|using)\b|\bproficien\w+\b|\bcomfortable\b|\bskilled\b|\bexpert\b|\bheard of\b/

/** Words that mean "the same thing as before": "and Signature?", "what about hotels", "how long does it take?" */
const FOLLOWUP = /^(and|what about|how about|what of|also|same for|then|ok and|okay and|so)\b|\b(it|that|this|they|them|those|that one|this one|the same)\b/

export function extractEntities(query: string, ctx?: AskContext): Entities {
  const t = normalize(query)
  const toks = tokenize(query, true).map((x) => x.surface)
  const e: Entities = { packages: [] }

  const businessIsPackage =
    /\bbusiness (package|plan|tier|one|option|site)\b/.test(t) ||
    /\b(the|a) business\b(?! (owner|card|name|profile|page|hours))/.test(t) && !/\b(my|our|your|small|local|own) business\b/.test(t) ||
    /\b(starter|signature)\b/.test(t) && /\bbusiness\b/.test(t) ||
    /^(and |what about |how about )?business\??$/.test(t.trim()) ||
    /\b(in|with|of) (the )?business\b/.test(t) ||
    (['price', 'compare', 'recommend', 'timeline'].includes(ctx?.intent ?? '') && /\bbusiness\b/.test(t) && !/\b(my|our|your|small|local|own) business\b/.test(t))
  for (const w of toks) {
    const p = PACKAGE_WORDS[w]
    if (!p || (p === 'Business' && w === 'business' && !businessIsPackage)) continue
    if (!e.packages.includes(p)) e.packages.push(p)
  }
  if (/\bone[- ]page\b/.test(t) && !e.packages.includes('Starter')) e.packages.push('Starter')
  e.package = e.packages[0]

  for (const w of toks) {
    if (!e.industry && INDUSTRY_WORDS[w]) e.industry = INDUSTRY_WORDS[w]
    if (BAKERY_WORDS.has(w)) e.bakery = true
    if (!e.company && COMPANY_WORDS[w] && !(w === 'bank' && /\bbank (transfer|account)\b/.test(t))) e.company = COMPANY_WORDS[w]
  }

  for (const [re, alias] of TECH_PHRASES) if (!e.tech && re.test(t)) e.tech = techByAlias.get(alias)?.label
  if (!e.tech) for (const w of toks) { const tech = techByAlias.get(w); if (tech) { e.tech = tech.label; break } }

  const moneyContext = /\b(rs|npr|rupees?|budget|afford|have|spend|under|below|within|max|maximum|only|lakh|hajar|hazar|k)\b|हजार|लाख/.test(t)
  const amounts = readAmounts(query).filter((n) => moneyContext || !(n >= 1900 && n <= 2100))
  if (amounts.length && (moneyContext || amounts[0] >= 3000)) e.budget = Math.max(...amounts)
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
  const entities = extractEntities(query, ctx)
  const scores = new Map<Intent, number>()
  const add = (i: Intent, w: number) => scores.set(i, (scores.get(i) ?? 0) + w)

  for (const r of RULES) if (r.re.test(t)) add(r.intent, r.w)

  // Small talk only wins when the message is mostly small talk.
  for (const i of ['greeting', 'thanks', 'bye'] as Intent[]) if (scores.has(i) && content.length > 3) scores.set(i, (scores.get(i) ?? 0) - 2.5)

  // Concept evidence: a word that means "price" or "skills" nudges that intent.
  const concepts = new Set(content.flatMap((tok) => conceptOf.get(tok.surface) ?? conceptOf.get(tok.stem) ?? []))
  const nudge: [string, Intent, number][] = [
    ['price', 'price', 1], ['payment', 'payment', 1], ['time', 'timeline', 0.6], ['contact', 'contact', 0.8], ['own', 'ownership', 0.8],
    ['care', 'care', 0.6], ['education', 'education', 1.2], ['skill', 'skills', 1], ['experience', 'experience', 1], ['job', 'hire', 1],
    ['project', 'projects', 0.6], ['language', 'languages', 0.6], ['location', 'location', 0.4],
  ]
  for (const [c, i, w] of nudge) if (concepts.has(c)) add(i, w)

  const aboutAProject = /\b(cgs|content generation|mount sky|this (site|search|engine|box)|pipeline [ab])\b/.test(t)
  if (entities.tech && KNOW.test(t)) add('skill_check', entities.industry || aboutAProject ? 1.2 : 4.2)
  else if (entities.tech && content.length <= 2 && content.every((tok) => techByAlias.has(tok.surface) || /^(and|what|about)$/.test(tok.surface))) add('skill_check', 3.2)
  if (entities.company) add('experience', 2.6)
  if (entities.budget) add('recommend', 4.5)
  if (entities.packages.length >= 2) add('compare', 2)
  if (entities.packages.length === 1 && !scores.has('timeline') && !scores.has('compare')) add('price', 2.2)
  if (entities.industry) {
    add('industry', 1.6)
    if (/\b(website|site|for (my|a|our)|offer|services?|can you (make|build|do)|what do you)\b/.test(t)) add('industry', 1.2)
    if (scores.has('experience') || scores.has('work')) add('work', 2)
  }
  if (entities.industry && scores.has('price') && !scores.has('recommend')) add('price', 1.6)
  if (scores.has('price') && /\b(change|edit|update|manage)\b/.test(t)) add('care', 2.2)
  if (scores.has('engine') && scores.has('process')) scores.set('process', (scores.get('process') ?? 0) - 2)
  if (scores.has('skills') && scores.has('skill_check')) scores.set('skills', (scores.get('skills') ?? 0) - 2)
  if (scores.has('projects') && ctx.audience === 'employers') add('projects', 0.4)
  if (scores.has('work') && ctx.audience === 'clients') add('work', 0.4)
  if (scores.has('hire') && ctx.audience === 'clients' && !/\b(job|jobs|role|salary|remote|full ?time)\b/.test(t)) scores.set('hire', (scores.get('hire') ?? 0) - 1.5)

  // Follow-ups: keep the topic of the previous question.
  const carried: string[] = []
  const isFollowup = FOLLOWUP.test(t) || words <= 3
  const best = Math.max(0, ...scores.values())
  if (ctx.intent && isFollowup && ctx.entities) {
    const prev = ctx.entities
    const fresh = entities.package || entities.industry || entities.company || entities.tech || entities.budget
    if (best < 2.4 && fresh && ['price', 'timeline', 'compare', 'recommend', 'industry', 'experience', 'skill_check'].includes(ctx.intent)) {
      const carry = entities.package && ['industry', 'recommend', 'compare'].includes(ctx.intent) ? 'price' : entities.industry && ctx.intent === 'compare' ? 'price' : ctx.intent
      add(carry, 2.6)
      carried.push(`topic: ${ctx.intent}`)
    }
    const wantsPackage = ['price', 'timeline', 'compare'].some((i) => scores.has(i as Intent))
    if (!entities.package && wantsPackage && prev.package && !entities.industry) { entities.package = prev.package; entities.packages = [prev.package]; carried.push(`package: ${prev.package}`) }
    if (!entities.industry && !entities.package && (wantsPackage || scores.has('recommend')) && prev.industry) { entities.industry = prev.industry; entities.bakery = prev.bakery; carried.push(`business: ${prev.industry}`) }
    if (!entities.budget && scores.has('recommend') && prev.budget) { entities.budget = prev.budget; carried.push(`budget: ${prev.budget}`) }
    if (!entities.company && scores.has('experience') && prev.company && /\b(there|it|that)\b/.test(t)) { entities.company = prev.company; carried.push(`company: ${prev.company}`) }
  }

  if (!scores.size) add('search', 0.5)
  const ranked = [...scores.entries()].map(([intent, score]) => ({ intent, score })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)
  if (!ranked.length) ranked.push({ intent: 'search', score: 0.5 })
  return { ranked, entities, carried }
}

export const PACKAGE_ORDER: PackageName[] = ['Starter', 'Business', 'Signature']
