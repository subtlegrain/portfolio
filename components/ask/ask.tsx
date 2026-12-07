'use client'

/**
 * The Ask box: a ⌘K / Ctrl+K dialog on every page, and an embedded panel on /ask.
 * The engine (lib/ask) loads on first use and runs entirely in the browser.
 */
import { track } from '@vercel/analytics'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Answer, AskContext, Engine, SearchResult } from '@/lib/ask/engine'
import { SUGGESTIONS } from '@/lib/ask/suggestions'
import { Sparkle } from '@/components/studio/sparkle'
import { AnswerTrace } from './ask-trace'

type Audience = AskContext['audience']
type Loaded = { engine: Engine; highlight: (text: string, stems: Iterable<string>) => { t: string; hit: boolean }[] }

let loading: Promise<Loaded> | null = null
/** Loads the engine and builds its index once per visit. Safe to call often. */
export function loadAsk(): Promise<Loaded> {
  loading ??= import('@/lib/ask/engine').then((m) => ({ engine: m.createEngine(), highlight: m.highlight }))
  return loading
}

/** Opens the Ask dialog from anywhere, optionally asking a question straight away. */
export function openAsk(question?: string) {
  window.dispatchEvent(new CustomEvent('ask:open', { detail: { question } }))
}

const audienceFor = (path: string | null): Audience => (path && (path.startsWith('/ai') || path.startsWith('/about')) ? 'employers' : 'clients')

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
      onClick={() => openAsk()}
      onPointerEnter={() => void loadAsk()}
      onFocus={() => void loadAsk()}
      aria-label="Ask a question or search this site"
      aria-keyshortcuts="Control+K Meta+K"
    >
      <SearchIcon />
      {compact ? null : <><span>Ask</span><kbd>{shortcut}</kbd></>}
    </button>
  )
}

/** A search-box-shaped button with example questions, for use inside a page. */
export function AskBar({ audience, label, chips }: { audience: Audience; label: string; chips?: string[] }) {
  return (
    <div className="ask-bar" onPointerEnter={() => void loadAsk()}>
      <button type="button" className="ask-bar-field" onClick={() => openAsk()} onFocus={() => void loadAsk()}>
        <SearchIcon /><span>{label}</span>
      </button>
      <ul className="ask-bar-chips" aria-label="Example questions">
        {(chips ?? SUGGESTIONS[audience].slice(0, 3)).map((c) => (
          <li key={c}><button type="button" onClick={() => openAsk(c)}>{c}</button></li>
        ))}
      </ul>
    </div>
  )
}

