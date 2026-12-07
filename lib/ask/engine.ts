/**
 * The Ask engine's public API.
 *
 *   const engine = createEngine()
 *   const { answer, context } = engine.ask('how much for a café?', { audience: 'clients' })
 *   const results = engine.search('lang', 'employers')   // search-as-you-type
 *
 * Everything runs in the browser from bundled data. Nothing is sent anywhere.
 */
import { corpus } from './corpus.ts'
import { detectIntent, PACKAGE_ORDER } from './intents.ts'
import { SUGGESTIONS, TECHS } from './lexicon.ts'
import { highlight, SearchIndex, snippet } from './search.ts'
import { priceValue, rupees, sentences, tokenize } from './text.ts'
import type { Action, Answer, AskContext, Entities, Hit, Intent, PackageName, SourcePassage } from './types.ts'
import { carePlan, contactLabel, CV_URL, EMAIL, FOUNDING_SPOTS, GITHUB, LINKEDIN, packageCompare, packages, PHONE, whatsappLink } from '../studio.ts'
import { industries } from '../industries.ts'

export { highlight }
export type { Answer, AskContext }

export type SearchResult = {
  id: string
  title: string
  section: string | null
  url: string
  type: SourcePassage['type']
  snippet: string
  score: number
  stems: string[]
}

/** Below this confidence the engine says it isn't sure instead of guessing. */
const UNSURE_BELOW = 0.45

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())

const BOOST: Partial<Record<Intent, (p: SourcePassage) => number>> = {
  price: (p) => (p.type === 'package' ? 1.6 : p.id.endsWith('#plan') ? 1.4 : p.type === 'offer' ? 1.2 : 1),
  compare: (p) => (p.type === 'package' ? 1.6 : 1),
  recommend: (p) => (p.type === 'package' || p.id.endsWith('#plan') ? 1.5 : 1),
  timeline: (p) => (p.docId === 'process' ? 1.7 : p.type === 'package' ? 1.2 : 1),
  payment: (p) => (p.docId === 'studio-faq' ? 1.5 : 1),
  ownership: (p) => (p.type === 'faq' ? 1.4 : 1),
  care: (p) => (p.type === 'care' ? 1.8 : 1),
  contact: (p) => (p.type === 'contact' ? 2.2 : 1),
  experience: (p) => (p.type === 'experience' ? 1.8 : 1),
  education: (p) => (p.type === 'education' ? 2.2 : 1),
  skills: (p) => (p.type === 'skills' ? 1.8 : p.type === 'project' ? 1.15 : 1),
  skill_check: (p) => (p.type === 'skills' || p.type === 'project' || p.type === 'experience' ? 1.4 : 1),
  projects: (p) => (p.type === 'project' ? 1.8 : 1),
  work: (p) => (p.docId === 'mount-sky' ? 2.2 : 1),
  engine: (p) => (p.docId === 'ask-engine' ? 2.6 : 1),
  about: (p) => (p.type === 'bio' ? 2.2 : 1),
  location: (p) => (p.type === 'bio' ? 1.6 : 1),
  hire: (p) => (p.type === 'skills' ? 1.6 : 1),
  industry: (p) => (p.type === 'industry' ? 1.6 : 1),
  languages: (p) => (p.type === 'faq' ? 1.3 : 1),
}

const FOLLOWUPS: Partial<Record<Intent, string[]>> = {
  extras: ['Who owns the website?', 'What does the care plan cover?', 'How do I pay?'],
  google: ['How much is a website?', 'How long does it take?', 'Show me your work'],
  price: ['How long does it take?', 'How do I pay?', 'What’s the difference between Business and Signature?'],
  compare: ['Which package should I choose?', 'How long does it take?', 'Who owns the website?'],
  recommend: ['How long does it take?', 'How do I pay?', 'Show me your work'],
  timeline: ['How much does it cost?', 'What happens after launch?', 'How do I pay?'],
  payment: ['Is the price really fixed?', 'Who owns the website?', 'Is there a discount?'],
  ownership: ['What else will I pay for?', 'What happens after launch?', 'How do I pay?'],
  care: ['Can I change prices myself?', 'Who owns the website?', 'How much is a website?'],
  offer: ['How much is a website?', 'How do I pay?', 'Show me your work'],
  contact: ['Where are you based?', 'How does it work?', 'How much is a website?'],
  location: ['How do I contact you?', 'How does it work?', 'Show me your work'],
  languages: ['Which package has more languages?', 'How much is a website?', 'Will it work on phones?'],
  process: ['How much does it cost?', 'How do I pay?', 'Show me your work'],
  work: ['How much is a website for a travel agency?', 'How does it work?', 'How do I contact you?'],
  industry: ['How long does it take?', 'Who owns the website?', 'Show me your work'],
  about: ['Show me your work', 'What did you do at Fusemachines?', 'How do I contact you?'],
  pitch: ['What did you do at Fusemachines?', 'How does this search work?', 'Can I see your CV?'],
  hire: ['What did you do at Fusemachines?', 'What are your skills?', 'Can I see your CV?'],
  experience: ['What are your skills?', 'How does the CGS retrieval work?', 'Where did you study?'],
  education: ['What did you do at Fusemachines?', 'What are your skills?', 'Are you open to remote roles?'],
  skill_check: ['What are your skills?', 'What did you do at Fusemachines?', 'Can I see your CV?'],
  skills: ['Do you know LangGraph?', 'How does the CGS retrieval work?', 'Are you open to remote roles?'],
  projects: ['How does the CGS retrieval work?', 'How does this search work?', 'What are your skills?'],
  cv: ['What did you do at Fusemachines?', 'Are you open to remote roles?', 'How do I contact you?'],
  engine: ['What are your skills?', 'Do you know NLP?', 'What did you do at Fusemachines?'],
}

