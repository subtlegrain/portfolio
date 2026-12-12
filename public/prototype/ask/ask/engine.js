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
import { corpus } from "./corpus.js";
import { detectIntent } from "./intents.js";
import { SUGGESTIONS, TECHS } from "./lexicon.js";
import { SearchIndex, snippet } from "./search.js";
import { sentences, tokenize } from "./text.js";
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from "../profile.js";
/** Below this confidence the engine says it isn't sure instead of guessing. */
const UNSURE_BELOW = 0.45;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const BOOST = {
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
};
const FOLLOWUPS = {
    greeting: ['What did you do at Fusemachines?', 'What are your skills?', 'How does this chat work?'],
    contact: ['Are you open to remote roles?', 'Can I see your CV?', 'What did you do at Fusemachines?'],
    location: ['Are you open to remote roles?', 'How can I contact you?', 'What are your skills?'],
    languages: ['Where are you based?', 'How can I contact you?', 'What are your skills?'],
    about: ['What did you do at Fusemachines?', 'What are your skills?', 'Why should we hire you?'],
    pitch: ['What did you do at Fusemachines?', 'How does this chat work?', 'Can I see your CV?'],
    hire: ['What did you do at Fusemachines?', 'What are your skills?', 'Can I see your CV?'],
    experience: ['How does the CGS retrieval work?', 'What are your skills?', 'Where did you study?'],
    education: ['What did you do at Fusemachines?', 'What are your skills?', 'Are you open to remote roles?'],
    skill_check: ['What are your skills?', 'What did you do at Fusemachines?', 'Can I see your CV?'],
    skills: ['Do you know LangGraph?', 'How does the CGS retrieval work?', 'Are you open to remote roles?'],
    projects: ['How does the CGS retrieval work?', 'How does this chat work?', 'What are your skills?'],
    cv: ['What did you do at Fusemachines?', 'Are you open to remote roles?', 'How can I contact you?'],
    engine: ['Do you know NLP?', 'What are your skills?', 'What did you do at Fusemachines?'],
};
const bullets = (items) => items.map((i) => `- ${i}`).join('\n');
const email = (label = 'Email me') => ({ label, href: `mailto:${EMAIL}`, kind: 'email' });
const cv = { label: 'CV (PDF)', href: CV_URL, kind: 'download' };
const link = (label, href) => ({ label, href, kind: 'link' });
export function createEngine() {
    const t0 = now();
    const passages = corpus();
    const index = new SearchIndex(passages);
    const byId = new Map(passages.map((p) => [p.id, p]));
    const byDoc = new Map();
    for (const p of passages)
        byDoc.set(p.docId, [...(byDoc.get(p.docId) ?? []), p]);
    const buildMs = now() - t0;
    const P = (id) => byId.get(id);
    const src = (p) => (p ? [{ id: p.id, title: p.title, section: p.section, url: p.url }] : []);
    const doc = (id) => byDoc.get(id) ?? [];
    const first = (id) => doc(id)[0];
    function passageReply(ids, extra = {}) {
        const ps = ids.map(P).filter(Boolean);
        if (!ps.length)
            return null;
        return { kind: 'direct', text: ps.map((p) => p.text).join('\n\n'), actions: [], sources: ps.flatMap(src), confidence: 0.9, ...extra };
    }
    function experience(e) {
        if (e.company) {
            const id = e.company === 'fusemachines' ? 'fusemachines' : 'sanima';
            const ps = doc(id);
            const d = ps[0];
            return {
                kind: 'direct',
                text: ps.map((p) => p.text).join('\n\n'),
                actions: [e.company === 'fusemachines' ? link('Read the CGS case study', '/about') : link('See my experience', '/#experience')],
                sources: src(d), confidence: 0.94,
            };
        }
        const f = first('fusemachines');
        const s = first('sanima');
        return {
            kind: 'direct',
            text: `I've done two internships, both building with LLMs:\n\n${bullets([
                `**${f?.title}** (${f?.date}): backend engineering on the Content Generation System, with Python and FastAPI services, LangGraph workflows, LLM integration, and document ingestion and retrieval.`,
                `**${s?.title}** (${s?.date}): I built a cover-letter generator on the Gemini API that drafts a tailored letter from a PDF CV and a job description.`,
            ])}`,
            actions: [link('Read the CGS case study', '/about'), cv],
            sources: [...src(f), ...src(s)], confidence: 0.93,
        };
    }
    function skillCheck(e) {
        const tech = TECHS.find((t) => t.label === e.tech);
        if (!tech)
            return null;
        if (tech.evidence) {
            return { kind: 'direct', text: `Yes. ${tech.evidence}`, actions: [link('See my skills', '/#capabilities')], sources: tech.sources.flatMap((d) => src(first(d))), confidence: 0.92 };
        }
        return {
            kind: 'direct',
            text: tech.notListed ?? `${tech.label} isn't something I've listed, so I won't claim it. The closest thing I've worked with is ${tech.nearest}.`,
            actions: [], sources: [], confidence: 0.86,
        };
    }
    function direct(intent, e, q) {
        const qn = q.toLowerCase();
        switch (intent) {
            case 'greeting':
                return { kind: 'smalltalk', text: 'Namaste! I can tell you about my experience, projects and skills. What would you like to know?', actions: [], sources: [], confidence: 0.99 };
            case 'thanks':
                return { kind: 'smalltalk', text: "You're welcome. Anything else you'd like to know?", actions: [], sources: [], confidence: 0.99 };
            case 'bye':
                return { kind: 'smalltalk', text: 'Thanks for stopping by. If you have a role in mind, email me any time.', actions: [email()], sources: [], confidence: 0.99 };
            case 'contact':
                return {
                    kind: 'direct',
                    text: `Email is the best way to reach me: **${EMAIL}**.\n\nYou can also find me on LinkedIn (${LINKEDIN.replace('https://', '')}) and GitHub (${GITHUB.replace('https://', '')}).`,
                    actions: [email(), link('LinkedIn', LINKEDIN), cv], sources: src(P('contact')), confidence: 0.95,
                };
            case 'location':
                return passageReply(['bio#where-i-work'], { actions: [email()] });
            case 'languages':
                return passageReply(['bio#where-i-work']);
            case 'about':
                return passageReply(['bio', 'bio#what-i-do'], { actions: [cv] });
            case 'pitch':
                return {
                    kind: 'direct',
                    text: `Here are the facts, so you can judge for yourself:\n\n${bullets([
                        "I've worked on a real LLM backend: the Content Generation System at Fusemachines, with FastAPI, LangGraph workflows, and retrieval on pgvector and PostgreSQL full-text search.",
                        "I've built an LLM tool end to end: a Gemini cover-letter generator at Sanima Bank that reads a PDF CV and a job description.",
                        'I wrote the engine behind this chat, from tokeniser to ranking, with no libraries.',
                        "I'm clear about what I contributed and what I didn't. The CGS case study marks each part as implemented, partial or proposed.",
                    ])}`,
                    actions: [cv, link('Read the CGS case study', '/about'), email()],
                    sources: [...src(first('fusemachines')), ...src(first('sanima')), ...src(first('ask-engine'))], confidence: 0.9,
                };
            case 'hire':
                return passageReply(['skills#roles-i-m-looking-for'], { actions: [email(), cv, link('LinkedIn', LINKEDIN)] });
            case 'experience':
                return experience(e);
            case 'education': {
                const marks = /\b(gpa|percentage|marks|grade|grades|score|cgpa)\b/.test(qn);
                const ps = doc('education');
                return {
                    kind: 'direct',
                    text: marks
                        ? 'My BSc CSIT transcript percentage is **74.5%**. I graduated from Tribhuvan University in 2026.'
                        : `I graduated in 2026 with a BSc in Computer Science and Information Technology from Tribhuvan University.\n\n${bullets(ps.map((p) => `**${p.section}**: ${p.text}`))}`,
                    actions: [link('See my education', '/#education')], sources: src(ps[0]), confidence: 0.94,
                };
            }
            case 'skill_check':
                return skillCheck(e);
            case 'skills': {
                const ps = doc('skills').filter((p) => p.section && !/roles/i.test(p.section));
                return { kind: 'direct', text: `Mostly LLM applications, retrieval and Python backends:\n\n${bullets(ps.map((p) => `**${p.section}**: ${p.text}`))}`, actions: [link('See my skills', '/#capabilities'), cv], sources: src(ps[0]), confidence: 0.93 };
            }
            case 'projects': {
                const docs = ['cgs', 'hotel-pms', 'ask-engine', 'cover-letter'].map(first).filter(Boolean);
                return { kind: 'direct', text: `Here's what I've built:\n\n${bullets(docs.map((d) => `**${d.title}**: ${sentences(d.text)[0]}`))}`, actions: [link('Read the CGS case study', '/about')], sources: docs.flatMap(src), confidence: 0.92 };
            }
            case 'cv':
                return { kind: 'direct', text: "Here's my CV as a PDF. It covers my Fusemachines and Sanima Bank internships, my projects and my BSc CSIT.", actions: [{ label: 'Open my CV (PDF)', href: CV_URL, kind: 'download' }, email()], sources: [], confidence: 0.96 };
            case 'engine': {
                const ps = doc('ask-engine');
                return {
                    kind: 'direct',
                    text: [...ps.slice(0, 3).map((p) => p.text), `Right now it's searching ${passages.length} passages and ${index.vocab.size.toLocaleString('en')} words, and it built its index in ${buildMs.toFixed(1)} ms when you opened this chat. Open "How this was answered" under any reply to see the working.`].join('\n\n'),
                    actions: [], sources: src(ps[0]), confidence: 0.95,
                };
            }
            default:
                return null;
        }
    }
    /** Builds a reply from the best sentences of the best passages. */
    function extractive(hits, stems) {
        if (!hits.length)
            return null;
        const top = hits[0];
        const clear = !hits[1] || top.score >= hits[1].score * 1.25 || top.parts.coverage >= 0.8;
        if (top.passage.text.length <= 650 && clear)
            return { kind: 'passages', text: top.passage.text, actions: [], sources: src(top.passage), confidence: 0 };
        const pool = hits.filter((h) => h.score >= top.score * 0.4).slice(0, 3);
        const cands = [];
        for (const h of pool) {
            sentences(h.passage.text).forEach((s, i) => {
                const toks = tokenize(s);
                const matched = new Set(toks.filter((t) => stems.has(t.stem)).map((t) => t.stem));
                if (!matched.size)
                    return;
                let score = 0;
                for (const m of matched)
                    score += index.idf(m);
                cands.push({ s, score: score * (h.score / top.score) * (i === 0 ? 1.1 : 1), p: h.passage, toks: new Set(toks.map((t) => t.stem)) });
            });
        }
        cands.sort((a, b) => b.score - a.score);
        const chosen = [];
        let chars = 0;
        for (const c of cands) {
            if (chosen.length >= 3 || chars + c.s.length > 460)
                continue;
            const redundant = chosen.some((x) => [...c.toks].filter((t) => x.toks.has(t)).length / Math.max(1, Math.min(c.toks.size, x.toks.size)) > 0.6);
            if (redundant || c.score < (chosen[0]?.score ?? 0) * 0.35)
                continue;
            chosen.push(c);
            chars += c.s.length;
        }
        if (!chosen.length)
            return { kind: 'passages', text: snippet(top.passage.text, stems, 300), actions: [], sources: src(top.passage), confidence: 0 };
        const used = [...new Map(chosen.map((c) => [c.p.id, c.p])).values()];
        chosen.sort((a, b) => used.indexOf(a.p) - used.indexOf(b.p) || a.p.text.indexOf(a.s) - b.p.text.indexOf(b.s));
        return { kind: 'passages', text: used.map((p) => chosen.filter((c) => c.p.id === p.id).map((c) => c.s).join(' ')).join('\n\n'), actions: [], sources: used.flatMap(src), confidence: 0 };
    }
    function ask(query, ctx) {
        const t0 = now();
        const q = query.trim().slice(0, 300);
        // "How does X work?": here "work" is grammar, not a topic.
        const searchable = q.replace(/\b(how (do|does|did|will|would|can|could) .+?) work(s|ed|ing)?\b/i, '$1');
        const { terms, tokens } = index.terms(searchable);
        // Read the message with its typos fixed, so "langgrph" still finds its intent.
        let fixed = q;
        for (const t of tokens)
            if (t.note)
                fixed = fixed.replace(new RegExp(`\\b${t.surface}\\b`, 'i'), t.note.replace(/^read as “|”$/g, ''));
        const { ranked, entities, carried } = detectIntent(fixed, ctx);
        let intent = ranked[0].intent;
        const boost = ranked[0].score >= 2 ? BOOST[intent] : undefined;
        const prior = (p) => {
            let f = boost ? boost(p) : 1;
            if (entities.company && p.docId === (entities.company === 'fusemachines' ? 'fusemachines' : 'sanima'))
                f *= 1.8;
            return f;
        };
        const hits = index.search(terms, { prior, limit: 12 });
        const stems = new Set(terms.map((t) => t.stem));
        let draft = ranked[0].score >= 2 || ['greeting', 'thanks', 'bye'].includes(intent) ? direct(intent, entities, fixed) : null;
        if (!draft) {
            const ex = extractive(hits, stems);
            if (ex) {
                const top = hits[0];
                // Confidence: a strong score, most of the message's words matched, and not only through typo guesses.
                const typed = terms.filter((t) => t.via === 'typed' && !t.stem.startsWith('~'));
                const typedHit = typed.length ? typed.filter((t) => top.matched.includes(t.stem)).length / typed.length : 0;
                draft = { ...ex, confidence: Math.min(0.92, (top.score / (top.score + 2.4)) * (0.3 + 0.7 * top.parts.coverage) * (0.35 + 0.65 * typedHit) * 2) };
                if (ranked[0].score < 2)
                    intent = 'search';
            }
        }
        if (!draft || draft.confidence < UNSURE_BELOW) {
            const fixes = tokens.filter((t) => t.note);
            draft = {
                kind: 'unsure',
                text: `${fixes.length ? `I couldn't find a clear answer, even reading ${fixes.map((f) => `"${f.surface}" as ${f.note.replace(/^read as /, '')}`).join(' and ')}.` : "I don't have that on this site, and I'd rather not guess."} This chat only knows what's on my portfolio: my experience, projects, skills and education.\n\nIf it's something you'd like to ask me directly, email me and I'll reply myself.`,
                actions: [{ label: 'Email this question', href: `mailto:${EMAIL}?subject=${encodeURIComponent('A question from your site')}&body=${encodeURIComponent(q)}`, kind: 'email' }],
                sources: hits.slice(0, 2).flatMap((h) => src(h.passage)),
                followups: SUGGESTIONS.slice(0, 3),
                confidence: draft?.confidence ?? 0,
            };
            intent = 'search';
        }
        const followups = (draft.followups ?? FOLLOWUPS[intent] ?? SUGGESTIONS.slice(0, 3)).filter((f) => f.toLowerCase() !== q.toLowerCase()).slice(0, 3);
        const answer = {
            intent, kind: draft.kind, text: draft.text, actions: draft.actions, confidence: draft.confidence, followups,
            sources: [...new Map(draft.sources.map((s) => [s.id, s])).values()].slice(0, 4),
            trace: {
                ms: now() - t0, query: q, tokens,
                expansions: terms.filter((t) => t.via !== 'typed').map((t) => ({ term: t.stem, from: t.from, via: t.via, weight: t.weight })),
                intents: ranked.slice(0, 4), entities, carried,
                hits: hits.slice(0, 5).map((h) => ({ id: h.passage.id, title: h.passage.section ? `${h.passage.title} › ${h.passage.section}` : h.passage.title, score: h.score, parts: h.parts })),
                passages: passages.length, vocabulary: index.vocab.size,
            },
        };
        const keep = ['experience', 'skill_check'];
        const context = {
            intent: keep.includes(intent) ? intent : ctx.intent,
            entities: { ...(ctx.entities ?? {}), ...Object.fromEntries(Object.entries(entities).filter(([, v]) => v !== undefined)) },
            history: [...(ctx.history ?? []), q].slice(-6),
        };
        return { answer, context };
    }
    return { ask, stats: { passages: passages.length, vocabulary: index.vocab.size, terms: index.termCount, buildMs } };
}