/** The dialog, its keyboard shortcuts and its open/close events. Mount once per page. */
export function AskRoot() {
  const pathname = usePathname()
  const ref = useRef<HTMLDialogElement>(null)
  const [mounted, setMounted] = useState(false)
  const [audience, setAudience] = useState<Audience>(() => audienceFor(pathname))
  const [request, setRequest] = useState<{ q: string; n: number } | undefined>()

  useEffect(() => setAudience(audienceFor(pathname)), [pathname])

  const show = useCallback((question?: string) => {
    void loadAsk()
    setMounted(true)
    if (question) setRequest((r) => ({ q: question, n: (r?.n ?? 0) + 1 }))
    const d = ref.current
    if (d && !d.open) d.showModal()
    requestAnimationFrame(() => d?.querySelector<HTMLInputElement>('.ask-input')?.focus())
  }, [])

  useEffect(() => {
    const onOpen = (e: Event) => show((e as CustomEvent<{ question?: string }>).detail?.question)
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
    <dialog
      ref={ref}
      className="ask-dialog"
      aria-label="Ask Sudip’s site"
      onClick={(e) => { if (e.target === ref.current) ref.current?.close() }}
    >
      {mounted ? (
        <AskPanel audience={audience} onAudience={setAudience} request={request} onClose={() => ref.current?.close()} />
      ) : null}
    </dialog>
  )
}

type Turn = { id: number; q: string; answer: Answer }
type Option =
  | { kind: 'ask'; id: string; text: string }
  | { kind: 'question'; id: string; text: string }
  | { kind: 'page'; id: string; result: SearchResult }

const TYPE_LABEL: Record<string, string> = {
  bio: 'About', experience: 'Experience', project: 'Project', education: 'Education', skills: 'Skills', studio: 'How it works',
  faq: 'FAQ', package: 'Pricing', care: 'Pricing', industry: 'Services', contact: 'Contact', offer: 'Pricing',
}

export function AskPanel({
  audience,
  onAudience,
  request,
  embedded = false,
  onClose,
}: {
  audience: Audience
  onAudience: (a: Audience) => void
  /** A question to ask now. Changing `n` asks again. */
  request?: { q: string; n: number }
  embedded?: boolean
  onClose?: () => void
}) {
  const uid = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [thread, setThread] = useState<Turn[]>([])
  const [ctx, setCtx] = useState<AskContext>({ audience })
  const queued = useRef<string | undefined>(undefined)
  const nextId = useRef(1)

  useEffect(() => {
    let alive = true
    loadAsk().then((l) => alive && setLoaded(l)).catch(() => alive && setFailed(true))
    return () => { alive = false }
  }, [])

  useEffect(() => setCtx((c) => ({ ...c, audience })), [audience])

  useEffect(() => {
    if (!embedded) requestAnimationFrame(() => inputRef.current?.focus())
  }, [embedded])

  const ask = useCallback((text: string) => {
    const q = text.trim()
    if (!q) return
    if (!loaded) { queued.current = q; setQuery(''); return }
    const { answer, context } = loaded.engine.ask(q, { ...ctx, audience })
    setCtx(context)
    const id = nextId.current++
    setThread((t) => [...t, { id, q, answer }])
    setQuery('')
    setActive(0)
    track('ask', { intent: answer.intent, kind: answer.kind, audience, ms: Math.round(answer.trace.ms * 100) / 100 })
    if (embedded) {
      const url = new URL(window.location.href)
      url.searchParams.set('q', q)
      window.history.replaceState(null, '', url)
    }
    requestAnimationFrame(() => {
      document.getElementById(`${uid}-turn-${id}`)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    })
  }, [loaded, ctx, audience, embedded, uid])

  useEffect(() => {
    if (request?.q) ask(request.q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.n])

  // A question asked before the engine finished loading is answered as soon as it's ready.
  useEffect(() => {
    if (loaded && queued.current) { const q = queued.current; queued.current = undefined; ask(q) }
  }, [loaded, ask])

  const { options, results } = useMemo(() => {
    const q = query.trim()
    if (!q) return { options: [] as Option[], results: [] as SearchResult[] }
    const results = loaded ? loaded.engine.search(q, audience, 5) : []
    const questions = loaded ? loaded.engine.suggest(q, audience, 3) : []
    const options: Option[] = [
      { kind: 'ask', id: `${uid}-opt-ask`, text: q },
      ...questions.filter((s) => s.toLowerCase() !== q.toLowerCase()).map((s, i) => ({ kind: 'question' as const, id: `${uid}-opt-q${i}`, text: s })),
      ...results.map((r, i) => ({ kind: 'page' as const, id: `${uid}-opt-p${i}`, result: r })),
    ]
    return { options, results }
  }, [query, loaded, audience, uid])

  const go = (url: string) => {
    onClose?.()
    if (url.startsWith('#')) {
      document.getElementById(url.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      history.replaceState(null, '', url)
    } else window.location.assign(url)
  }

  const choose = (o: Option | undefined) => {
    if (!o) return
    if (o.kind === 'page') go(o.result.url)
    else ask(o.text)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && options.length) { e.preventDefault(); setActive((a) => (a + 1) % options.length) }
    else if (e.key === 'ArrowUp' && options.length) { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length) }
    else if (e.key === 'Enter') { e.preventDefault(); options.length ? choose(options[active]) : ask(query) }
    else if (e.key === 'Escape' && query) { e.preventDefault(); e.stopPropagation(); setQuery('') }
  }

  const hl = (text: string, stems: string[]) =>
    loaded ? loaded.highlight(text, stems).map((p, i) => (p.hit ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>)) : text

  const showList = query.trim().length > 0
  const placeholder = audience === 'employers' ? 'Ask about my experience or skills' : 'Ask about prices or timelines'

  return (
    <div className={embedded ? 'ask-panel ask-panel--embedded' : 'ask-panel'}>
      <div className="ask-head">
        <span className="ask-head-icon"><SearchIcon /></span>
        <input
          ref={inputRef}
          className="ask-input"
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0) }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Ask a question or search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${uid}-list`}
          aria-activedescendant={showList && options[active] ? options[active].id : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={300}
        />
        {onClose ? <button type="button" className="ask-close" onClick={onClose}><span className="ask-close-key">Esc</span><span className="sr-only">Close</span></button> : null}
      </div>

      <div className="ask-body" ref={threadRef}>
        {showList ? (
          <ul className="ask-list" id={`${uid}-list`} role="listbox" aria-label="Suggestions and matching pages">
            {options.map((o, i) => (
              <li
                key={o.id}
                id={o.id}
                role="option"
                aria-selected={i === active}
                className={`ask-opt ask-opt--${o.kind}${i === active ? ' is-active' : ''}`}
                onMouseMove={() => setActive(i)}
                onClick={() => choose(o)}
              >
                {o.kind === 'ask' ? (
                  <><Sparkle size={16} /><span className="ask-opt-main">Ask “{o.text}”</span><kbd>↵</kbd></>
                ) : o.kind === 'question' ? (
                  <><span className="ask-opt-q" aria-hidden="true">?</span><span className="ask-opt-main">{o.text}</span></>
                ) : (
                  <>
                    <span className="ask-opt-type">{TYPE_LABEL[o.result.type] ?? 'Page'}</span>
                    <span className="ask-opt-main">
                      <strong>{o.result.section ?? o.result.title}</strong>
                      {o.result.section ? <small>{o.result.title}</small> : null}
                      <span className="ask-opt-snip">{hl(o.result.snippet, o.result.stems)}</span>
                    </span>
                  </>
                )}
              </li>
            ))}
            {loaded && query.trim().length > 1 && !results.length ? <li className="ask-none" role="presentation">No pages match yet. Press Enter to ask anyway.</li> : null}
          </ul>
        ) : thread.length ? (
          <div className="ask-thread" aria-live="polite">
            {thread.map((t, i) => (
              <AnswerCard key={t.id} id={`${uid}-turn-${t.id}`} turn={t} latest={i === thread.length - 1} hl={hl} onAsk={ask} onGo={go} />
            ))}
          </div>
        ) : (
          <div className="ask-empty">
            <p className="ask-empty-title">{audience === 'employers' ? 'Ask about my work, the way you would in an interview.' : 'Ask the questions you’d ask me in person.'}</p>
            <ul className="ask-chips">
              {SUGGESTIONS[audience].map((s) => (<li key={s}><button type="button" onClick={() => ask(s)}>{s}</button></li>))}
            </ul>
            {failed ? <p className="ask-error">The Ask box didn’t load. Refresh the page and try again.</p> : null}
          </div>
        )}
      </div>

      <div className="ask-foot">
        <div className="ask-aud" role="radiogroup" aria-label="Answer for">
          {(['clients', 'employers'] as Audience[]).map((a) => (
            <button key={a} type="button" role="radio" aria-checked={audience === a} className={audience === a ? 'is-on' : ''} onClick={() => onAudience(a)}>
              {a === 'clients' ? 'Business owner' : 'Hiring team'}
            </button>
          ))}
        </div>
        <p className="ask-privacy"><Sparkle size={12} />Runs in your browser. Nothing you type is sent anywhere.</p>
      </div>
    </div>
  )
}

function AnswerCard({ id, turn, latest, hl, onAsk, onGo }: {
  id: string
  turn: Turn
  latest: boolean
  hl: (text: string, stems: string[]) => React.ReactNode
  onAsk: (q: string) => void
  onGo: (url: string) => void
}) {
  const a = turn.answer
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const url = `${window.location.origin}/ask?q=${encodeURIComponent(turn.q)}`
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { window.prompt('Copy this link', url) }
  }
  return (
    <article className={`ask-turn${a.kind === 'unsure' ? ' ask-turn--unsure' : ''}${latest ? ' is-latest' : ''}`} id={id} aria-label={`Answer to: ${turn.q}`}>
      <p className="ask-q">{turn.q}</p>
      <div className="ask-a">
        {a.paragraphs.map((p, i) => (<p key={i}>{hl(p, a.highlight)}</p>))}
        {a.bullets?.length ? <ul className="ask-bullets">{a.bullets.map((b) => (<li key={b}><Sparkle size={11} />{hl(b, a.highlight)}</li>))}</ul> : null}
        {a.table ? (
          <div className="ask-table-wrap" tabIndex={0} role="region" aria-label={a.table.caption}>
            <table className="ask-table">
              <caption className="sr-only">{a.table.caption}</caption>
              <thead><tr>{a.table.head.map((h, i) => (<th key={i} scope="col">{h}</th>))}</tr></thead>
              <tbody>{a.table.rows.map((r) => (<tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i} className={c === '✓' ? 'is-yes' : c === '–' ? 'is-no' : c.length <= 14 ? 'is-short' : undefined}>{c === '✓' ? <span aria-label="Included">✓</span> : c === '–' ? <span aria-label="Not included">–</span> : c}</td>))}</tr>))}</tbody>
            </table>
          </div>
        ) : null}
        {a.facts?.length ? (
          <dl className="ask-facts">
            {a.facts.map((f) => (<div key={f.label}><dt>{f.label}</dt><dd>{hl(f.value, a.highlight)}</dd></div>))}
          </dl>
        ) : null}
        {a.actions.length ? (
          <div className="ask-actions">
            {a.actions.map((x, i) => (
              <a
                key={x.href + x.label}
                className={i === 0 ? 'btn btn-pop btn-yellow ask-act' : 'btn btn-pop ask-act'}
                href={x.href}
                {...(x.kind === 'whatsapp' || (x.kind === 'link' && x.href.startsWith('http')) ? { target: '_blank', rel: 'noreferrer' } : {})}
                {...(x.kind === 'download' ? { target: '_blank', rel: 'noreferrer' } : {})}
                onClick={(e) => { if (x.kind === 'link' && !x.href.startsWith('http')) { e.preventDefault(); onGo(x.href) } }}
              >{x.label}</a>
            ))}
          </div>
        ) : null}
        {a.sources.length ? (
          <p className="ask-sources">
            <span>{a.kind === 'unsure' ? 'Closest pages:' : 'From:'}</span>
            {a.sources.map((s) => (
              <a key={s.id} href={s.url} onClick={(e) => { e.preventDefault(); onGo(s.url) }}>{s.section ? `${s.title} › ${s.section}` : s.title}</a>
            ))}
          </p>
        ) : null}
      </div>
      {a.followups.length ? (
        <ul className="ask-chips ask-chips--small" aria-label="Follow-up questions">
          {a.followups.map((f) => (<li key={f}><button type="button" onClick={() => onAsk(f)}>{f}</button></li>))}
        </ul>
      ) : null}
      <div className="ask-tools">
        <details className="ask-how">
          <summary>How this was answered</summary>
          <AnswerTrace answer={a} />
        </details>
        <button type="button" className="ask-copy" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
      </div>
    </article>
  )
}
