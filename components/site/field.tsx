'use client'

/**
 * The hero's passage map. Every point is a passage the Ask engine can answer
 * from, placed by its word vector (lib/ask/map.ts, built at build time). Asking
 * a question runs the real engine in the browser and lights up the passages it
 * ranked, with rays from the question to each one. Idle, it replays example
 * questions so the map is never still.
 */
import { useCallback, useEffect, useRef } from 'react'
import { loadAsk } from '@/components/ask/ask'
import type { MapData } from '@/lib/ask/map'

const GROUPS: { key: string; label: string; color: string; docs: string[] }[] = [
  { key: 'cgs', label: 'CGS at Fusemachines', color: '#ffffff', docs: ['cgs'] },
  { key: 'pms', label: 'Hotel PMS', color: '#ffa48a', docs: ['hotel-pms', 'post-hotel-pms'] },
  { key: 'ask', label: 'Ask engine', color: '#8ff0ff', docs: ['ask-engine'] },
  { key: 'me', label: 'Experience and skills', color: '#c9c1ff', docs: [] },
]
const groupOf = (docId: string) => GROUPS.find((g) => g.docs.includes(docId)) ?? GROUPS[3]

const DEMO = ['Do you know LangGraph?', 'How does the CGS retrieval work?', 'Tell me about the hotel PMS', 'How does this chat work?', 'What did you do at Fusemachines?']

type Lit = Map<number, number>

export function Field({ map }: { map: MapData }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const lit = useRef<{ map: Lit; at: number }>({ map: new Map(), at: 0 })
  const touched = useRef(false)
  const index = useRef(new Map(map.nodes.map((n, i) => [n.id, i])))

  const show = useCallback((hits: { id: string; score: number }[]) => {
    const top = hits[0]?.score || 1
    const m: Lit = new Map()
    for (const h of hits) {
      const i = index.current.get(h.id)
      if (i !== undefined && h.score > top * 0.25) m.set(i, h.score / top)
    }
    lit.current = { map: m, at: performance.now() }
  }, [])

  // Idle: replay example questions. Once the visitor asks the agent, show theirs.
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let i = 0
    const run = async () => {
      if (touched.current) return
      const engine = await loadAsk()
      show(engine.ask(DEMO[i++ % DEMO.length], {}).answer.trace.hits.slice(0, 7))
    }
    const onAnswer = (e: Event) => { touched.current = true; show((e as CustomEvent<{ hits: { id: string; score: number }[] }>).detail.hits) }
    window.addEventListener('ask:answer', onAnswer)
    const first = setTimeout(run, 1400)
    const loop = reduced ? undefined : setInterval(run, 5200)
    return () => { clearTimeout(first); if (loop) clearInterval(loop); window.removeEventListener('ask:answer', onAnswer) }
  }, [show])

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

      // Points.
      let hover = -1, best = 22
      map.nodes.forEach((n, i) => {
        const p = pts[i]
        const s = L.map.get(i)
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y)
        if (d < best) { best = d; hover = i }
        const base = n.section ? 4 : 6.5
        if (s) {
          ctx!.fillStyle = '#d6ff3f'
          ctx!.beginPath(); ctx!.arc(p.x, p.y, (base + 1 + s * 3) * (0.6 + 0.4 * age), 0, Math.PI * 2); ctx!.fill()
          ctx!.strokeStyle = '#0f0d1f'; ctx!.lineWidth = 1.5; ctx!.stroke()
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

  return (
    <div className="field" ref={box} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="field-tip" ref={tip} />
    </div>
  )
}

export function FieldLegend() {
  return (
    <div className="legend" aria-hidden="true">
      {GROUPS.map((g) => (<span key={g.key}><i style={{ background: g.color }} />{g.label}</span>))}
      <span><i style={{ background: '#d6ff3f' }} />What the agent is reading</span>
    </div>
  )
}
