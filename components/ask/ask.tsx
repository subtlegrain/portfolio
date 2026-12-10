'use client'

/**
 * Chat with Sudip: an AI version of me that answers questions about my work.
 * A ⌘K / Ctrl+K dialog on every page, and a full page at /ask. Replies come from
 * lib/ask, which runs in the browser and only knows what's on this site.
 */
import { track } from '@vercel/analytics'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { Answer, AskContext, Engine } from '@/lib/ask/engine'
import type { AiState } from '@/lib/ai/client'
import { SUGGESTIONS } from '@/lib/ask/suggestions'
import { Sparkle } from '@/components/studio/sparkle'
import { PHOTO } from '@/lib/profile'

let loading: Promise<Engine> | null = null
/** Loads the engine and builds its index once per visit. Safe to call often. */
export function loadAsk(): Promise<Engine> {
  loading ??= import('@/lib/ask/engine').then((m) => m.createEngine())
  return loading
}

type AiModule = typeof import('@/lib/ai/client') & { persona: typeof import('@/lib/ai/persona') }
let aiLoading: Promise<AiModule> | null = null
/** Full AI mode's controller and prompt rules, loaded only when the chat opens. */
function loadAi(): Promise<AiModule> {
  aiLoading ??= Promise.all([import('@/lib/ai/client'), import('@/lib/ai/persona')]).then(([c, persona]) => ({ ...c, persona }))
  return aiLoading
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

/** My photo in a small circle: the face of the chat. */
export function Avatar({ size = 30 }: { size?: number }) {
  return (
    <span className="persona-avatar" style={{ width: size, height: size }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PHOTO} alt="" style={{ width: size * 1.56, marginLeft: -size * 0.28, marginTop: size * 0.04 }} />
    </span>
  )
}

type Msg =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'notice' }
  | { id: number; role: 'assistant'; answer: Answer; bubbles: string[]; b: number; shown: number; phase: 'typing' | 'writing' | 'done'; stopped?: boolean; ai?: boolean }
type Bot = Extract<Msg, { role: 'assistant' }>

/** Splits a reply into words and the spaces after them, which is how it's written out. */
const pieces = (text: string) => text.match(/\S+\s*/g) ?? []
/** Each paragraph of a reply becomes its own chat bubble. */
const toBubbles = (text: string) => text.split(/\n{2,}/).map((t) => t.trim()).filter(Boolean)

function ArrowUp() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
}

