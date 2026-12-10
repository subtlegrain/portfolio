/**
 * The Ask engine's public API.
 *
 *   const engine = createEngine()
 *   const { answer, context } = engine.ask('Do you know LangGraph?', {})
 *
 * Everything runs in the browser from bundled data. Nothing is sent anywhere.
 * Replies are retrieved, not generated: every sentence comes from this site's
 * content or from structured data, so the engine can't invent facts.
 */
import { corpus } from './corpus.ts'
import { detectIntent } from './intents.ts'
import { SUGGESTIONS, TECHS } from './lexicon.ts'
import { SearchIndex, snippet } from './search.ts'
import { sentences, tokenize } from './text.ts'
import type { Action, Answer, AskContext, Entities, Hit, Intent, SourcePassage } from './types.ts'
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '../profile.ts'

export type { Answer, AskContext }

/** Below this confidence the engine says it isn't sure instead of guessing. */
const UNSURE_BELOW = 0.45

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())

const BOOST: Partial<Record<Intent, (p: SourcePassage) => number>> = {
  contact: (p) => (p.type === 'contact' ? 2.2 : 1),
  experience: (p) => (p.type === 'experience' ? 1.8 : 1),
  education: (p) => (p.type === 'education' ? 2.2 : 1),
  skills: (p) => (p.type === 'skills' ? 1.8 : p.type === 'project' ? 1.15 : 1),
  skill_check: (p) => (p.type === 'skills' || p.type === 'project' || p.type === 'experience' ? 1.4 : 1),
  projects: (p) => (p.type === 'project' ? 1.8 : 1),
  engine: (p) => (p.docId === 'ask-engine' ? 2.6 : 1),
  about: (p) => (p.type === 'bio' ? 2.2 : 1),
  location: (p) => (p.type === 'bio' ? 1.6 : 1),
  hire: (p) => (p.type === 'skills' ? 1.6 : 1),
}

const FOLLOWUPS: Partial<Record<Intent, string[]>> = {
  greeting: ['What did you do at Fusemachines?', 'Do you want to work with us?', 'What are your skills?'],
  interest: ['Why should we hire you?', 'What did you do at Fusemachines?', 'Can I see your CV?'],
  salary: ['Are you open to remote roles?', 'Can I see your CV?', 'Why should we hire you?'],
  contact: ['Are you open to remote roles?', 'Can I see your CV?', 'What did you do at Fusemachines?'],
  location: ['Are you open to remote roles?', 'How can I contact you?', 'What are your skills?'],
  languages: ['Where are you based?', 'How can I contact you?', 'What are your skills?'],
  about: ['What did you do at Fusemachines?', 'What are your skills?', 'Why should we hire you?'],
  pitch: ['What did you do at Fusemachines?', 'Why should we hire you?', 'Can I see your CV?'],
  hire: ['What did you do at Fusemachines?', 'What are your skills?', 'Can I see your CV?'],
  experience: ['How does the CGS retrieval work?', 'What are your skills?', 'Where did you study?'],
  education: ['What did you do at Fusemachines?', 'What are your skills?', 'Are you open to remote roles?'],
  skill_check: ['What are your skills?', 'What did you do at Fusemachines?', 'Can I see your CV?'],
  skills: ['Do you know LangGraph?', 'How does the CGS retrieval work?', 'Are you open to remote roles?'],
  projects: ['How does the CGS retrieval work?', 'Why should we hire you?', 'What are your skills?'],
  cv: ['What did you do at Fusemachines?', 'Are you open to remote roles?', 'How can I contact you?'],
  engine: ['What did you do at Fusemachines?', 'What are your skills?', 'Why should we hire you?'],
}

type Draft = { kind: Answer['kind']; text: string; actions: Action[]; sources: Answer['sources']; confidence: number; followups?: string[]; locked?: boolean }

