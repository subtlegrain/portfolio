/**
 * How the language model is asked to reply as me, and the checks every reply
 * must pass before it's shown. The retrieval engine finds the facts; the model
 * only rewrites them in my voice. Small models can still slip, so anything it
 * says that the facts don't support is caught here and the engine's own answer
 * is shown instead.
 */
import { TECHS } from '../ask/lexicon.ts'
import type { Answer } from '../ask/types.ts'
import { EMAIL } from '../profile.ts'

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export const SYSTEM_PROMPT = `You rewrite chat replies for Sudip Khatri's portfolio chat. Rewrite the reply so it sounds natural and friendly, in first person as Sudip. Keep every fact, name and number exactly as written. Do not add any new information, explanation or question. Keep it about the same length, in short paragraphs.`

/**
 * The model only rephrases the engine's reply; it never answers on its own. Tested on
 * Qwen3 0.6B: answering freely from facts, it invented definitions and mixed up details,
 * while rephrasing a given reply stayed accurate for conversational answers.
 */
export function buildMessages(question: string, answer: Answer): ChatMessage[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `Visitor asked: ${question}\n\nReply to rewrite:\n${plain(answer.text)}` },
  ]
}

const plain = (t: string) => t.replace(/\*\*/g, '').trim()

/** The text a rewrite is checked against. */
export function factsFor(answer: Answer): string {
  return plain(answer.text)
}

/**
 * Replies the model must not touch. Technical detail and skill answers keep the
 * engine's exact wording, because a small model garbles them; so do unknowns and salary.
 */
export function lockedToEngine(answer: Answer): boolean {
  if (answer.locked || answer.kind === 'unsure' || answer.kind === 'passages') return true
  if (answer.text.includes('\n- ')) return true // lists are already as clear as they get
  return ['salary', 'skill_check', 'skills', 'projects', 'contact', 'cv', 'engine', 'search'].includes(answer.intent)
}

/** Removes things a small model sometimes adds: thinking tags, headings, a leading "Sudip:". */
export function clean(text: string): string {
  return text
    .replace(/<think>[\s\S]*?(<\/think>|$)/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*(sudip|assistant)\s*:\s*/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#.]+/g, ' ').replace(/\.(?=\s|$)/g, ' ')

/** Rough word roots, so "worked" and "working" count as the same word as "work". */
const root = (w: string) => w.toLowerCase().replace(/[’']s$/, '').replace(/(ing|ed|es|s|ly)$/, '')
const contentWords = (s: string) => (s.match(/[A-Za-z][A-Za-z’'-]{3,}/g) ?? []).map(root)
/** Friendly words a rewrite may add without adding information. */
const TONE = new Set(['really', 'love', 'happy', 'glad', 'excit', 'thank', 'great', 'sure', 'definitely', 'absolutely', 'quick', 'quickly', 'clarify', 'clear', 'involv', 'focus', 'help', 'chat', 'touch', 'feel', 'free', 'drop', 'line', 'hear', 'entire', 'convert', 'mainly', 'also', 'here', 'there', 'those', 'these', 'this', 'that', 'with', 'from', 'into', 'about', 'what', 'when', 'have', 'been', 'just', 'some', 'more', 'most', 'part', 'both', 'like', 'would', 'could', 'will', 'your', 'their', 'they', 'them', 'remotely'].map(root))

/** Every claim the reply makes that could be wrong must be backed by the facts. */
export function check(reply: string, facts: string): { ok: true } | { ok: false; reason: string } {
  const text = clean(reply)
  if (text.length < 8) return { ok: false, reason: 'empty reply' }
  const f = facts.replace(/,/g, '')
  for (const n of text.replace(/,/g, '').match(/\d+(?:\.\d+)?%?/g) ?? []) {
    if (Number(n.replace('%', '')) >= 10 && !f.includes(n)) return { ok: false, reason: `number ${n} isn't in the facts` }
  }
  for (const m of text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? []) {
    if (m.toLowerCase() !== EMAIL) return { ok: false, reason: `unknown email ${m}` }
  }
  for (const u of text.match(/https?:\/\/\S+/g) ?? []) {
    if (!facts.includes(u.replace(/[).,]+$/, ''))) return { ok: false, reason: `unknown link ${u}` }
  }
  // Skills I haven't listed may only be mentioned when the facts mention them too (as "not on my list").
  const w = ` ${words(text)} `
  const fw = ` ${words(facts)} `
  for (const t of TECHS) {
    if (t.evidence) continue
    for (const a of t.aliases) {
      if (a.length > 2 && w.includes(` ${a} `) && !fw.includes(` ${a} `)) return { ok: false, reason: `mentions ${t.label}` }
    }
  }
  // A rewrite may change the wording, not the content: no new names, and few new words.
  const source = new Set(contentWords(facts))
  for (const name of text.match(/\b[A-Z][a-zA-Z]{2,}\b/g) ?? []) {
    if (!facts.includes(name) && !source.has(root(name)) && !TONE.has(root(name)) && !/^(I|I’m|I'm|Let|Tell|Happy|Thanks|Sure|Yes|Hey|Hi|Feel|Drop|Glad|Really|Absolutely|Definitely|My|At|To|In|On|And|But|So|The|It|We|You|If|As|For|Also|Right|Since|With)$/.test(name)) {
      return { ok: false, reason: `new name ${name}` }
    }
  }
  const out = contentWords(text)
  const novel = out.filter((w) => !source.has(w) && !TONE.has(w))
  if (out.length && novel.length / out.length > 0.18) return { ok: false, reason: `too many new words: ${novel.slice(0, 6).join(', ')}` }
  return { ok: true }
}
