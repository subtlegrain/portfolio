'use client'

/**
 * The hero's passage map. Every point is a passage the Ask engine can answer
 * from, placed by its word vector (lib/ask/map.ts, built at build time). Asking
 * a question runs the real engine in the browser and lights up the passages it
 * ranked, with rays from the question to each one. Idle, it replays example
 * questions so the map is never still.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { loadAsk, openAsk } from '@/components/ask/ask'
import type { MapData } from '@/lib/ask/map'

const GROUPS: { key: string; label: string; color: string; docs: string[] }[] = [
  { key: 'cgs', label: 'CGS at Fusemachines', color: '#ffffff', docs: ['cgs'] },
  { key: 'pms', label: 'Hotel PMS', color: '#ffa48a', docs: ['hotel-pms', 'post-hotel-pms'] },
  { key: 'ask', label: 'Ask engine', color: '#8ff0ff', docs: ['ask-engine'] },
  { key: 'me', label: 'Experience and skills', color: '#c9c1ff', docs: [] },
]
const groupOf = (docId: string) => GROUPS.find((g) => g.docs.includes(docId)) ?? GROUPS[3]

const DEMO = ['Do you know LangGraph?', 'How does the CGS retrieval work?', 'Tell me about the hotel PMS', 'How does this chat work?', 'What did you do at Fusemachines?']
const CHIPS = ['Do you know LangGraph?', 'How is the hotel PMS kept reliable?', 'Are you open to remote roles?']

type Lit = Map<number, number>
type Out = { q: string; text: string; source?: { title: string; url: string }; ms: number; n: number }

function plain(text: string) {
  const first = text.split(/\n{2,}/).slice(0, 2).join(' ')
  return first.replace(/\*\*/g, '').replace(/^- /gm, '• ').replace(/\s+/g, ' ').trim()
}