const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n')
const email = (label = 'Email me'): Action => ({ label, href: `mailto:${EMAIL}`, kind: 'email' })
const cv: Action = { label: 'CV (PDF)', href: CV_URL, kind: 'download' }
const link = (label: string, href: string): Action => ({ label, href, kind: 'link' })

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
  const doc = (id: string) => byDoc.get(id) ?? []
  const first = (id: string) => doc(id)[0]

  function passageReply(ids: string[], extra: Partial<Draft> = {}): Draft | null {
    const ps = ids.map(P).filter(Boolean) as SourcePassage[]
    if (!ps.length) return null
    return { kind: 'direct', text: ps.map((p) => p.text).join('\n\n'), actions: [], sources: ps.flatMap(src), confidence: 0.9, ...extra }
  }

  function experience(e: Entities): Draft {
    if (e.company === 'fusemachines') {
      return {
        kind: 'direct',
        text: [
          'At Fusemachines Nepal I was an AI Engineering intern, from August to November 2026.',
          'I worked on the backend of their Content Generation System, which turns an instructor’s brief and PDFs into course content. My work was Python and FastAPI services, LangGraph workflows, LLM integration, structured generation and validation, and document ingestion and retrieval.',
          'To be clear about my part: I contributed to the backend and AI workflows. I didn’t build or own the whole system, and the code is private, so I wrote up the architecture as a case study instead.',
        ].join('\n\n'),
        actions: [link('Read the CGS case study', '/about')],
        sources: src(first('fusemachines')), confidence: 0.94,
        followups: ['How does the CGS retrieval work?', 'Do you know LangGraph?', 'What did you do at Sanima Bank?'],
      }
    }
    if (e.company === 'sanima') {
      return {
        kind: 'direct',
        text: [
          'At Sanima Bank I was a Core IT intern, from June to August 2026.',
          'The main thing I built there was a cover-letter generator on the Gemini API. You give it a PDF CV and a job description, and it drafts a letter tailored to that job.',
          'I also worked with IT operations and picked up networking basics.',
        ].join('\n\n'),
        actions: [link('See my experience', '/#experience')],
        sources: src(first('sanima')), confidence: 0.94,
        followups: ['What did you do at Fusemachines?', 'Have you used Gemini?', 'What are your skills?'],
      }
    }
    return {
      kind: 'direct',
      text: `Two internships so far, both hands-on with LLMs:\n\n${bullets([
        '**Fusemachines Nepal**, Aug to Nov 2026: backend engineering on their Content Generation System, with FastAPI services, LangGraph workflows and retrieval.',
        '**Sanima Bank**, Jun to Aug 2026: I built a cover-letter generator on the Gemini API.',
      ])}\n\nWant me to go deeper into either one?`,
      actions: [cv],
      sources: [...src(first('fusemachines')), ...src(first('sanima'))], confidence: 0.93,
      followups: ['What did you do at Fusemachines?', 'What did you do at Sanima Bank?', 'What are your skills?'],
    }
  }

  function skillCheck(e: Entities): Draft | null {
    const tech = TECHS.find((t) => t.label === e.tech)
    if (!tech) return null
    if (tech.evidence) return { kind: 'direct', text: `Yes! ${tech.evidence}`, actions: [], sources: tech.sources.flatMap((d) => src(first(d))), confidence: 0.92 }
    return {
      kind: 'direct',
      locked: true,
      text: tech.notListed ?? `Honestly, ${tech.label} isn’t on my list of skills, and I’d rather not oversell myself.\n\nThe closest thing I’ve worked with is ${tech.nearest}.`,
      actions: [], sources: [], confidence: 0.86,
    }
  }

  function direct(intent: Intent, e: Entities, q: string): Draft | null {
    const qn = q.toLowerCase()
    const say = (text: string, extra: Partial<Draft> = {}): Draft => ({ kind: 'direct', text, actions: [], sources: [], confidence: 0.94, ...extra })
    switch (intent) {
      case 'greeting':
        return say('Hey! I’m Sudip, or at least the AI version of me.\n\nAsk me anything about my work: what I built at Fusemachines, the stack I use, or whether I’d fit your team.', { kind: 'smalltalk' })
      case 'howareyou':
        return say('Doing well, thanks for asking!\n\nWhat brings you here? Hiring, or just looking around?', { kind: 'smalltalk', followups: ['We’re hiring', 'What did you do at Fusemachines?', 'What are your skills?'] })
      case 'thanks':
        return say('Anytime! Anything else you’d like to know?', { kind: 'smalltalk' })
      case 'bye':
        return say('Thanks for stopping by! If something here clicked, my inbox is always open.', { kind: 'smalltalk', actions: [email()] })
      case 'interest':
        return say('I’d love to hear more!\n\nI’m looking for junior roles in AI engineering or Python backend work, remote or in Nepal.\n\nTell me a bit about the team and the role over email, and the real me will get back to you quickly.', {
          actions: [{ label: 'Email Sudip', href: `mailto:${EMAIL}?subject=${encodeURIComponent('A role you might like')}`, kind: 'email' }, cv],
          followups: ['Why should we hire you?', 'What did you do at Fusemachines?', 'What are your skills?'],
        })
      case 'salary':
        return say('Happy to talk about that once we both know it’s a good fit.\n\nSend me the role details over email and we can take it from there.', { actions: [email()] })
      case 'contact':
        return say(`Email’s the best way to reach me: **${EMAIL}**. I read everything myself.\n\nI’m also on LinkedIn and GitHub if you want to look around.`, { actions: [email(), link('LinkedIn', LINKEDIN), link('GitHub', GITHUB)], sources: src(P('contact')) })
      case 'location':
        return say('I’m based in Pokhara, Nepal.\n\nI’m open to junior roles either remote or in Nepal, so location shouldn’t get in the way.', { sources: src(P('bio#where-i-work')) })
      case 'languages':
        return say('Yes, I work in both English and Nepali.', { sources: src(P('bio#where-i-work')) })
      case 'about':
        return say('I’m Sudip, a 23-year-old AI engineer and Python backend developer from Pokhara, Nepal.\n\nI build LLM applications, retrieval systems and the backend services around them. Most recently I was an AI Engineering intern at Fusemachines, working on their Content Generation System.\n\nAnything specific you’d like to dig into?', { actions: [cv], sources: src(P('bio')), followups: ['What did you do at Fusemachines?', 'What are your skills?', 'Why should we hire you?'] })
      case 'pitch':
        return say(`Fair question. Here’s what I’d point to:\n\n${bullets([
          'I’ve worked on a real LLM backend: the Content Generation System at Fusemachines, with FastAPI, LangGraph workflows, and retrieval on pgvector and PostgreSQL.',
          'I’ve built an LLM tool end to end: a Gemini cover-letter generator at Sanima Bank.',
          'I built this chat myself, from the tokeniser to the ranking.',
          'I’m upfront about what I did and didn’t do. My CGS case study marks each part as implemented, partial or proposed.',
        ])}\n\nBut honestly, the best way to judge is a conversation.`, { actions: [cv, email()], sources: [...src(first('fusemachines')), ...src(first('sanima'))], confidence: 0.9 })
      case 'hire':
        return say(`I’m looking for junior roles in:\n\n${bullets(['AI and automation engineering', 'Python backend development', 'LLM applications, agents and RAG', 'Workflow automation and API integrations'])}\n\nRemote or in Nepal both work for me. Got something in mind?`, { actions: [email(), cv], sources: src(P('skills#roles-i-m-looking-for')), followups: ['We’re hiring', 'Why should we hire you?', 'What are your skills?'] })
      case 'experience':
        return experience(e)
      case 'education':
        return /\b(gpa|percentage|marks|grade|grades|score|cgpa)\b/.test(qn)
          ? say('74.5% in my BSc CSIT, from Tribhuvan University in 2026.', { sources: src(first('education')) })
          : say('I did my BSc in Computer Science and Information Technology (CSIT) at Trinity International College, under Tribhuvan University, and graduated in 2026 with 74.5%.\n\nBefore that, +2 Science at Khwopa Higher Secondary School.', { sources: src(first('education')) })
      case 'skill_check':
        return skillCheck(e)
      case 'skills':
        return say(`My core is LLM applications, retrieval and Python backends:\n\n${bullets([
          '**LLMs and agents**: LangGraph workflows, LLM API integration (Gemini and OpenAI-compatible), structured generation and validation',
          '**Retrieval**: document ingestion and chunking, embeddings with pgvector, hybrid search with Reciprocal Rank Fusion',
          '**Backend**: Python, FastAPI, PostgreSQL, SQLAlchemy and Pydantic',
        ])}\n\nAsk me about any one and I’ll tell you where I’ve used it.`, { actions: [cv], sources: src(first('skills')), followups: ['Do you know LangGraph?', 'Do you know FastAPI?', 'Do you know Django?'] })
      case 'projects':
        return say(`The ones I’d show you first:\n\n${bullets([
          '**Content Generation System** at Fusemachines: an async backend that turns an instructor’s brief and PDFs into course content.',
          '**Cover-letter generator** at Sanima Bank: a Gemini tool that tailors a letter to a CV and a job description.',
          '**This chat**: I built the engine behind it myself.',
        ])}\n\nWhich one should I tell you more about?`, { actions: [link('Read the CGS case study', '/about')], sources: ['cgs', 'cover-letter', 'ask-engine'].flatMap((d) => src(first(d))), followups: ['How does the CGS retrieval work?', 'Tell me about the cover letter generator', 'What did you do at Fusemachines?'] })
      case 'cv':
        return say('Here you go! It covers both internships, my projects and my degree.', { actions: [{ label: 'Open my CV (PDF)', href: CV_URL, kind: 'download' }, email()] })
      case 'engine':
        return say('I’m an AI version of Sudip. I built the engine behind me myself, and I only know what’s on this portfolio.\n\nFor anything else, the real me is one email away.', { actions: [email()], sources: src(first('ask-engine')), followups: ['What did you do at Fusemachines?', 'What are your skills?', 'Why should we hire you?'] })
      default:
        return null
    }
  }

  /** Builds a reply from the best sentences of the best passages. */
  function extractive(hits: Hit[], stems: Set<string>): Draft | null {
    if (!hits.length) return null
    const top = hits[0]
    const clear = !hits[1] || top.score >= hits[1].score * 1.25 || top.parts.coverage >= 0.8
    if (top.passage.text.length <= 650 && clear) return { kind: 'passages', text: top.passage.text, actions: [], sources: src(top.passage), confidence: 0 }

    const pool = hits.filter((h) => h.score >= top.score * 0.4).slice(0, 3)
    const cands: { s: string; score: number; p: SourcePassage; toks: Set<string> }[] = []
    for (const h of pool) {
      sentences(h.passage.text).forEach((s, i) => {
        const toks = tokenize(s)
        const matched = new Set(toks.filter((t) => stems.has(t.stem)).map((t) => t.stem))
        if (!matched.size) return
        let score = 0
        for (const m of matched) score += index.idf(m)
        cands.push({ s, score: score * (h.score / top.score) * (i === 0 ? 1.1 : 1), p: h.passage, toks: new Set(toks.map((t) => t.stem)) })
      })
    }
    cands.sort((a, b) => b.score - a.score)
    const chosen: typeof cands = []
    let chars = 0
    for (const c of cands) {
      if (chosen.length >= 3 || chars + c.s.length > 460) continue
      const redundant = chosen.some((x) => [...c.toks].filter((t) => x.toks.has(t)).length / Math.max(1, Math.min(c.toks.size, x.toks.size)) > 0.6)
      if (redundant || c.score < (chosen[0]?.score ?? 0) * 0.35) continue
      chosen.push(c)
      chars += c.s.length
    }
    if (!chosen.length) return { kind: 'passages', text: snippet(top.passage.text, stems, 300), actions: [], sources: src(top.passage), confidence: 0 }
    const used = [...new Map(chosen.map((c) => [c.p.id, c.p])).values()]
    chosen.sort((a, b) => used.indexOf(a.p) - used.indexOf(b.p) || a.p.text.indexOf(a.s) - b.p.text.indexOf(b.s))
    return { kind: 'passages', text: used.map((p) => chosen.filter((c) => c.p.id === p.id).map((c) => c.s).join(' ')).join('\n\n'), actions: [], sources: used.flatMap(src), confidence: 0 }
  }

  function ask(query: string, ctx: AskContext): { answer: Answer; context: AskContext } {
    const t0 = now()
    const q = query.trim().slice(0, 300)
    // "How does X work?": here "work" is grammar, not a topic.
    const searchable = q.replace(/\b(how (do|does|did|will|would|can|could) .+?) work(s|ed|ing)?\b/i, '$1')
    const { terms, tokens } = index.terms(searchable)
    // Read the message with its typos fixed, so "langgrph" still finds its intent.
    let fixed = q
    for (const t of tokens) if (t.note) fixed = fixed.replace(new RegExp(`\\b${t.surface}\\b`, 'i'), t.note.replace(/^read as “|”$/g, ''))
    const { ranked, entities, carried } = detectIntent(fixed, ctx)
    let intent = ranked[0].intent
    const boost = ranked[0].score >= 2 ? BOOST[intent] : undefined
    const prior = (p: SourcePassage) => {
      let f = boost ? boost(p) : 1
      if (entities.company && p.docId === (entities.company === 'fusemachines' ? 'fusemachines' : 'sanima')) f *= 1.8
      return f
    }
    const hits = index.search(terms, { prior, limit: 12 })
    const stems = new Set(terms.map((t) => t.stem))

    let draft: Draft | null = ranked[0].score >= 2 || ['greeting', 'howareyou', 'thanks', 'bye'].includes(intent) ? direct(intent, entities, fixed) : null
    if (!draft) {
      const ex = extractive(hits, stems)
      if (ex) {
        const top = hits[0]
        // Confidence: a strong score, most of the message's words matched, and not only through typo guesses.
        const typed = terms.filter((t) => t.via === 'typed' && !t.stem.startsWith('~'))
        const typedHit = typed.length ? typed.filter((t) => top.matched.includes(t.stem)).length / typed.length : 0
        const openers = ['Sure.', 'Good question.', 'Happy to explain.', 'Here’s how it works.']
        if (top.passage.type === 'project') ex.text = `${openers[[...q].reduce((a, c) => a + c.charCodeAt(0), 0) % openers.length]}\n\n${ex.text}`
        draft = { ...ex, confidence: Math.min(0.92, (top.score / (top.score + 2.4)) * (0.3 + 0.7 * top.parts.coverage) * (0.35 + 0.65 * typedHit) * 2) }
        if (ranked[0].score < 2) intent = 'search'
      }
    }
    if (!draft || draft.confidence < UNSURE_BELOW) {
      const fixes = tokens.filter((t) => t.note)
      draft = {
        kind: 'unsure',
        text: 'Hmm, I don’t have a good answer for that, and I’d rather not make something up.\n\nI mostly know about my work: my experience, projects, skills and education. For anything else, the real me can answer over email.',
        actions: [{ label: 'Ask the real me', href: `mailto:${EMAIL}?subject=${encodeURIComponent('A question from your site')}&body=${encodeURIComponent(q)}`, kind: 'email' }],
        sources: [],
        followups: SUGGESTIONS.slice(0, 3),
        confidence: draft?.confidence ?? 0,
      }
      intent = 'search'
    }

    const followups = (draft.followups ?? FOLLOWUPS[intent] ?? SUGGESTIONS.slice(0, 3)).filter((f) => f.toLowerCase() !== q.toLowerCase()).slice(0, 3)
    // The passages behind this answer: the ones it cites, then the best search hits.
    const cited = draft.sources.map((s) => byId.get(s.id)?.text).filter(Boolean) as string[]
    const grounding = [...new Set([...cited, ...hits.slice(0, 3).map((h) => h.passage.text)])].slice(0, 4)
    const answer: Answer = {
      intent, kind: draft.kind, text: draft.text, actions: draft.actions, confidence: draft.confidence, followups, context: grounding,
      ...(draft.locked ? { locked: true } : {}),
      sources: [...new Map(draft.sources.map((s) => [s.id, s])).values()].slice(0, 4),
      trace: {
        ms: now() - t0, query: q, tokens,
        expansions: terms.filter((t) => t.via !== 'typed').map((t) => ({ term: t.stem, from: t.from, via: t.via, weight: t.weight })),
        intents: ranked.slice(0, 4), entities, carried,
        hits: hits.slice(0, 5).map((h) => ({ id: h.passage.id, title: h.passage.section ? `${h.passage.title} › ${h.passage.section}` : h.passage.title, score: h.score, parts: h.parts })),
        passages: passages.length, vocabulary: index.vocab.size,
      },
    }
    const keep: Intent[] = ['experience', 'skill_check']
    const context: AskContext = {
      intent: keep.includes(intent) ? intent : ctx.intent,
      entities: { ...(ctx.entities ?? {}), ...Object.fromEntries(Object.entries(entities).filter(([, v]) => v !== undefined)) },
      history: [...(ctx.history ?? []), q].slice(-6),
    }
    return { answer, context }
  }

  return { ask, stats: { passages: passages.length, vocabulary: index.vocab.size, terms: index.termCount, buildMs } }
}

export type Engine = ReturnType<typeof createEngine>
