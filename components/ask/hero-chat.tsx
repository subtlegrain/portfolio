'use client'

/**
 * The hero's live chat window. It plays a short conversation by itself, asking
 * real questions and showing the engine's real answers, then invites the visitor
 * to ask their own. Clicking it grows the full chat out of the window.
 */
import { useEffect, useRef, useState } from 'react'
import { Sparkle } from '@/components/studio/sparkle'
import { loadAsk, openAsk } from './ask'

const DEMO = [
  'What did you do at Fusemachines?',
  'Do you know LangGraph?',
  'Do you know Django?',
  'How does the CGS retrieval work?',
]

type Step = { q: string; typed: number; phase: 'typing' | 'thinking' | 'writing' | 'shown'; words: string[]; shown: number }

/** The first sentences of a reply, plain text, about two lines' worth for the card. */
function preview(text: string): string {
  const plain = text.replace(/\*\*/g, '').replace(/^- /gm, '').split(/\n{2,}/).join(' ')
  const sentences = plain.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [plain]
  let out = ''
  for (const s of sentences) {
    if (out && (out + s).length > 230) break
    out += s
  }
  return out.trim()
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function HeroChat() {
  const card = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState<Step | null>(null)
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [past, setPast] = useState<{ q: string; a: string } | null>(null)

  useEffect(() => {
    setReduced(matchMedia('(prefers-reduced-motion: reduce)').matches)
    const el = card.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Play one question and answer at a time, only while the card is on screen.
  useEffect(() => {
    if (!visible || paused) return
    let cancelled = false
    const run = async () => {
      const engine = await loadAsk()
      if (cancelled) return
      const q = DEMO[index % DEMO.length]
      const words = preview(engine.ask(q, {}).answer.text).match(/\S+\s*/g) ?? []
      if (reduced) { setStep({ q, typed: q.length, phase: 'shown', words, shown: words.length }); return }
      for (let i = 1; i <= q.length; i++) {
        if (cancelled) return
        setStep({ q, typed: i, phase: 'typing', words, shown: 0 })
        await wait(32 + Math.random() * 40)
      }
      await wait(250)
      if (cancelled) return
      setStep({ q, typed: q.length, phase: 'thinking', words, shown: 0 })
      await wait(750)
      for (let i = 1; i <= words.length; i++) {
        if (cancelled) return
        setStep({ q, typed: q.length, phase: 'writing', words, shown: i })
        await wait(35 + Math.random() * 45)
      }
      if (cancelled) return
      setStep({ q, typed: q.length, phase: 'shown', words, shown: words.length })
      await wait(3200)
      if (cancelled) return
      setPast({ q, a: words.join('') })
      setIndex((n) => n + 1)
    }
    void run()
    return () => { cancelled = true }
  }, [index, visible, paused, reduced])

  const open = (question?: string) => openAsk(question, card.current)
  const asking = step && step.phase === 'typing'

  return (
    <div
      className="hero-chat"
      ref={card}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-chat-head">
        <span className="chat-avatar" aria-hidden="true"><Sparkle size={14} color="#fff" /></span>
        <div>
          <strong>Ask about my work</strong>
          <span><i className="live-dot" aria-hidden="true" />Live, running in your browser</span>
        </div>
      </div>

      <div className="hero-chat-body" aria-hidden="true">
        {past ? (
          <div className="hc-past" key={past.q}>
            <p className="hc-user">{past.q}</p>
            <p className="hc-bot">{past.a}</p>
          </div>
        ) : null}
        {step ? (
          <>
            {!asking ? <p className="hc-user">{step.q}</p> : null}
            {step.phase === 'thinking' ? <p className="hc-thinking">Thinking<span className="dots"><i /><i /><i /></span></p> : null}
            {step.phase === 'writing' || step.phase === 'shown' ? (
              <p className="hc-bot">{step.words.slice(0, step.shown).join('')}{step.phase === 'writing' ? <span className="caret" /> : null}</p>
            ) : null}
          </>
        ) : (
          <p className="hc-thinking">Starting up<span className="dots"><i /><i /><i /></span></p>
        )}
      </div>

      <p className="sr-only">A chat that answers questions about Sudip’s experience, projects and skills from this site. Use the button below to open it.</p>

      <button type="button" className="hero-chat-input" onClick={() => open()} onPointerEnter={() => void loadAsk()}>
        <span className={asking ? 'hc-typing' : 'hc-placeholder'}>
          {asking ? <>{step!.q.slice(0, step!.typed)}<span className="caret" /></> : 'Ask your own question'}
        </span>
        <span className="hero-chat-send" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </span>
      </button>
      <ul className="hero-chat-chips" aria-label="Or try one of these">
        {DEMO.slice(0, 3).map((q) => (<li key={q}><button type="button" onClick={() => open(q)}>{q}</button></li>))}
      </ul>
    </div>
  )
}
