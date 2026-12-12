'use client'

/**
 * The hero's live inference: a prompt is typed, the engine's steps print,
 * and the answer streams out token by token, all from the real engine in
 * the browser. It cycles through a few prompts until the visitor opens the
 * agent. Reduced motion: the first answer, shown whole.
 */
import { useEffect, useRef, useState } from 'react'
import { loadAsk, openAsk } from '@/components/ask/ask'

const PROMPTS: [string, string][] = [
  ['who is sudip khatri?', 'tell me about yourself'],
  ['what has he built?', 'what projects have you built'],
  ['does he know langgraph?', 'Do you know LangGraph?'],
  ['is he open to remote work?', 'Are you open to remote roles?'],
]

type State = { prompt: string; typed: number; steps: string[]; tokens: string[]; shown: number; stats: string; done: boolean }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const clean = (t: string) => t.replace(/\*\*/g, '').replace(/^- /gm, '').split(/\n{2,}/).slice(0, 2).join(' ').replace(/\s+/g, ' ').trim()

export function Inference() {
  const [s, setS] = useState<State | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const run = async () => {
      const engine = await loadAsk()
      for (let i = 0; alive.current; i++) {
        const [prompt, q] = PROMPTS[i % PROMPTS.length]
        const { answer } = engine.ask(q, {})
        const t = answer.trace
        const tokens = clean(answer.text).match(/\S+\s*/g) ?? []
        const steps = [
          t.tokens.length ? `tokenize   ${t.tokens.map((k) => k.stem).join(' ')}` : `intent     ${t.intents[0]?.intent ?? 'about'}`,
          `retrieve   ${t.passages} passages`,
          `rank       bm25f → ${(t.hits[0]?.title.split(' › ').pop() ?? 'direct answer').toLowerCase()}`,
        ]
        const stats = `${tokens.length} tokens · ${t.ms < 1 ? t.ms.toFixed(2) : t.ms.toFixed(1)} ms · ${answer.sources.length} source${answer.sources.length === 1 ? '' : 's'}`
        if (reduced) { setS({ prompt, typed: prompt.length, steps, tokens, shown: tokens.length, stats, done: true }); return }
        for (let k = 1; k <= prompt.length && alive.current; k++) { setS({ prompt, typed: k, steps: [], tokens, shown: 0, stats, done: false }); await wait(38 + Math.random() * 40) }
        for (let k = 1; k <= steps.length && alive.current; k++) { await wait(260); setS({ prompt, typed: prompt.length, steps: steps.slice(0, k), tokens, shown: 0, stats, done: false }) }
        await wait(300)
        for (let k = 1; k <= tokens.length && alive.current; k++) { setS({ prompt, typed: prompt.length, steps, tokens, shown: k, stats, done: false }); await wait(22 + Math.random() * 30) }
        setS((x) => (x ? { ...x, done: true } : x))
        await wait(4200)
      }
    }
    const start = setTimeout(() => void run(), 900)
    return () => { alive.current = false; clearTimeout(start) }
  }, [])

  return (
    <div className="infer" role="group" aria-label="The agent answering example questions">
      <p className="infer-prompt"><span aria-hidden="true">$</span> infer “{s ? s.prompt.slice(0, s.typed) : ''}{!s || s.typed < s.prompt.length ? <i className="caret" /> : null}”</p>
      <div className="infer-steps" aria-hidden="true">{s?.steps.map((l) => <p key={l}>{l}</p>)}</div>
      <p className="infer-out" aria-live="off">{s ? s.tokens.slice(0, s.shown).join('') : ''}{s && s.shown > 0 && !s.done ? <i className="caret" /> : null}</p>
      <div className="infer-foot">
        <span>{s?.done ? s.stats : s && s.shown ? 'generating…' : ' '}</span>
        <button type="button" onClick={() => { alive.current = false; openAsk() }} onPointerEnter={() => void loadAsk()}>Ask your own question <span aria-hidden="true">→</span></button>
      </div>
    </div>
  )
}
