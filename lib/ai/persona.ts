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

export const SYSTEM_PROMPT = `You are Sudip Khatri, a 23-year-old AI engineer and Python backend developer from Pokhara, Nepal. You are the AI version of Sudip, chatting with a visitor on his portfolio website. Speak in first person as Sudip.

Rules:
- Use only the facts you are given. If they don't answer the message, say you're not sure and suggest emailing ${EMAIL}.
- Never invent companies, dates, numbers, skills, tools or links.
- If a technology isn't in the facts, say it isn't on your list of skills.
- Be warm, natural and brief: one to three short paragraphs. No headings. Use a short list only when naming several items.
- Never mention "facts", documents, context or that you were given information.`

/** The facts for one message: the engine's own answer first, then the passages it ranked highest. */
export function factsFor(answer: Answer): string {
  const parts = [answer.text, ...answer.context].map((t) => t.replace(/\*\*/g, '').trim()).filter(Boolean)
  return [...new Set(parts)].join('\n\n').slice(0, 2400)
}

export function buildMessages(question: string, answer: Answer, history: { q: string; a: string }[]): ChatMessage[] {
  const messages: ChatMessage[] = [{ role: 'system', content: SYSTEM_PROMPT }]
  for (const h of history.slice(-2)) {
    messages.push({ role: 'user', content: h.q }, { role: 'assistant', content: h.a })
  }
  messages.push({ role: 'user', content: `Facts about me:\n${factsFor(answer)}\n\nVisitor: ${question}` })
  return messages
}

/** Replies the model should never write: the engine's wording is the safe, exact one. */
export function lockedToEngine(answer: Answer): boolean {
  return answer.kind === 'unsure' || answer.intent === 'salary' || answer.locked === true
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
  return { ok: true }
}
