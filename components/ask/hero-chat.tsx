'use client'

/**
 * The hero's live chat window. It plays a short conversation by itself, asking
 * real questions and showing the engine's real answers, then invites the visitor
 * to ask their own. Clicking it grows the full chat out of the window.
 */
import { useEffect, useRef, useState } from 'react'
import { Avatar, loadAsk, openAsk } from './ask'

const DEMO = [
  'Do you want to work with us?',
  'What did you do at Fusemachines?',
  'Do you know Django?',
  'Do you know LangGraph?',
]

type Step = { q: string; typed: number; phase: 'typing' | 'thinking' | 'writing' | 'shown'; bubbles: string[][]; b: number; shown: number }

/** The first two bubbles of a reply, as plain text, short enough for the card. */
function preview(text: string): string[] {
  return text.replace(/\*\*/g, '').split(/\n{2,}/).filter((b) => !b.startsWith('- ')).slice(0, 2)
    .map((b) => (b.length > 170 ? `${b.slice(0, b.lastIndexOf(' ', 165))}…` : b))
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
      const bubbles = preview(engine.ask(q, {}).answer.text).map((b) => b.match(/\S+\s*/g) ?? [])
      const last = bubbles.length - 1
      if (reduced) { setStep({ q, typed: q.length, phase: 'shown', bubbles, b: last, shown: bubbles[last].length }); return }
      for (let i = 1; i <= q.length; i++) {
        if (cancelled) return
        setStep({ q, typed: i, phase: 'typing', bubbles, b: 0, shown: 0 })
        await wait(32 + Math.random() * 40)
      }
      await wait(250)
      for (let b = 0; b <= last; b++) {
        if (cancelled) return
        setStep({ q, typed: q.length, phase: 'thinking', bubbles, b, shown: 0 })
        await wait(b === 0 ? 800 : 450)
        for (let i = 1; i <= bubbles[b].length; i++) {
          if (cancelled) return
          setStep({ q, typed: q.length, phase: 'writing', bubbles, b, shown: i })
          await wait(28 + Math.random() * 34)
        }
      }
      if (cancelled) return
      setStep({ q, typed: q.length, phase: 'shown', bubbles, b: last, shown: bubbles[last].length })
      await wait(3400)
      if (cancelled) return
      setPast({ q, a: bubbles[0].join('') })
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
        <span className="chat-head-avatar"><Avatar size={40} /><i className="live-dot" aria-hidden="true" /></span>
        <div>
          <strong>Sudip</strong>
          <span>AI version of me, replies instantly</span>
        </div>
      </div>

      <div className="hero-chat-body" aria-hidden="true">
        {past ? (
          <div className="hc-past" key={past.q}>
            <div className="msg msg--user"><div className="bubble">{past.q}</div></div>
            <div className="msg msg--bot"><Avatar /><div className="msg-body"><div className="bubble">{past.a}</div></div></div>
          </div>
        ) : null}
        {step && step.phase !== 'typing' ? (
          <>
            <div className="msg msg--user hc-in"><div className="bubble">{step.q}</div></div>
            <div className="msg msg--bot">
              <Avatar />
              <div className="msg-body">
                {step.bubbles.slice(0, step.phase === 'thinking' ? step.b : step.b + 1).map((w, i) => (
                  <div className="bubble hc-in" key={i}>
                    {i === step.b && step.phase === 'writing' ? <>{w.slice(0, step.shown).join('')}<span className="caret" /></> : w.join('')}
                  </div>
                ))}
                {step.phase === 'thinking' ? <div className="bubble bubble--typing"><span className="dots"><i /><i /><i /></span></div> : null}
              </div>
            </div>
          </>
        ) : null}
      </div>

      <p className="sr-only">Chat with an AI version of Sudip about his experience, projects and skills. Use the button below to start.</p>

      <button type="button" className="hero-chat-input" onClick={() => open()} onPointerEnter={() => void loadAsk()}>
        <span className={asking ? 'hc-typing' : 'hc-placeholder'}>
          {asking ? <>{step!.q.slice(0, step!.typed)}<span className="caret" /></> : 'Message Sudip'}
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