function Typing() {
  return <div className="bubble bubble--typing" aria-label="Sudip is typing"><span className="dots"><i /><i /><i /></span></div>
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
  const [ai, setAi] = useState<AiState | null>(null)
  const aiRef = useRef<AiModule | null>(null)
  const abort = useRef<AbortController | null>(null)

  const busy = msgs.some((m) => m.role === 'assistant' && m.phase !== 'done')

  // Full AI mode: find out whether this device can run it, and follow its progress.
  useEffect(() => {
    let unsub = () => {}
    loadAi().then((m) => { aiRef.current = m; unsub = m.subscribe(setAi); void m.detect() }).catch(() => {})
    return () => unsub()
  }, [])

  const switchOnAi = () => {
    const m = aiRef.current
    if (!m) return
    setMsgs((x) => (x.some((y) => y.role === 'notice') ? x : [...x, { id: nextId.current++, role: 'notice' }]))
    stick.current = true
    void m.start()
  }

  const updateBot = (id: number, fn: (x: Bot) => Bot) => setMsgs((m) => m.map((x) => (x.id === id && x.role === 'assistant' ? fn(x) : x)))

  /** Asks the language model to reply in my voice, from the facts the engine found. */
  const writeWithAi = (id: number, q: string, answer: Answer, history: { q: string; a: string }[]) => {
    const m = aiRef.current!
    const ctrl = new AbortController()
    abort.current = ctrl
    const facts = m.persona.factsFor(answer)
    const show = (text: string, phase: Bot['phase']) => {
      const bubbles = toBubbles(text)
      updateBot(id, (x) => ({ ...x, bubbles, b: Math.max(0, bubbles.length - 1), shown: Infinity, phase: bubbles.length ? phase : x.phase }))
    }
    // Anything the facts don't support is replaced by the engine's own answer.
    const finish = (raw: string) => {
      const text = m.persona.clean(raw)
      const ok = text && m.persona.check(text, facts).ok
      const bubbles = toBubbles(ok ? text : answer.text)
      updateBot(id, (x) => ({ ...x, bubbles, b: bubbles.length - 1, shown: Infinity, phase: 'done', stopped: false }))
      abort.current = null
    }
    m.generate(m.persona.buildMessages(q, answer, history), (t) => { if (!ctrl.signal.aborted) show(m.persona.clean(t), 'writing') }, ctrl.signal)
      .then(finish)
      .catch(() => finish(''))
  }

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
    const bubbles = toBubbles(answer.text)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const useAi = ai?.status === 'ready' && !!aiRef.current && !aiRef.current.persona.lockedToEngine(answer)
    const userId = nextId.current++
    const botId = nextId.current++
    setMsgs((m) => [
      ...m,
      { id: userId, role: 'user', text: q },
      useAi
        ? { id: botId, role: 'assistant', answer, bubbles: [], b: 0, shown: Infinity, phase: 'typing', ai: true }
        : reduce
          ? { id: botId, role: 'assistant', answer, bubbles, b: bubbles.length - 1, shown: Infinity, phase: 'done' }
          : { id: botId, role: 'assistant', answer, bubbles, b: 0, shown: 0, phase: 'typing' },
    ])
    if (useAi) {
      const history: { q: string; a: string }[] = []
      let lastQ = ''
      for (const x of msgs) {
        if (x.role === 'user') lastQ = x.text
        else if (x.role === 'assistant' && x.phase === 'done' && lastQ) history.push({ q: lastQ, a: x.bubbles.join('\n\n') })
      }
      writeWithAi(botId, q, answer, history)
    }
    if (reduce && !useAi) setAnnounce(answer.text)
    setInput('')
    stick.current = true
    track('ask', { intent: answer.intent, kind: answer.kind, mode: useAi ? 'ai' : 'engine' })
    if (embedded) {
      const url = new URL(window.location.href)
      url.searchParams.set('q', q)
      window.history.replaceState(null, '', url)
    }
  }, [engine, ctx, msgs, embedded, ai]) // eslint-disable-line react-hooks/exhaustive-deps

  // Send a message passed in from outside (an example chip, or ?q= on /ask).
  useEffect(() => {
    if (request?.q) send(request.q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.n])

  // A message sent before the engine finished loading is answered as soon as it's ready.
  useEffect(() => {
    if (engine && queued.current) { const q = queued.current; queued.current = undefined; send(q) }
  }, [engine, send])

  // Typing, then each bubble written out, then a short pause and the next bubble.
  const active = msgs.find((m): m is Bot => m.role === 'assistant' && m.phase !== 'done' && !m.ai)
  useEffect(() => {
    if (!active) return
    const update = (fn: (x: Extract<Msg, { role: 'assistant' }>) => Extract<Msg, { role: 'assistant' }>) =>
      setMsgs((m) => m.map((x) => (x.id === active.id && x.role === 'assistant' ? fn(x) : x)))
    if (active.phase === 'typing') {
      const len = active.bubbles[active.b]?.length ?? 0
      const t = setTimeout(() => update((x) => ({ ...x, phase: 'writing' })), (active.b === 0 ? 600 : 380) + Math.min(450, len * 1.5))
      return () => clearTimeout(t)
    }
    const total = pieces(active.bubbles[active.b]).length
    const t = setTimeout(() => update((x) => {
      const shown = Math.min(total, x.shown + 1 + (Math.random() < 0.35 ? 1 : 0))
      if (shown < total) return { ...x, shown }
      if (x.b < x.bubbles.length - 1) return { ...x, b: x.b + 1, shown: 0, phase: 'typing' }
      return { ...x, shown, phase: 'done' }
    }), 18 + Math.random() * 22)
    return () => clearTimeout(t)
  }, [active])

  // Tell screen readers the whole reply once it's finished, not word by word.
  const lastDone = [...msgs].reverse().find((m) => m.role === 'assistant' && m.phase === 'done')
  useEffect(() => {
    if (lastDone && lastDone.role === 'assistant') setAnnounce(lastDone.answer.text)
  }, [lastDone?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the reply as it's written, unless the reader has scrolled up.
  useEffect(() => {
    const el = scroller.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [msgs])

  const stop = () => {
    if (abort.current) { abort.current.abort(); inputRef.current?.focus(); return } // the model's reply is checked and kept as far as it got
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
        <span className="chat-head-avatar"><Avatar size={38} /><i className="live-dot" aria-hidden="true" /></span>
        <div className="chat-title">
          <strong>Sudip</strong>
          <span>{ai?.status === 'ready' ? 'AI version of me, thinking on your device' : 'AI version of me, replies instantly'}</span>
        </div>
        <AiSwitch ai={ai} onStart={switchOnAi} onOff={() => aiRef.current?.turnOff()} />
        {msgs.length ? <button type="button" className="chat-new" onClick={reset} disabled={busy}>New chat</button> : null}
        {onClose ? <button type="button" className="chat-close" onClick={onClose}><span aria-hidden="true">Esc</span><span className="sr-only">Close</span></button> : null}
      </header>

      <div className="chat-scroll" ref={scroller} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60 }}>
        <div className="chat-log">
          <p className="chat-day">Today</p>
          <div className="msg msg--bot msg--welcome">
            <Avatar />
            <div className="msg-body">
              <div className="bubble">Hey! I’m Sudip, or at least the AI version of me.</div>
              <div className="bubble">Ask me anything about my work: what I built at Fusemachines, the stack I use, or whether I’d fit your team.</div>
              {msgs.length === 0 ? (
                <ul className="chat-quick" aria-label="Suggested questions">
                  {SUGGESTIONS.slice(0, 4).map((s) => (<li key={s}><button type="button" onClick={() => send(s)}>{s}</button></li>))}
                </ul>
              ) : null}
              {failed ? <div className="bubble bubble--error">I couldn’t load just now. Refresh the page and try again.</div> : null}
            </div>
          </div>
          {msgs.map((m, i) => m.role === 'user'
            ? <div key={m.id} className="msg msg--user"><div className="bubble">{m.text}</div></div>
            : m.role === 'notice'
              ? <AiNotice key={m.id} ai={ai} onRetry={switchOnAi} />
              : <BotMsg key={m.id} m={m} last={i === msgs.length - 1} onSend={send} onGo={go} />)}
        </div>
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
          placeholder="Message Sudip"
          aria-label="Message"
          maxLength={300}
          enterKeyHint="send"
        />
        {busy
          ? <button type="button" className="chat-send chat-send--stop" onClick={stop} aria-label="Stop"><span /></button>
          : <button type="submit" className="chat-send" disabled={!input.trim()} aria-label="Send"><ArrowUp /></button>}
      </form>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  )
}

function BotMsg({ m, last, onSend, onGo }: {
  m: Bot
  last: boolean
  onSend: (q: string) => void
  onGo: (url: string) => void
}) {
  const a = m.answer
  const done = m.phase === 'done'
  const finished = done && !m.stopped
  // Bubbles already written, then the one being written now.
  const upTo = finished ? m.bubbles.length : m.phase === 'typing' ? (m.ai ? m.bubbles.length : m.b) : m.b + 1
  return (
    <div className={`msg msg--bot${a.kind === 'unsure' ? ' msg--unsure' : ''}`}>
      <Avatar />
      <div className="msg-body">
        {m.bubbles.slice(0, upTo).map((text, i) => {
          const current = !finished && i === m.b
          const shown = current ? pieces(text).slice(0, m.shown).join('') : text
          return <div key={i} className="bubble"><Markdown text={shown} cursor={current && m.phase === 'writing'} /></div>
        })}
        {m.phase === 'typing' ? <Typing /> : null}
        {finished && a.actions.length ? (
          <div className="msg-actions">
            {a.actions.map((x) => (
              <a key={x.href + x.label} className="msg-action" href={x.href}
                {...(x.kind === 'download' || x.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                onClick={(e) => { if (x.kind === 'link' && x.href.startsWith('/')) { e.preventDefault(); onGo(x.href) } }}>{x.label}</a>
            ))}
          </div>
        ) : null}
        {finished && last && a.followups.length ? (
          <ul className="chat-quick" aria-label="Suggested questions">
            {a.followups.map((f) => (<li key={f}><button type="button" onClick={() => onSend(f)}>{f}</button></li>))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

/** Renders the light markdown in a bubble: "- " lists and **bold**. Safe with half-written text. */
function Markdown({ text, cursor }: { text: string; cursor: boolean }) {
  const inline = (s: string) => {
    const parts = s.split('**')
    if (parts.length % 2 === 0) parts[parts.length - 2] += parts.pop() ?? '' // an unfinished **bold** shows as plain text for now
    return parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))
  }
  const caret = cursor ? <span className="caret" aria-hidden="true" /> : null
  const lines = text.replace(/\s+$/, '').split('\n')
  if (lines.length && lines.every((l) => l.startsWith('- '))) {
    return <ul>{lines.map((l, j) => (<li key={j}>{inline(l.slice(2))}{j === lines.length - 1 ? caret : null}</li>))}</ul>
  }
  return <p>{lines.map((l, j) => (<Fragment key={j}>{j ? <br /> : null}{inline(l)}</Fragment>))}{caret}</p>
}

const mb = (bytes: number) => Math.round(bytes / 1e6)

/** The switch in the chat header that turns full AI mode on. Hidden where it can't run. */
function AiSwitch({ ai, onStart, onOff }: { ai: AiState | null; onStart: () => void; onOff: () => void }) {
  if (!ai || ai.status === 'checking' || ai.status === 'unsupported') return null
  if (ai.status === 'loading') {
    const pct = ai.total ? Math.min(99, Math.round((ai.loaded / ai.total) * 100)) : 0
    return <span className="ai-switch is-loading" style={{ ['--pct' as string]: `${pct}%` }} role="status">Loading AI {pct}%</span>
  }
  if (ai.status === 'ready') {
    return <button type="button" className="ai-switch is-on" onClick={onOff} title="Switch back to instant replies"><Sparkle size={12} />Full AI on</button>
  }
  return (
    <button type="button" className="ai-switch" onClick={onStart} title={ai.backend === 'nano' ? 'Uses the AI model built into Chrome' : 'Downloads a small AI model to your browser, once'}>
      <Sparkle size={12} />{ai.status === 'error' ? 'Retry full AI' : 'Full AI'}
    </button>
  )
}

/** The card in the conversation while the model downloads, then a short confirmation. */
function AiNotice({ ai, onRetry }: { ai: AiState | null; onRetry: () => void }) {
  if (!ai) return null
  const nano = ai.backend === 'nano'
  if (ai.status === 'ready') {
    return <div className="ai-notice is-ready"><Sparkle size={14} />Full AI is on. I’ll write every reply from here, right on your device.</div>
  }
  if (ai.status === 'error') {
    return (
      <div className="ai-notice is-error">
        Full AI couldn’t start on this device, so I’ll keep replying the quick way.
        <button type="button" onClick={onRetry}>Try again</button>
      </div>
    )
  }
  const pct = ai.total ? Math.min(99, Math.round((ai.loaded / ai.total) * 100)) : 0
  return (
    <div className="ai-notice" role="status">
      <p>{nano ? 'Starting the AI built into your browser…' : `Downloading my AI model: ${mb(ai.loaded)} of about ${mb(ai.total)} MB. It’s saved in your browser, so this only happens once.`}</p>
      {!nano ? <span className="ai-progress"><span style={{ width: `${pct}%` }} /></span> : null}
      <p className="ai-notice-sub">Keep chatting while it loads. I’ll switch over when it’s ready.</p>
    </div>
  )
}
