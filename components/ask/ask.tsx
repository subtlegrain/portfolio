'use client'

/**
 * Ask: a chat about my work. A ⌘K / Ctrl+K dialog on every page, and a full page at /ask.
 * Replies come from lib/ask, which runs in the browser. They are written out word by
 * word like a chat, but they are retrieved from this site's content, not generated.
 */
import { track } from '@vercel/analytics'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { Answer, AskContext, Engine } from '@/lib/ask/engine'
import { SUGGESTIONS } from '@/lib/ask/suggestions'
import { Sparkle } from '@/components/studio/sparkle'
import { AnswerTrace } from './ask-trace'

let loading: Promise<Engine> | null = null
/** Loads the engine and builds its index once per visit. Safe to call often. */
export function loadAsk(): Promise<Engine> {
  loading ??= import('@/lib/ask/engine').then((m) => m.createEngine())
  return loading
}

/** Opens the chat from anywhere, optionally sending a message straight away.
 *  Pass the element that was clicked and the chat grows out of it. */
export function openAsk(message?: string, from?: Element | null) {
  const r = from?.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent('ask:open', { detail: { message, from: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : undefined } }))
}

type Origin = { x: number; y: number; w: number; h: number }

/** Animates the dialog from the rectangle it was opened from to where it sits. */
function growFrom(d: HTMLDialogElement, from: Origin | undefined) {
  if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const to = d.getBoundingClientRect()
  if (!to.width) return
  d.animate(
    [
      { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.w / to.width}, ${from.h / to.height})`, opacity: 0.6, borderRadius: '28px' },
      { transform: 'none', opacity: 1, borderRadius: getComputedStyle(d).borderRadius },
    ],
    { duration: 420, easing: 'cubic-bezier(.2, .9, .25, 1)' },
  )
  d.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 420, pseudoElement: '::backdrop' })
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function useShortcutLabel() {
  const [label, setLabel] = useState('⌘K')
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setLabel('Ctrl K')
  }, [])
  return label
}

/** The button in the header. */
export function AskButton({ compact = false }: { compact?: boolean }) {
  const shortcut = useShortcutLabel()
  return (
    <button
      type="button"
      className={compact ? 'nav-ask nav-ask--compact' : 'nav-ask'}
      onClick={(e) => openAsk(undefined, e.currentTarget)}
      onPointerEnter={() => void loadAsk()}
      onFocus={() => void loadAsk()}
      aria-label="Chat about my work"
      aria-keyshortcuts="Control+K Meta+K"
    >
      {compact ? <Sparkle size={16} /> : <><Sparkle size={14} /><span>Ask</span><kbd>{shortcut}</kbd></>}
    </button>
  )
}

/** The dialog, its keyboard shortcuts and its open events. Mount once per page. */
export function AskRoot() {
  const ref = useRef<HTMLDialogElement>(null)
  const [mounted, setMounted] = useState(false)
  const [request, setRequest] = useState<{ q: string; n: number } | undefined>()

  const [orb, setOrb] = useState(false)
  const orbRef = useRef<HTMLButtonElement>(null)

  const show = useCallback((message?: string, from?: Origin) => {
    void loadAsk()
    setMounted(true)
    if (message) setRequest((r) => ({ q: message, n: (r?.n ?? 0) + 1 }))
    const d = ref.current
    if (d && !d.open) {
      d.classList.remove('is-grown')
      d.showModal()
      if (from) growFrom(d, from)
      else d.classList.add('is-grown')
    }
    requestAnimationFrame(() => d?.querySelector<HTMLTextAreaElement>('.chat-input')?.focus())
  }, [])

  // The floating button appears once the page has scrolled past the first screen.
  useEffect(() => {
    const onScroll = () => setOrb(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<{ message?: string; from?: Origin }>).detail
      show(d?.message, d?.from)
    }
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (ref.current?.open) ref.current.close()
        else show()
      } else if (e.key === '/' && !typing && !ref.current?.open) {
        e.preventDefault()
        show()
      }
    }
    window.addEventListener('ask:open', onOpen)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('ask:open', onOpen); window.removeEventListener('keydown', onKey) }
  }, [show])

  return (
    <>
      <button
        ref={orbRef}
        type="button"
        className={orb ? 'ask-orb is-shown' : 'ask-orb'}
        onClick={() => openAsk(undefined, orbRef.current)}
        onPointerEnter={() => void loadAsk()}
        aria-label="Chat about my work"
        tabIndex={orb ? 0 : -1}
      >
        <Sparkle size={20} color="#fff" />
        <span>Ask me</span>
      </button>
      <dialog ref={ref} className="ask-dialog" aria-label="Chat about Sudip’s work" onClick={(e) => { if (e.target === ref.current) ref.current?.close() }}>
        {mounted ? <Chat request={request} onClose={() => ref.current?.close()} /> : null}
      </dialog>
    </>
  )
}

type Msg =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'assistant'; q: string; answer: Answer; phase: 'thinking' | 'writing' | 'done'; shown: number; stopped?: boolean }

/** Splits a reply into words and the spaces after them, which is how it's written out. */
const pieces = (text: string) => text.match(/\S+\s*/g) ?? []

function ArrowUp() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
}

export function Chat({ request, embedded = false, onClose }: { request?: { q: string; n: number }; embedded?: boolean; onClose?: () => void }) {
  const [engine, setEngine] = useState<Engine | null>(null)
  const [failed, setFailed] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [ctx, setCtx] = useState<AskContext>({})
  const [announce, setAnnounce] = useState('')
  const queued = useRef<string | undefined>(undefined)
  const nextId = useRef(1)
  const scroller = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const stick = useRef(true)

  const busy = msgs.some((m) => m.role === 'assistant' && m.phase !== 'done')

  useEffect(() => {
    let alive = true
    loadAsk().then((e) => alive && setEngine(e)).catch(() => alive && setFailed(true))
    return () => { alive = false }
  }, [])

  const send = useCallback((text: string) => {
    const q = text.trim()
    if (!q) return
    if (!engine) { queued.current = q; setInput(''); return }
    if (msgs.some((m) => m.role === 'assistant' && m.phase !== 'done')) return
    const { answer, context } = engine.ask(q, ctx)
    setCtx(context)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const total = pieces(answer.text).length
    setMsgs((m) => [
      ...m,
      { id: nextId.current++, role: 'user', text: q },
      { id: nextId.current++, role: 'assistant', q, answer, phase: reduce ? 'done' : 'thinking', shown: reduce ? total : 0 },
    ])
    if (reduce) setAnnounce(answer.text)
    setInput('')
    stick.current = true
    track('ask', { intent: answer.intent, kind: answer.kind })
    if (embedded) {
      const url = new URL(window.location.href)
      url.searchParams.set('q', q)
      window.history.replaceState(null, '', url)
    }
  }, [engine, ctx, msgs, embedded])

  // Ask a message passed in from outside (an example chip, or ?q= on /ask).
  useEffect(() => {
    if (request?.q) send(request.q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.n])

  // A message sent before the engine finished loading is answered as soon as it's ready.
  useEffect(() => {
    if (engine && queued.current) { const q = queued.current; queued.current = undefined; send(q) }
  }, [engine, send])

  // Thinking, then writing the reply out a few words at a time.
  const active = msgs.find((m): m is Extract<Msg, { role: 'assistant' }> => m.role === 'assistant' && m.phase !== 'done')
  useEffect(() => {
    if (!active) return
    if (active.phase === 'thinking') {
      const delay = 380 + Math.min(500, active.answer.text.length * 1.2)
      const t = setTimeout(() => setMsgs((m) => m.map((x) => (x.id === active.id && x.role === 'assistant' ? { ...x, phase: 'writing' } : x))), delay)
      return () => clearTimeout(t)
    }
    const total = pieces(active.answer.text).length
    const step = Math.max(1, Math.ceil(total / 110))
    const t = setTimeout(() => {
      setMsgs((m) => m.map((x) => {
        if (x.id !== active.id || x.role !== 'assistant') return x
        const shown = Math.min(total, x.shown + step + (Math.random() < 0.3 ? 1 : 0))
        if (shown >= total) { setAnnounce(x.answer.text); return { ...x, shown, phase: 'done' } }
        return { ...x, shown }
      }))
    }, 22 + Math.random() * 26)
    return () => clearTimeout(t)
  }, [active])

  // Follow the reply as it's written, unless the reader has scrolled up.
  useEffect(() => {
    const el = scroller.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [msgs])

  const stop = () => {
    setMsgs((m) => m.map((x) => (x.role === 'assistant' && x.phase !== 'done' ? { ...x, phase: 'done', stopped: true } : x)))
    inputRef.current?.focus()
  }

  const reset = () => {
    setMsgs([]); setCtx({}); setInput('')
    if (embedded) { const url = new URL(window.location.href); url.searchParams.delete('q'); window.history.replaceState(null, '', url) }
    inputRef.current?.focus()
  }

  const go = (url: string) => {
    onClose?.()
    if (url.startsWith('/#') && window.location.pathname === '/') {
      document.getElementById(url.slice(2))?.scrollIntoView({ behavior: 'smooth' })
      history.replaceState(null, '', url)
    } else window.location.assign(url)
  }

  // The message box grows with what's typed, up to a limit.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  return (
    <div className={embedded ? 'chat chat--embedded' : 'chat'}>
      <header className="chat-head">
        <span className="chat-avatar" aria-hidden="true"><Sparkle size={16} color="#fff" /></span>
        <div className="chat-title">
          <strong>Ask about my work</strong>
          <span>Runs in your browser. Nothing you type is sent anywhere.</span>
        </div>
        {msgs.length ? <button type="button" className="chat-new" onClick={reset} disabled={busy}>New chat</button> : null}
        {onClose ? <button type="button" className="chat-close" onClick={onClose}><span aria-hidden="true">Esc</span><span className="sr-only">Close</span></button> : null}
      </header>

      <div className="chat-scroll" ref={scroller} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60 }}>
        {msgs.length === 0 ? (
          <div className="chat-hello">
            <span className="chat-hello-mark" aria-hidden="true"><Sparkle size={30} color="#fff" /></span>
            <h2>What would you like to know?</h2>
            <p>Ask about my experience, projects or skills. I answer only from what’s on this site.</p>
            <ul className="chat-starters">
              {SUGGESTIONS.slice(0, 4).map((s) => (<li key={s}><button type="button" onClick={() => send(s)}>{s}</button></li>))}
            </ul>
            {failed ? <p className="chat-error">The chat didn’t load. Refresh the page and try again.</p> : null}
          </div>
        ) : (
          <div className="chat-log">
            {msgs.map((m, i) => m.role === 'user'
              ? <div key={m.id} className="msg msg--user"><p>{m.text}</p></div>
              : <AssistantMsg key={m.id} m={m} last={i === msgs.length - 1} onSend={send} onGo={go} />)}
          </div>
        )}
      </div>

      <form className="chat-composer" onSubmit={(e) => { e.preventDefault(); send(input) }}>
        <textarea
          ref={inputRef}
          className="chat-input"
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (!busy) send(input) }
            else if (e.key === 'Escape' && input) { e.preventDefault(); e.stopPropagation(); setInput('') }
          }}
          placeholder="Message Sudip’s portfolio"
          aria-label="Message"
          maxLength={300}
          enterKeyHint="send"
        />
        {busy
          ? <button type="button" className="chat-send chat-send--stop" onClick={stop} aria-label="Stop writing"><span /></button>
          : <button type="submit" className="chat-send" disabled={!input.trim()} aria-label="Send"><ArrowUp /></button>}
      </form>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  )
}

function AssistantMsg({ m, last, onSend, onGo }: {
  m: Extract<Msg, { role: 'assistant' }>
  last: boolean
  onSend: (q: string) => void
  onGo: (url: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const [how, setHow] = useState(false)
  const a = m.answer
  const all = pieces(a.text)
  const text = m.phase === 'done' && !m.stopped ? a.text : all.slice(0, m.shown).join('')
  const done = m.phase === 'done'

  const copy = async () => {
    try { await navigator.clipboard.writeText(a.text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* clipboard blocked */ }
  }

  return (
    <div className={`msg msg--bot${a.kind === 'unsure' ? ' msg--unsure' : ''}`}>
      <span className="chat-avatar" aria-hidden="true"><Sparkle size={14} color="#fff" /></span>
      <div className="msg-body">
        {m.phase === 'thinking' ? (
          <p className="msg-thinking" aria-label="Thinking">Thinking<span className="dots"><i /><i /><i /></span></p>
        ) : (
          <div className="msg-text"><Markdown text={text} cursor={m.phase === 'writing'} /></div>
        )}
        {m.stopped ? <p className="msg-stopped">Stopped.</p> : null}
        {done && !m.stopped ? (
          <div className="msg-after">
            {a.actions.length ? (
              <div className="msg-actions">
                {a.actions.map((x) => (
                  <a key={x.href + x.label} className="msg-action" href={x.href}
                    {...(x.kind === 'download' || x.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                    onClick={(e) => { if (x.kind === 'link' && x.href.startsWith('/')) { e.preventDefault(); onGo(x.href) } }}>{x.label}</a>
                ))}
              </div>
            ) : null}
            {a.sources.length ? (
              <div className="msg-sources">
                <span>{a.kind === 'unsure' ? 'Closest pages' : 'Sources'}</span>
                {a.sources.map((s) => (<a key={s.id} href={s.url} onClick={(e) => { e.preventDefault(); onGo(s.url) }}>{s.section ?? s.title}</a>))}
              </div>
            ) : null}
            <div className="msg-tools">
              <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
              <button type="button" aria-expanded={how} onClick={() => setHow((v) => !v)}>How this was answered</button>
            </div>
            {how ? <AnswerTrace answer={a} /> : null}
            {last && a.followups.length ? (
              <ul className="chat-followups" aria-label="Suggested questions">
                {a.followups.map((f) => (<li key={f}><button type="button" onClick={() => onSend(f)}>{f}</button></li>))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

/** Renders the light markdown the engine writes: paragraphs, "- " lists and **bold**. Safe with half-written text. */
function Markdown({ text, cursor }: { text: string; cursor: boolean }) {
  const inline = (s: string) => {
    const parts = s.split('**')
    if (parts.length % 2 === 0) parts[parts.length - 2] += parts.pop() ?? '' // an unfinished **bold** shows as plain text for now
    return parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))
  }
  const blocks = text.replace(/\s+$/, '').split(/\n{2,}/)
  const caret = cursor ? <span className="caret" aria-hidden="true" /> : null
  return (
    <>
      {blocks.map((b, i) => {
        const lastBlock = i === blocks.length - 1
        const lines = b.split('\n')
        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (<li key={j}>{inline(l.slice(2))}{lastBlock && j === lines.length - 1 ? caret : null}</li>))}
            </ul>
          )
        }
        return <p key={i}>{lines.map((l, j) => (<Fragment key={j}>{j ? <br /> : null}{inline(l)}</Fragment>))}{lastBlock ? caret : null}</p>
      })}
      {!blocks.join('') && cursor ? <p>{caret}</p> : null}
    </>
  )
}