type Draft = Omit<Answer, 'intent' | 'trace' | 'highlight' | 'followups'> & { followups?: string[] }

export function createEngine() {
  const t0 = now()
  const passages = corpus()
  const index = new SearchIndex(passages)
  const byId = new Map(passages.map((p) => [p.id, p]))
  const byDoc = new Map<string, SourcePassage[]>()
  for (const p of passages) byDoc.set(p.docId, [...(byDoc.get(p.docId) ?? []), p])
  const buildMs = now() - t0

  const P = (id: string) => byId.get(id)
  const src = (p: SourcePassage | undefined) => (p ? [{ id: p.id, title: p.title, section: p.section, url: p.url }] : [])
  const docSrc = (docId: string) => src(byDoc.get(docId)?.[0])
  const wa = (msg: string, label = contactLabel): Action => ({ label, href: whatsappLink(msg), kind: 'whatsapp' })
  const link = (label: string, href: string): Action => ({ label, href, kind: 'link' })
  const pkg = (name: PackageName) => packages.find((p) => p.name === name)!
  const founding = FOUNDING_SPOTS > 0
  const discounted = (price: string) => rupees(Math.round((priceValue(price) * 0.7) / 100) * 100)

  // ---------- direct answers from data ----------

  function priceAnswer(e: Entities, q: string): Draft | null {
    if (e.budget) return recommendAnswer(e, q)
    if (e.package) {
      const p = pkg(e.package)
      const paras = [`${p.name} is from ${p.price}, paid once. ${p.forWho}`, `${p.time}.`]
      if (founding) paras.push(`As one of my first ${FOUNDING_SPOTS} Pokhara clients you’d get 30% off for an honest review, so about ${discounted(p.price)}.`)
      return {
        kind: 'direct', paragraphs: paras, bullets: p.items,
        actions: [wa(`Namaste Sudip, I'm interested in the ${p.name} package.`, `Ask about ${p.name}`), link('See all packages', '/pricing')],
        sources: src(P(`pkg-${p.name.toLowerCase()}`)), confidence: 0.94,
      }
    }
    if (e.industry) return industryPlan(e)
    return {
      kind: 'direct',
      paragraphs: ['Three packages, each paid once. You see a free demo first and get a fixed price in writing before any work starts.'],
      table: {
        caption: 'Website packages',
        head: ['Package', 'From', 'Best for', 'Live in'],
        rows: packages.map((p) => [p.name, p.price, p.forWho.replace(/\.$/, ''), p.time.replace(/^Live in /, '')]),
      },
      facts: [
        { label: 'Care plan (optional)', value: carePlan.price },
        ...(founding ? [{ label: 'Founding offer', value: `30% off for my first ${FOUNDING_SPOTS} clients` }] : []),
      ],
      actions: [link('Compare packages', '/pricing'), wa("Namaste Sudip, I'd like a free website demo for my business.", 'Get a free demo')],
      sources: [...src(P('pkg-starter')), ...src(P('pkg-business')), ...src(P('pkg-signature'))], confidence: 0.92,
    }
  }

  function industryPlan(e: Entities): Draft {
    const ind = industries[e.industry!]
    const noun = e.bakery ? 'a bakery' : `a ${ind.noun}`
    const paras = [`For ${noun}, I’d suggest ${ind.plan.name}, from ${ind.plan.price}.`, ind.plan.text, `Live in ${ind.plan.time}.`]
    return {
      kind: 'direct', paragraphs: paras, bullets: ind.included,
      actions: [link(`See the ${ind.navLabel.toLowerCase()} page`, ind.path), wa(`Namaste Sudip, I'd like a free website demo for my ${e.bakery ? 'bakery' : ind.noun}.`, 'Get a free demo')],
      sources: src(P(`ind-${ind.key}#plan`)), confidence: 0.92,
    }
  }

  function recommendAnswer(e: Entities, q: string): Draft {
    if (e.budget) {
      const b = e.budget
      const full = packages.filter((p) => priceValue(p.price) <= b)
      const withOffer = founding ? packages.filter((p) => priceValue(p.price) * 0.7 <= b && priceValue(p.price) > b) : []
      const paras: string[] = []
      const bullets: string[] = []
      if (full.length) {
        const top = full[full.length - 1]
        paras.push(`With ${rupees(b)} you can get ${top.name}, from ${top.price}.${full.length > 1 ? ` ${full.slice(0, -1).map((p) => `${p.name} (${p.price})`).join(' and ')} also fit${full.length === 2 ? 's' : ''}.` : ''}`)
        bullets.push(...top.items)
      } else {
        paras.push(`${rupees(b)} is below my smallest package, Starter, which is from ${packages[0].price}.`)
        if (founding && !packages.some((p) => priceValue(p.price) * 0.7 <= b)) paras.push(`With the founding offer (30% off for my first ${FOUNDING_SPOTS} clients), Starter comes to about ${discounted(packages[0].price)}. Message me and we can see what fits.`)
      }
      if (withOffer.length) {
        const w = withOffer[0]
        paras.push(`With the founding offer (30% off for my first ${FOUNDING_SPOTS} clients, for an honest review), ${w.name} comes to about ${discounted(w.price)}, which also fits.`)
      }
      if (e.industry) {
        const ind = industries[e.industry]
        paras.push(`For ${e.bakery ? 'a bakery' : `a ${ind.noun}`} I usually recommend ${ind.plan.name}, from ${ind.plan.price}.`)
      }
      paras.push('Every package is paid once, 50% to start and 50% at launch, and you see a free demo before paying anything.')
      const name = (full[full.length - 1] ?? withOffer[0])?.name
      return {
        kind: 'direct', paragraphs: paras, bullets,
        actions: [wa(`Namaste Sudip, my budget is ${rupees(b)}${name ? ` and I'm interested in the ${name} package` : ''}.`, name ? `Ask about ${name}` : 'Message me'), link('Compare packages', '/pricing')],
        sources: [...(name ? src(P(`pkg-${name.toLowerCase()}`)) : src(P('pkg-starter'))), ...(withOffer.length ? src(P('founding-offer')) : [])],
        confidence: 0.93,
      }
    }
    if (e.industry) return industryPlan(e)
    if (e.package) return priceAnswer(e, q)!
    return {
      kind: 'direct',
      paragraphs: ['It depends on your business. Starter suits a café, bakery or small guesthouse that needs a menu or rooms online. Business suits hotels, busy cafés and agencies that take enquiries every day. Signature is for places that sell on atmosphere, or agencies with many trips.', 'What kind of business is it?'],
      actions: [link('Compare packages', '/pricing')],
      sources: [...src(P('pkg-starter')), ...src(P('pkg-business')), ...src(P('pkg-signature'))],
      followups: ['I run a café', 'I run a hotel', 'I run a trek agency', 'I have Rs 20,000'],
      confidence: 0.8,
    }
  }

  function compareAnswer(e: Entities): Draft {
    const names: PackageName[] = e.packages.length >= 2 ? PACKAGE_ORDER.filter((n) => e.packages.includes(n))
      : e.package ? PACKAGE_ORDER.filter((n, i) => n === e.package || PACKAGE_ORDER[i - 1] === e.package || (e.package === 'Signature' && n === 'Business')) : PACKAGE_ORDER
    const cols = names.map((n) => PACKAGE_ORDER.indexOf(n))
    const cell = (v: string | boolean) => (v === true ? '✓' : v === false ? '–' : v)
    const rows = packageCompare.map(([label, ...vals]) => [label, ...cols.map((c) => cell(vals[c]))])
    const differ = packageCompare.filter(([label, ...vals]) => label !== 'Live in' && new Set(cols.map((c) => String(vals[c]))).size > 1).map(([l]) => (/^[A-Z][a-z]/.test(l) ? l.charAt(0).toLowerCase() + l.slice(1) : l))
    return {
      kind: 'direct',
      paragraphs: [
        names.map((n) => `${n} is from ${pkg(n).price}`).join(', ') + '.',
        differ.length ? `The differences: ${differ.slice(0, 5).join('; ')}.` : 'They include the same essentials.',
      ],
      table: { caption: `${names.join(' vs ')}`, head: ['', ...names], rows },
      actions: [link('See the full comparison', '/pricing')],
      sources: names.flatMap((n) => src(P(`pkg-${n.toLowerCase()}`))), confidence: 0.93,
    }
  }

  function timelineAnswer(e: Entities): Draft {
    if (e.package) {
      const p = pkg(e.package)
      return { kind: 'direct', paragraphs: [`${p.name}: ${p.time.charAt(0).toLowerCase()}${p.time.slice(1)}, counted from when you approve the demo and the written price.`], actions: [link('See how it works', '/#how')], sources: [...src(P(`pkg-${p.name.toLowerCase()}`)), ...docSrc('process')], confidence: 0.92 }
    }
    if (e.industry) {
      const ind = industries[e.industry]
      return { kind: 'direct', paragraphs: [`For ${e.bakery ? 'a bakery' : `a ${ind.noun}`}, about ${ind.plan.time.replace(/^about /, '')}, depending on the package (${ind.plan.name}).`], actions: [link(`See the ${ind.navLabel.toLowerCase()} page`, ind.path)], sources: src(P(`ind-${ind.key}#plan`)), confidence: 0.9 }
    }
    const steps = (byDoc.get('process') ?? []).filter((p) => p.section)
    return {
      kind: 'direct',
      paragraphs: ['Most sites are live in about 10 days: Starter in about 5, Business in about 10, and Signature in about 3 weeks.'],
      bullets: steps.map((s) => `${s.section}: ${s.text}`),
      actions: [wa("Namaste Sudip, I'd like a free website demo for my business.", 'Start with a free demo')],
      sources: docSrc('process'), confidence: 0.92,
    }
  }

  function passageAnswer(ids: string[], extra: Partial<Draft> = {}): Draft | null {
    const ps = ids.map(P).filter(Boolean) as SourcePassage[]
    if (!ps.length) return null
    return { kind: 'direct', paragraphs: ps.map((p) => p.text), actions: [], sources: ps.flatMap((p) => src(p)), confidence: 0.9, ...extra }
  }

  function contactAnswer(ctx: AskContext): Draft {
    if (ctx.audience === 'employers') {
      return {
        kind: 'direct', paragraphs: ['Email is best for roles. I’m open to junior roles, remote or in Nepal.'],
        facts: [{ label: 'Email', value: EMAIL }, { label: 'LinkedIn', value: LINKEDIN.replace('https://', '') }, { label: 'GitHub', value: GITHUB.replace('https://', '') }],
        actions: [{ label: 'Email me', href: `mailto:${EMAIL}`, kind: 'email' }, { label: 'LinkedIn', href: LINKEDIN, kind: 'link' }, { label: 'CV (PDF)', href: CV_URL, kind: 'download' }],
        sources: src(P('contact')), confidence: 0.95,
      }
    }
    return {
      kind: 'direct', paragraphs: ['WhatsApp is fastest. I reply within a day, in Nepali or English, and I can meet you in Lakeside.'],
      facts: [...(PHONE ? [{ label: 'WhatsApp and phone', value: PHONE }] : []), { label: 'Email', value: EMAIL }],
      actions: [wa("Namaste Sudip, I'd like to talk about a website for my business."), ...(PHONE ? [{ label: 'Call', href: `tel:${PHONE.replace(/[^+\d]/g, '')}`, kind: 'tel' as const }] : []), { label: 'Email', href: `mailto:${EMAIL}`, kind: 'email' }],
      sources: src(P('contact')), confidence: 0.95,
    }
  }

  function experienceAnswer(e: Entities): Draft {
    if (e.company) {
      const id = e.company === 'fusemachines' ? 'fusemachines' : 'sanima'
      const ps = byDoc.get(id) ?? []
      const doc = ps[0]
      return {
        kind: 'direct', paragraphs: ps.map((p) => p.text),
        facts: doc?.date ? [{ label: 'When', value: doc.date }] : undefined,
        actions: [link(e.company === 'fusemachines' ? 'Read the CGS case study' : 'See my experience', e.company === 'fusemachines' ? '/about' : '/ai#experience')],
        sources: src(doc), confidence: 0.94,
      }
    }
    const f = byDoc.get('fusemachines')?.[0]
    const s = byDoc.get('sanima')?.[0]
    return {
      kind: 'direct', paragraphs: ['Two internships in 2026, both building with LLMs.'],
      facts: [
        { label: `${f?.title} · ${f?.date}`, value: 'Backend engineering on the Content Generation System: Python and FastAPI services, LangGraph workflows, LLM integration, document ingestion and retrieval.' },
        { label: `${s?.title} · ${s?.date}`, value: 'Built a cover-letter generator on the Gemini API that drafts a tailored letter from a PDF CV and a job description.' },
      ],
      actions: [link('See my AI profile', '/ai#experience'), { label: 'CV (PDF)', href: CV_URL, kind: 'download' }],
      sources: [...src(f), ...src(s)], confidence: 0.93,
    }
  }

  function skillCheck(e: Entities): Draft | null {
    const tech = TECHS.find((t) => t.label === e.tech)
    if (!tech) return null
    if (tech.evidence) {
      return {
        kind: 'direct', paragraphs: [`Yes. ${tech.evidence}`],
        actions: [link('See my skills', '/ai#capabilities')],
        sources: tech.sources.flatMap((d) => docSrc(d)), confidence: 0.92,
      }
    }
    return {
      kind: 'direct',
      paragraphs: [tech.notListed ?? `${tech.label} isn’t something I’ve listed, so I won’t claim it. The closest thing I’ve worked with is ${tech.nearest}.`],
      actions: tech.notListed ? [] : [link('See what I do work with', '/ai#capabilities')],
      sources: tech.notListed ? [] : docSrc('skills'), confidence: 0.86,
    }
  }

  function direct(intent: Intent, e: Entities, ctx: AskContext, q: string, hits: Hit[]): Draft | null {
    const qn = q.toLowerCase()
    // "Can customers pay an advance for cakes?" is better answered by the café page's own FAQ.
    const top = hits[0]
    if (e.industry && ['payment', 'care', 'ownership', 'languages', 'extras'].includes(intent) && top?.passage.docId === `ind-${e.industry}` && top.passage.type === 'faq' && top.parts.coverage >= 0.5) {
      return passageAnswer([top.passage.id], { actions: [link(`See the ${industries[e.industry].navLabel.toLowerCase()} page`, industries[e.industry].path)] })
    }
    switch (intent) {
      case 'greeting':
        return { kind: 'smalltalk', paragraphs: [ctx.audience === 'employers' ? 'Namaste! Ask me about my experience, projects or skills. Answers come straight from this site.' : 'Namaste! Ask me about prices, timelines or what a website for your business would include. Answers come straight from this site.'], actions: [], sources: [], confidence: 0.99, followups: SUGGESTIONS[ctx.audience].slice(0, 3) }
      case 'thanks':
        return { kind: 'smalltalk', paragraphs: ['You’re welcome. Anything else?'], actions: [], sources: [], confidence: 0.99 }
      case 'bye':
        return { kind: 'smalltalk', paragraphs: ['Thanks for stopping by. Message me any time.'], actions: ctx.audience === 'employers' ? [{ label: 'Email me', href: `mailto:${EMAIL}`, kind: 'email' }] : [wa('Namaste Sudip!')], sources: [], confidence: 0.99 }
      case 'price': return priceAnswer(e, q)
      case 'recommend': return recommendAnswer(e, q)
      case 'compare': return compareAnswer(e)
      case 'timeline': return timelineAnswer(e)
      case 'payment': {
        // "Can customers pay by eSewa?" is about the site taking payments, not about paying me.
        if (/\b(customers?|guests?|travell?ers?|qr|online|in (the |my )?(website|site)|on (the |my )?(website|site))\b/.test(qn)) {
          const h = hits.find((x) => x.passage.docId.startsWith('ind-') && /Khalti|eSewa|Fonepay/.test(x.passage.text))
          if (h) return passageAnswer([h.passage.id], { actions: [link('See the page', h.passage.url)] })
        }
        return passageAnswer(['studio-faq#how-do-i-pay'], { actions: [link('See pricing', '/pricing')] })
      }
      case 'extras':
        return passageAnswer(['studio-faq#what-else-will-i-pay-for', 'care-plan'], { actions: [link('See pricing', '/pricing')] })
      case 'google':
        return passageAnswer(['studio-faq#will-my-business-show-up-on-google-maps-and-google-search'], { actions: [link('Compare packages', '/pricing')] })
      case 'ownership':
        return passageAnswer(['studio-faq#who-owns-the-website', 'studio-faq#what-else-will-i-pay-for'])
      case 'care': {
        const ids = /\b(change|edit|update)\b.*\b(price|menu|rate)/.test(qn) || /\bmyself|ourselves\b/.test(qn) ? ['ind-cafes#faq-1', 'care-plan'] : ['care-plan', 'studio-faq#what-about-changes-after-launch']
        return passageAnswer(ids, { actions: [link('See pricing', '/pricing')] })
      }
      case 'offer': {
        const fixed = 'Prices are fixed in writing after the free demo, and only change if you ask for something new.'
        return founding
          ? { kind: 'direct', paragraphs: [`${fixed} The one discount is the founding offer: my first ${FOUNDING_SPOTS} Pokhara clients get 30% off any package in exchange for an honest review.`], facts: packages.map((p) => ({ label: p.name, value: `${p.price} → about ${discounted(p.price)}` })), actions: [wa("Namaste Sudip, I'd like to be one of your founding clients.", 'Claim a founding spot')], sources: [...src(P('founding-offer')), ...src(P('studio-faq#is-the-price-really-fixed'))], confidence: 0.92 }
          : passageAnswer(['studio-faq#is-the-price-really-fixed'])
      }
      case 'contact': return contactAnswer(ctx)
      case 'location':
        return passageAnswer(['bio#working-with-me', ...(/\boutside|kathmandu|other|elsewhere|remote\b/.test(qn) ? ['studio-faq#do-you-work-outside-pokhara'] : [])])
      case 'languages':
        return /\b(speak|talk|understand|communicate)\b/.test(qn)
          ? passageAnswer(['bio#working-with-me'], { actions: [wa('Namaste Sudip!', 'Message me in Nepali or English')] })
          : passageAnswer(['studio-faq#do-you-make-websites-in-nepali-or-other-languages'])
      case 'process': {
        if (e.industry && /\bdemo\b/.test(qn)) {
          const ind = industries[e.industry]
          return { kind: 'direct', paragraphs: [`Yes. The ${ind.navLabel.toLowerCase()} page has a demo you can tap: ${ind.demoNote.charAt(0).toLowerCase()}${ind.demoNote.slice(1)}`, 'For your own free demo, send me your business name and I’ll make one with your name, menu or rooms.'], actions: [link(`Open the ${ind.navLabel.toLowerCase()} demo`, ind.path), wa(`Namaste Sudip, I'd like a free website demo for my ${e.bakery ? 'bakery' : ind.noun}.`, 'Get my own demo')], sources: src(P(`ind-${ind.key}`)), confidence: 0.92 }
        }
        const steps = (byDoc.get('process') ?? []).filter((p) => p.section)
        return { kind: 'direct', paragraphs: ['Four steps, and you see a free demo before you pay anything.'], bullets: steps.map((s) => `${s.section}: ${s.text}`), actions: [wa("Namaste Sudip, I'd like a free website demo for my business.", 'Start with a free demo')], sources: docSrc('process'), confidence: 0.93 }
      }
      case 'work': {
        const ids = ['mount-sky', 'mount-sky#the-approach', ...(e.industry === 'treks' ? [] : [])]
        return passageAnswer(ids, { actions: [link('Open the Mount Sky case study', '/work/mount-sky')], ...(ctx.audience === 'employers' ? { followups: ['What did you do at Fusemachines?', 'How does the CGS retrieval work?', 'How does this search work?'] } : {}) })
      }
      case 'industry': return e.industry ? (() => {
        const ind = industries[e.industry!]
        return { kind: 'direct' as const, paragraphs: [`${ind.title}. ${ind.sub}`, `I’d suggest ${ind.plan.name}, from ${ind.plan.price}. Live in ${ind.plan.time}.`], bullets: ind.included, actions: [link(`See the ${ind.navLabel.toLowerCase()} page`, ind.path), wa(`Namaste Sudip, I'd like a free website demo for my ${e.bakery ? 'bakery' : ind.noun}.`, 'Get a free demo')], sources: src(P(`ind-${ind.key}`)), confidence: 0.9 }
      })() : null
      case 'about':
        return passageAnswer(['bio', 'bio#two-kinds-of-work'], { actions: ctx.audience === 'employers' ? [link('See my AI profile', '/ai')] : [link('See my work', '/work/mount-sky')] })
      case 'pitch':
        return {
          kind: 'direct',
          paragraphs: ['Here are the facts, so you can judge for yourself.'],
          bullets: [
            'I’ve worked on a real LLM backend: the Content Generation System at Fusemachines, with FastAPI, LangGraph workflows, and retrieval on pgvector and PostgreSQL full-text search.',
            'I’ve built an LLM tool end to end: a Gemini cover-letter generator at Sanima Bank that reads a PDF CV and a job description.',
            'I wrote the search engine you’re using now, from tokeniser to ranking, with no libraries.',
            'I say what I contributed and what I didn’t. The CGS case study marks each part as implemented, partial or proposed.',
          ],
          actions: [{ label: 'CV (PDF)', href: CV_URL, kind: 'download' }, link('Read the CGS case study', '/about'), { label: 'Email me', href: `mailto:${EMAIL}`, kind: 'email' }],
          sources: [...docSrc('fusemachines'), ...docSrc('sanima'), ...docSrc('ask-engine')], confidence: 0.9,
        }
      case 'hire':
        return passageAnswer(['skills#roles-i-m-looking-for'], { actions: [{ label: 'Email me', href: `mailto:${EMAIL}`, kind: 'email' }, { label: 'CV (PDF)', href: CV_URL, kind: 'download' }, { label: 'LinkedIn', href: LINKEDIN, kind: 'link' }] })
      case 'experience': return experienceAnswer(e)
      case 'education': {
        const ps = byDoc.get('education') ?? []
        const marks = /\b(gpa|percentage|marks|grade|grades|score|cgpa)\b/.test(qn)
        return { kind: 'direct', paragraphs: [marks ? 'My BSc CSIT transcript percentage is 74.5%. I graduated from Tribhuvan University in 2026.' : 'I graduated in 2026 with a BSc in Computer Science and Information Technology from Tribhuvan University.'], facts: ps.map((p) => ({ label: p.section ?? p.title, value: p.text })), actions: [link('See my AI profile', '/ai#education')], sources: src(ps[0]), confidence: 0.94 }
      }
      case 'skill_check': return skillCheck(e)
      case 'skills': {
        const ps = (byDoc.get('skills') ?? []).filter((p) => p.section && !/roles/i.test(p.section))
        return { kind: 'direct', paragraphs: ['Mostly LLM applications, retrieval and Python backends.'], facts: ps.map((p) => ({ label: p.section!, value: p.text })), actions: [link('See my AI profile', '/ai#capabilities'), { label: 'CV (PDF)', href: CV_URL, kind: 'download' }], sources: src(ps[0]), confidence: 0.93 }
      }
      case 'projects': {
        const order = ctx.audience === 'clients' ? ['mount-sky', 'ask-engine', 'cgs', 'cover-letter'] : ['cgs', 'cover-letter', 'ask-engine', 'mount-sky']
        const docs = order.map((d) => byDoc.get(d)?.[0]).filter(Boolean) as SourcePassage[]
        return { kind: 'direct', paragraphs: ['Here’s what I’ve built.'], facts: docs.map((d) => ({ label: d.title, value: sentences(d.text)[0] })), actions: [link('Read the CGS case study', '/about'), link('See the Mount Sky website', '/work/mount-sky')], sources: docs.flatMap((d) => src(d)), confidence: 0.92 }
      }
      case 'cv':
        return { kind: 'direct', paragraphs: ['Here’s my CV as a PDF. It covers my Fusemachines and Sanima Bank internships, my projects and my BSc CSIT.'], actions: [{ label: 'Open my CV (PDF)', href: CV_URL, kind: 'download' }, { label: 'Email me', href: `mailto:${EMAIL}`, kind: 'email' }], sources: docSrc('fusemachines'), confidence: 0.96 }
      case 'engine': {
        const ps = byDoc.get('ask-engine') ?? []
        return { kind: 'direct', paragraphs: [...ps.slice(0, 2).map((p) => p.text), `Right now it’s searching ${passages.length} passages and ${index.vocab.size.toLocaleString('en')} words, and the index was built in ${buildMs.toFixed(1)} ms when you opened this box. Open “How this was answered” under any answer to see the working.`], actions: [link('Read more', '/ask')], sources: src(ps[0]), confidence: 0.95 }
      }
      default: return null
    }
  }

  // ---------- answers picked from passages ----------

  function extractive(hits: Hit[], stems: Set<string>): Draft | null {
    if (!hits.length) return null
    const top = hits[0]
    if (top.passage.type === 'faq' && top.parts.coverage >= 0.5) {
      return { kind: 'passages', paragraphs: [top.passage.text], actions: [], sources: src(top.passage), confidence: 0 }
    }
    // A short passage that clearly answers the question reads best whole.
    const clear = !hits[1] || top.score >= hits[1].score * 1.25 || top.parts.coverage >= 0.8
    if (top.passage.text.length <= 650 && clear) {
      return { kind: 'passages', paragraphs: [top.passage.text], actions: [], sources: src(top.passage), confidence: 0 }
    }
    const pool = hits.filter((h) => h.score >= top.score * 0.4).slice(0, 3)
    const cands: { s: string; score: number; p: SourcePassage; rank: number; toks: Set<string> }[] = []
    pool.forEach((h, rank) => {
      sentences(h.passage.text).forEach((s, i) => {
        const toks = tokenize(s)
        const matched = new Set(toks.filter((t) => stems.has(t.stem)).map((t) => t.stem))
        if (!matched.size) return
        let score = 0
        for (const m of matched) score += index.idf(m)
        score *= (h.score / top.score) * (i === 0 ? 1.1 : 1)
        cands.push({ s, score, p: h.passage, rank, toks: new Set(toks.map((t) => t.stem)) })
      })
    })
    cands.sort((a, b) => b.score - a.score)
    const chosen: typeof cands = []
    let chars = 0
    for (const c of cands) {
      if (chosen.length >= 3 || chars + c.s.length > 460) continue
      const redundant = chosen.some((x) => {
        const inter = [...c.toks].filter((t) => x.toks.has(t)).length
        return inter / Math.max(1, Math.min(c.toks.size, x.toks.size)) > 0.6
      })
      if (redundant || c.score < (chosen[0]?.score ?? 0) * 0.35) continue
      chosen.push(c)
      chars += c.s.length
    }
    if (!chosen.length) chosen.push({ s: snippet(top.passage.text, stems, 300), score: 0, p: top.passage, rank: 0, toks: new Set() })
    // Best sentence first; sentences from the same passage stay together in their original order.
    const used = [...new Map(chosen.map((c) => [c.p.id, c.p])).values()]
    chosen.sort((a, b) => used.indexOf(a.p) - used.indexOf(b.p) || a.p.text.indexOf(a.s) - b.p.text.indexOf(b.s))
    return { kind: 'passages', paragraphs: used.map((p) => chosen.filter((c) => c.p.id === p.id).map((c) => c.s).join(' ')), actions: [], sources: used.flatMap((p) => src(p)), confidence: 0 }
  }

  function ask(query: string, ctx: AskContext): { answer: Answer; context: AskContext } {
    const t0 = now()
    const q = query.trim().slice(0, 300)
    // "How does X work?": here "work" is grammar, not a topic.
    const searchable = q.replace(/\b(how (do|does|did|will|would|can|could) .+?) work(s|ed|ing)?\b/i, '$1')
    const { terms, tokens } = index.terms(searchable)
    // Read the question with its typos fixed, so "prise" or "busines" still find their intent.
    let fixed = q
    for (const t of tokens) if (t.note) fixed = fixed.replace(new RegExp(`\\b${t.surface}\\b`, 'i'), t.note.replace(/^read as “|”$/g, ''))
    const { ranked, entities, carried } = detectIntent(fixed, ctx)
    let intent = ranked[0].intent
    // Only lean towards an intent's pages when we're fairly sure of the intent.
    const boost = ranked[0].score >= 2 ? BOOST[intent] : undefined
    const prior = (p: SourcePassage) => {
      let f = p.audience === 'both' ? 1 : p.audience === ctx.audience ? 1.12 : 0.86
      if (boost) f *= boost(p)
      if (entities.company && p.docId === (entities.company === 'fusemachines' ? 'fusemachines' : 'sanima')) f *= 1.8
      if (entities.industry && p.docId === `ind-${entities.industry}`) f *= 1.5
      return f
    }
    const hits = index.search(terms, { prior, limit: 12 })
    const stems = new Set(terms.filter((t) => t.via !== 'concept').map((t) => t.stem))

    let draft: Draft | null = ranked[0].score >= 2 || ['greeting', 'thanks', 'bye'].includes(intent) ? direct(intent, entities, ctx, fixed, hits) : null
    if (!draft) {
      const ex = extractive(hits, new Set([...stems, ...terms.map((t) => t.stem)]))
      if (ex) {
        const top = hits[0]
        // Confidence: a strong score, most of the question's words matched, and not only through typo guesses.
        const typed = terms.filter((t) => t.via === 'typed' && !t.stem.startsWith('~'))
        const typedHit = typed.length ? typed.filter((t) => top.matched.includes(t.stem)).length / typed.length : 0
        const conf = Math.min(0.92, (top.score / (top.score + 2.4)) * (0.3 + 0.7 * top.parts.coverage) * (0.35 + 0.65 * typedHit) * 2)
        draft = { ...ex, confidence: conf }
        if (intent !== 'search' && ranked[0].score < 2) intent = 'search'
      }
    }
    if (!draft || draft.confidence < UNSURE_BELOW) {
      const fixes = tokens.filter((t) => t.note)
      const related = hits.slice(0, 3)
      draft = {
        kind: 'unsure',
        paragraphs: [
          fixes.length ? `I couldn’t find a clear answer, even reading ${fixes.map((f) => `“${f.surface}” as ${f.note!.replace('read as ', '')}`).join(' and ')}.` : 'I couldn’t find that on this site, and I’d rather not guess.',
          ctx.audience === 'employers' ? 'Email me and I’ll answer it myself.' : 'Send it to me on WhatsApp and I’ll answer it myself.',
        ],
        actions: ctx.audience === 'employers' ? [{ label: 'Email this question', href: `mailto:${EMAIL}?subject=${encodeURIComponent('A question from your site')}&body=${encodeURIComponent(q)}`, kind: 'email' }] : [wa(`Namaste Sudip, I asked your site: "${q}"`, 'Ask Sudip on WhatsApp')],
        sources: related.flatMap((h) => src(h.passage)),
        followups: SUGGESTIONS[ctx.audience].slice(0, 3),
        confidence: draft?.confidence ?? 0,
      }
      intent = 'search'
    }

    // Keep the question's own words highlighted in the answer.
    const followups = (draft.followups ?? FOLLOWUPS[intent] ?? SUGGESTIONS[ctx.audience].slice(0, 3)).filter((f) => f.toLowerCase() !== q.toLowerCase()).slice(0, 3)
    const ms = now() - t0
    const answer: Answer = {
      ...draft,
      intent,
      followups,
      sources: [...new Map(draft.sources.map((s) => [s.id, s])).values()].slice(0, 4),
      highlight: [...stems],
      trace: {
        ms, query: q, tokens,
        expansions: terms.filter((t) => t.via !== 'typed').map((t) => ({ term: t.stem, from: t.from, via: t.via, weight: t.weight })),
        intents: ranked.slice(0, 4), entities, carried,
        hits: hits.slice(0, 5).map((h) => ({ id: h.passage.id, title: h.passage.section ? `${h.passage.title} › ${h.passage.section}` : h.passage.title, score: h.score, parts: h.parts })),
        passages: passages.length, vocabulary: index.vocab.size,
      },
    }
    const keep: Intent[] = ['price', 'compare', 'recommend', 'timeline', 'industry', 'experience', 'skill_check']
    const context: AskContext = {
      audience: ctx.audience,
      intent: keep.includes(intent) ? intent : ctx.intent,
      entities: { ...(ctx.entities ?? { packages: [] }), ...Object.fromEntries(Object.entries(entities).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length))) } as Entities,
      history: [...(ctx.history ?? []), q].slice(-6),
    }
    return { answer, context }
  }

  /** Search-as-you-type: the best passage per page, with a snippet. */
  function search(query: string, audience: AskContext['audience'], limit = 6): SearchResult[] {
    const { terms } = index.terms(query, { prefix: true })
    const hits = index.search(terms, { prior: (p) => (p.audience === 'both' ? 1 : p.audience === audience ? 1.15 : 0.85), limit: 30 })
    const stems = terms.filter((t) => t.via !== 'concept').map((t) => t.stem)
    const seen = new Set<string>()
    const out: SearchResult[] = []
    for (const h of hits) {
      if (seen.has(h.passage.docId)) continue
      seen.add(h.passage.docId)
      out.push({ id: h.passage.id, title: h.passage.title, section: h.passage.section, url: h.passage.url, type: h.passage.type, snippet: snippet(h.passage.text, stems), score: h.score, stems })
      if (out.length >= limit) break
    }
    return out
  }

  /** Suggested questions that match what's being typed. */
  function suggest(query: string, audience: AskContext['audience'], limit = 3): string[] {
    const qs = tokenize(query)
    if (!qs.length) return SUGGESTIONS[audience].slice(0, 4)
    const pool = [...SUGGESTIONS[audience], ...SUGGESTIONS[audience === 'clients' ? 'employers' : 'clients']]
    return pool
      .map((s, i) => {
        const st = tokenize(s)
        let score = 0
        for (const q of qs) if (st.some((t) => t.stem === q.stem || t.surface.startsWith(q.surface))) score += 1
        return { s, score: score - i * 0.001 }
      })
      .filter((x) => x.score >= Math.max(1, qs.length * 0.5))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.s)
  }

  return { ask, search, suggest, stats: { passages: passages.length, vocabulary: index.vocab.size, terms: index.termCount, buildMs } }
}

export type Engine = ReturnType<typeof createEngine>