export function Field({ map }: { map: MapData }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const lit = useRef<{ map: Lit; at: number }>({ map: new Map(), at: 0 })
  const touched = useRef(false)
  const [value, setValue] = useState('')
  const [demo, setDemo] = useState(DEMO[0])
  const [out, setOut] = useState<Out | null>(null)
  const index = useRef(new Map(map.nodes.map((n, i) => [n.id, i])))

  const light = useCallback(async (q: string, show: boolean) => {
    const engine = await loadAsk()
    const { answer } = engine.ask(q, {})
    const hits = answer.trace.hits.slice(0, 7)
    const top = hits[0]?.score || 1
    const m: Lit = new Map()
    for (const h of hits) {
      const i = index.current.get(h.id)
      if (i !== undefined && h.score > top * 0.25) m.set(i, h.score / top)
    }
    lit.current = { map: m, at: performance.now() }
    if (show) {
      const s = answer.sources[0]
      setOut({ q, text: plain(answer.text), source: s ? { title: s.section ? `${s.title} › ${s.section}` : s.title, url: s.url } : undefined, ms: answer.trace.ms, n: answer.trace.passages })
    }
  }, [])

  // Idle demo: replay example questions until the visitor asks their own.
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let i = 0
    const run = () => {
      if (touched.current) return
      const q = DEMO[i % DEMO.length]
      setDemo(q)
      void light(q, false)
      i++
    }
    const first = setTimeout(run, 1400)
    const loop = reduced ? undefined : setInterval(run, 5200)
    return () => { clearTimeout(first); if (loop) clearInterval(loop) }
  }, [light])

  // Drawing.
  useEffect(() => {
    const el = canvas.current, wrap = box.current
    if (!el || !wrap) return
    const ctx = el.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true
    const mouse = { x: -9999, y: -9999 }
    const phase = map.nodes.map((_, i) => (i * 2.399) % (Math.PI * 2))
    const born = performance.now()

    const place = (x: number, y: number) => {
      const wide = W > 900
      return wide
        ? { x: W * (0.6 + x * 0.37), y: H * (0.2 + y * 0.62) }
        : { x: W * (0.08 + x * 0.84), y: H * (0.09 + y * 0.2) }
    }
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = wrap.clientWidth; H = wrap.clientHeight
      el.width = W * dpr; el.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    resize()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) raf = requestAnimationFrame(draw) })
    io.observe(wrap)

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top
    }
    const onLeave = () => { mouse.x = mouse.y = -9999 }
    window.addEventListener('pointermove', onMove, { passive: true })
    wrap.addEventListener('pointerleave', onLeave)

    function draw(t: number) {
      if (!visible) return
      ctx!.clearRect(0, 0, W, H)
      const L = lit.current
      const age = Math.max(0, Math.min(1, (t - L.at) / 700))
      const pts = map.nodes.map((n, i) => {
        const p = place(n.x, n.y)
        if (!reduced) {
          const k = Math.min(1, Math.max(0, (t - born - i * 18) / 1400)), e = 1 - Math.pow(1 - k, 3)
          const c = place(0.5, 0.5)
          p.x = c.x + (p.x - c.x) * e; p.y = c.y + (p.y - c.y) * e
        }
        if (!reduced) { p.x += Math.sin(t / 1700 + phase[i]) * 6; p.y += Math.cos(t / 2100 + phase[i]) * 6 }
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy)
        if (d < 140 && d > 0) { const f = (1 - d / 140) * 18; p.x += (dx / d) * f; p.y += (dy / d) * f }
        return p
      })

      // Edges between similar passages.
      for (const [a, b, s] of map.edges) {
        const hot = L.map.has(a) && L.map.has(b)
        ctx!.strokeStyle = hot ? `rgba(214,255,63,${0.8 * age})` : `rgba(255,255,255,${0.16 + s * 0.35})`
        ctx!.lineWidth = hot ? 2 : 1
        ctx!.beginPath(); ctx!.moveTo(pts[a].x, pts[a].y); ctx!.lineTo(pts[b].x, pts[b].y); ctx!.stroke()
      }

      // Rays from the question box to each retrieved passage.
      const f = form.current?.getBoundingClientRect(), r = wrap!.getBoundingClientRect()
      if (f && L.map.size && W > 900) {
        const ox = f.left - r.left + Math.min(f.width * 0.5, 220), oy = f.top - r.top
        for (const [i, s] of L.map) {
          const p = pts[i]
          const g = ctx!.createLinearGradient(ox, oy, p.x, p.y)
          g.addColorStop(0, 'rgba(214,255,63,0)')
          g.addColorStop(1, `rgba(214,255,63,${0.75 * s * age})`)
          ctx!.strokeStyle = g
          ctx!.lineWidth = 1 + s * 2
          ctx!.setLineDash(reduced ? [] : [6, 10])
          ctx!.lineDashOffset = reduced ? 0 : -t / 30
          ctx!.beginPath(); ctx!.moveTo(ox, oy)
          ctx!.quadraticCurveTo((ox + p.x) / 2, Math.min(oy, p.y) - 60, p.x, p.y)
          ctx!.stroke()
          ctx!.setLineDash([])
        }
      }

      // Points.
      let hover = -1, best = 22
      map.nodes.forEach((n, i) => {
        const p = pts[i]
        const s = L.map.get(i)
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y)
        if (d < best) { best = d; hover = i }
        const base = n.section ? 4 : 6.5
        if (s) {
          const pulse = reduced ? 0 : (Math.sin(t / 260 + i) + 1) * 3
          ctx!.fillStyle = `rgba(214,255,63,${0.18 * age})`
          ctx!.beginPath(); ctx!.arc(p.x, p.y, (10 + s * 16 + pulse) * age, 0, Math.PI * 2); ctx!.fill()
          ctx!.fillStyle = '#d6ff3f'
          ctx!.beginPath(); ctx!.arc(p.x, p.y, base + 2 + s * 4, 0, Math.PI * 2); ctx!.fill()
        } else {
          ctx!.fillStyle = groupOf(n.docId).color
          ctx!.globalAlpha = L.map.size ? 0.55 : 0.9
          ctx!.beginPath(); ctx!.arc(p.x, p.y, base, 0, Math.PI * 2); ctx!.fill()
          ctx!.globalAlpha = 1
        }
      })
      if (hover >= 0 && tip.current) {
        const n = map.nodes[hover], p = pts[hover]
        tip.current.style.left = `${p.x}px`; tip.current.style.top = `${p.y}px`
        tip.current.dataset.on = 'true'
        tip.current.innerHTML = ''
        const b = document.createElement('b'); b.textContent = n.title
        tip.current.append(b, document.createTextNode(n.section ?? 'Overview'))
        ctx!.strokeStyle = '#fff'; ctx!.lineWidth = 2
        ctx!.beginPath(); ctx!.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx!.stroke()
      } else if (tip.current) tip.current.dataset.on = 'false'

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); wrap.removeEventListener('pointerleave', onLeave) }
  }, [map])

  const ask = (q: string) => {
    const query = q.trim()
    if (!query) return
    touched.current = true
    setValue(query)
    void light(query, true)
  }

  return (
    <>
      <div className="field" ref={box} aria-hidden="true">
        <canvas ref={canvas} />
        <div className="field-tip" ref={tip} />
      </div>
      <div className="ask-hero fade-in">
        <form ref={form} className="ask-form" role="search" onSubmit={(e) => { e.preventDefault(); ask(value) }} onPointerEnter={() => void loadAsk()}>
          <label htmlFor="hero-q" className="sr-only">Ask about my work</label>
          <input id="hero-q" value={value} onChange={(e) => { touched.current = true; setValue(e.target.value) }} placeholder={`Ask anything, e.g. “${demo}”`} autoComplete="off" />
          <button type="submit">
            <span>Ask</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </form>
        {out ? (
          <div className="ask-out" aria-live="polite">
            <p>{out.text}</p>
            <div className="ask-meta">
              <span>Ranked <b>{out.n}</b> passages in <b>{out.ms < 1 ? out.ms.toFixed(2) : out.ms.toFixed(1)} ms</b>, in your browser</span>
              {out.source ? <a href={out.source.url}>Source: {out.source.title}</a> : null}
              <button type="button" onClick={() => openAsk(out.q)}>Continue in the full chat</button>
            </div>
          </div>
        ) : (
          <div className="ask-chips">
            {CHIPS.map((c) => (<button key={c} type="button" onClick={() => ask(c)}>{c}</button>))}
          </div>
        )}
      </div>
    </>
  )
}

export function FieldLegend() {
  return (
    <div className="legend" aria-hidden="true">
      {GROUPS.map((g) => (<span key={g.key}><i style={{ background: g.color }} />{g.label}</span>))}
      <span><i style={{ background: '#d6ff3f' }} />Retrieved for your question</span>
    </div>
  )
}
