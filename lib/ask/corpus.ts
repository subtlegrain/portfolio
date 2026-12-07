/**
 * Everything the Ask engine can search: the compiled markdown in content/,
 * plus passages generated from lib/studio.ts and lib/industries.ts so prices,
 * packages and business-page answers always match what the pages show.
 */
import { contentPassages } from './corpus.generated.ts'
import type { SourcePassage } from './types.ts'
import { carePlan, EMAIL, FOUNDING_SPOTS, GITHUB, LINKEDIN, packages, PHONE, WHATSAPP_NUMBER } from '../studio.ts'
import { industryList } from '../industries.ts'

const INDUSTRY_TAGS: Record<string, string[]> = {
  hotels: ['hotel', 'guesthouse', 'homestay', 'resort', 'lodge', 'rooms', 'booking', 'stay'],
  cafes: ['cafe', 'restaurant', 'bakery', 'cake', 'coffee', 'menu', 'food', 'momo'],
  treks: ['trek', 'tour', 'travel', 'agency', 'paragliding', 'itinerary', 'trip'],
}

function generated(): SourcePassage[] {
  const out: SourcePassage[] = []

  for (const p of packages) {
    out.push({
      id: `pkg-${p.name.toLowerCase()}`,
      docId: `pkg-${p.name.toLowerCase()}`,
      type: 'package',
      title: `${p.name} package`,
      section: null,
      url: '/pricing',
      audience: 'clients',
      tags: [p.name.toLowerCase(), 'package', 'plan', 'price', 'website'],
      text: `${p.name} is from ${p.price}, paid once. ${p.forWho} It includes: ${p.items.join('; ')}. ${p.time}.`,
    })
  }

  out.push({
    id: 'care-plan', docId: 'care-plan', type: 'care', title: 'Care plan', section: null, url: '/pricing',
    audience: 'clients', tags: ['care', 'plan', 'monthly', 'maintenance', 'updates', 'hosting', 'after launch'],
    text: `The care plan is ${carePlan.price}. It covers: ${carePlan.items.join('; ')}. It's optional, and the site stays yours if you stop it.`,
  })

  if (FOUNDING_SPOTS > 0) {
    out.push({
      id: 'founding-offer', docId: 'founding-offer', type: 'offer', title: 'Founding client offer', section: null, url: '/pricing',
      audience: 'clients', tags: ['discount', 'offer', 'deal', 'founding', 'review', 'cheaper', 'off'],
      text: `My first ${FOUNDING_SPOTS} Pokhara clients get 30% off any package in exchange for an honest review.`,
    })
  }

  const ways = [
    WHATSAPP_NUMBER ? `WhatsApp me on ${PHONE || WHATSAPP_NUMBER}` : '',
    PHONE ? `call ${PHONE}` : '',
    `email ${EMAIL}`,
  ].filter(Boolean)
  out.push({
    id: 'contact', docId: 'contact', type: 'contact', title: 'Contact', section: null, url: '#contact',
    audience: 'both', tags: ['contact', 'whatsapp', 'phone', 'email', 'call', 'reach', 'linkedin', 'github', 'message'],
    text: `You can ${ways.join(', or ')}. I'm on LinkedIn at ${LINKEDIN.replace('https://', '')} and GitHub at ${GITHUB.replace('https://', '')}.`,
  })

  for (const ind of industryList) {
    const base = { docId: `ind-${ind.key}`, type: 'industry' as const, title: ind.kicker, url: ind.path, audience: 'clients' as const, tags: INDUSTRY_TAGS[ind.key] }
    out.push({ ...base, id: `ind-${ind.key}`, section: null, text: `${ind.title}. ${ind.sub}` })
    out.push({ ...base, id: `ind-${ind.key}#included`, section: 'What’s included', text: `A ${ind.noun} website includes: ${ind.included.join('; ')}.` })
    out.push({ ...base, id: `ind-${ind.key}#plan`, section: 'Recommended package', text: `${ind.plan.name}, from ${ind.plan.price}. ${ind.plan.text} Live in ${ind.plan.time}.` })
    ind.problems.forEach((p, i) => {
      out.push({ ...base, id: `ind-${ind.key}#problem-${i + 1}`, section: p.pain.replace(/\.$/, ''), text: `${p.pain} ${p.fix}` })
    })
    ind.faqs.forEach(([q, a], i) => {
      out.push({ ...base, type: 'faq', id: `ind-${ind.key}#faq-${i + 1}`, section: q, text: a })
    })
  }
  return out
}

let cache: SourcePassage[] | null = null
export function corpus(): SourcePassage[] {
  if (!cache) {
    const all = [...contentPassages, ...generated()]
    // The same question can appear on several pages (e.g. "Who owns the website?"). Keep the first.
    const seen = new Set<string>()
    cache = all.filter((p) => {
      const key = p.type === 'faq' && p.section ? p.section.toLowerCase() : p.id
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
  return cache
}
