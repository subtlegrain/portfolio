'use client'

/**
 * The hero's knowledge map, in 3D. Every passage the agent can answer from is
 * a point placed by its word vector (lib/ask/map.ts: three principal
 * components of TF-IDF, built at build time), inside a cloud of drifting dust
 * seeded around each project. The scene orbits slowly, tilts with the pointer
 * and can be dragged. When the agent answers (or, idle, an example question),
 * the passages it read light up and the scene turns to face them.
 */
import { useCallback, useEffect, useRef } from 'react'
import { loadAsk } from '@/components/ask/ask'
import type { MapData } from '@/lib/ask/map'

const GROUPS: { key: string; label: string; color: string; docs: string[] }[] = [
  { key: 'cgs', label: 'CGS · Fusemachines', color: '#ffffff', docs: ['cgs'] },
  { key: 'pms', label: 'Hotel PMS', color: '#ffb199', docs: ['hotel-pms', 'post-hotel-pms'] },
  { key: 'ask', label: 'Ask engine', color: '#9ff3ff', docs: ['ask-engine'] },
  { key: 'me', label: 'Experience & skills', color: '#cfc8ff', docs: [] },
]
const groupOf = (docId: string) => GROUPS.find((g) => g.docs.includes(docId)) ?? GROUPS[3]
const DEMO = ['Do you know LangGraph?', 'How does the CGS retrieval work?', 'Tell me about the hotel PMS', 'How does this chat work?', 'What did you do at Fusemachines?']

type V = { x: number; y: number; z: number }
const rot = (p: V, yaw: number, pitch: number): V => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
  const x = p.x * cy + p.z * sy, z0 = -p.x * sy + p.z * cy
  return { x, y: p.y * cp - z0 * sp, z: p.y * sp + z0 * cp }
}
function seeded(seed: number) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }

export function Field({ map }: { map: MapData }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const lit = useRef<{ map: Map<number, number>; at: number }>({ map: new Map(), at: 0 })
  const touched = useRef(false)
  const index = useRef(new Map(map.nodes.map((n, i) => [n.id, i])))

  const show = useCallback((hits: { id: string; score: number }[]) => {
    const top = hits[0]?.score || 1
    const m = new Map<number, number>()
    for (const h of hits) { const i = index.current.get(h.id); if (i !== undefined && h.score > top * 0.25) m.set(i, h.score / top) }
    lit.current = { map: m, at: performance.now() }
  }, [])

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
    const first = setTimeout(run, 2200)
    const loop = reduced ? undefined : setInterval(run, 6500)
    return () => { clearTimeout(first); if (loop) clearInterval(loop); window.removeEventListener('ask:answer', onAnswer) }
  }, [show])

  useEffect(() => {
    const el = canvas.current, wrap = box.current
    if (!el || !wrap) return
    const ctx = el.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const mono = getComputedStyle(document.documentElement).getPropertyValue('--ff-code') || 'monospace'
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true

    // Model space, centred on the origin.
    const P: V[] = map.nodes.map((n) => ({ x: (n.x - 0.5) * 2, y: (n.y - 0.5) * 1.7, z: (n.z - 0.5) * 2 }))
    const centre = (idx: number[]) => idx.reduce((a, i) => ({ x: a.x + P[i].x / idx.length, y: a.y + P[i].y / idx.length, z: a.z + P[i].z / idx.length }), { x: 0, y: 0, z: 0 })
    const clusters = GROUPS.slice(0, 3).map((g) => {
      const idx = map.nodes.map((n, i) => (g.docs.includes(n.docId) ? i : -1)).filter((i) => i >= 0)
      return { g, c: idx.length ? centre(idx) : { x: 0, y: 0, z: 0 } }
    })
    // Dust: most of it gathered around the passages, the rest a loose sphere.
    const rand = seeded(11)
    const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5
    const dust = Array.from({ length: 260 }, (_, k) => {
      const near = k < 200 ? P[Math.floor(rand() * P.length)] : { x: 0, y: 0, z: 0 }
      const s = k < 200 ? 0.16 : 1.25
      return { p: { x: near.x + gauss() * s, y: near.y + gauss() * s * 0.8, z: near.z + gauss() * s }, w: 0.2 + rand() * 0.8, sp: (rand() - 0.5) * 0.6 }
    })

    let yaw = 0.6, dragYaw = 0
    const pitch = -0.28
    let drag: { x: number; yaw: number } | null = null
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, sx: -9999, sy: -9999 }
    let target: number | null = null, targetUntil = 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      W = wrap.clientWidth; H = wrap.clientHeight
      el.width = W * dpr; el.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = new ResizeObserver(resize); ro.observe(wrap); resize()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.hidden; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(draw) }); io.observe(wrap)
    const onVis = () => { visible = !document.hidden; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(draw) }
    document.addEventListener('visibilitychange', onVis)
    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      pointer.sx = e.clientX - r.left; pointer.sy = e.clientY - r.top
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2; pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
      if (drag) dragYaw = drag.yaw + (e.clientX - drag.x) * 0.006
    }
    const onDown = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom || (e.target as HTMLElement).closest('a,button,input,textarea,p,h1,dialog')) return
      drag = { x: e.clientX, yaw: dragYaw }
    }
    const onUp = () => { drag = null }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)

    const born = performance.now()
    let last = born, lastLitAt = 0
    const widths: Record<string, number> = {}

    function draw(t: number) {
      if (!visible) return
      const dt = Math.min(64, t - last); last = t
      const L = lit.current
      // Turn to face what was just retrieved, hold, then drift on.
      if (L.at !== lastLitAt && L.map.size) {
        lastLitAt = L.at
        const c = centre([...L.map.keys()])
        target = Math.atan2(c.x, -c.z); targetUntil = t + 4200
      }
      if (!reduced) {
        if (target !== null && t < targetUntil) {
          let d = target - (yaw + dragYaw); d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * 0.035
        } else { target = null; yaw += 0.00009 * dt }
        pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05
      }
      const Y = yaw + dragYaw + pointer.x * 0.25, X = pitch + pointer.y * 0.18
      const wide = W > 900
      const cx = wide ? W * 0.71 : W * 0.5, cy = wide ? H * 0.5 : H * 0.27
      const S = wide ? Math.min(W * 0.15, H * 0.3) : Math.min(W * 0.34, H * 0.18)
      const F = 3.2
      const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, (t - born) / 1800), 3)
      const proj = (p: V) => { const r = rot(p, Y, X); const f = F / (F + r.z); return { x: cx + r.x * f * S * intro, y: cy + r.y * f * S * intro, z: r.z, f } }
      const age = Math.max(0, Math.min(1, (t - L.at) / 600))

      ctx!.clearRect(0, 0, W, H)

      // Dust.
      for (const d of dust) {
        const p = reduced ? d.p : rot(d.p, t * 0.00004 * d.sp, 0)
        const q = proj(p)
        const a = Math.max(0, Math.min(1, (1.4 - q.z) / 2.4)) * d.w * 0.8 * intro
        ctx!.fillStyle = `rgba(214,220,255,${a})`
        const s = 0.8 + q.f * 1.1
        ctx!.fillRect(q.x, q.y, s, s)
      }

      const pts = P.map(proj)
      // Edges.
      for (const [a, b, s] of map.edges) {
        const hot = L.map.has(a) && L.map.has(b)
        const depth = Math.max(0.1, Math.min(1, (1.6 - (pts[a].z + pts[b].z) / 2) / 2.6))
        ctx!.strokeStyle = hot ? `rgba(214,255,63,${0.9 * age})` : `rgba(255,255,255,${(0.06 + s * 0.22) * depth * intro})`
        ctx!.lineWidth = hot ? 1.6 : 1
        ctx!.beginPath(); ctx!.moveTo(pts[a].x, pts[a].y); ctx!.lineTo(pts[b].x, pts[b].y); ctx!.stroke()
      }

      // Points, far to near.
      const order = pts.map((_, i) => i).sort((a, b) => pts[b].z - pts[a].z)
      let hover = -1, best = 20
      for (const i of order) {
        const n = map.nodes[i], p = pts[i], s = L.map.get(i)
        const depth = Math.max(0.25, Math.min(1, (1.6 - p.z) / 2.4))
        const r = (n.section ? 2.4 : 4) * p.f * (wide ? 1.15 : 1)
        const d = Math.hypot(p.x - pointer.sx, p.y - pointer.sy)
        if (d < best) { best = d; hover = i }
        if (s) {
          ctx!.fillStyle = '#d6ff3f'
          ctx!.beginPath(); ctx!.arc(p.x, p.y, r + 2 + s * 3 * age, 0, Math.PI * 2); ctx!.fill()
          ctx!.strokeStyle = '#0b0a17'; ctx!.lineWidth = 1.5; ctx!.stroke()
        } else {
          ctx!.globalAlpha = depth * (L.map.size ? 0.6 : 1) * intro
          ctx!.fillStyle = groupOf(n.docId).color
          ctx!.beginPath(); ctx!.arc(p.x, p.y, r, 0, Math.PI * 2); ctx!.fill()
          ctx!.globalAlpha = 1
        }
      }

      // Floating project labels with a short leader.
      ctx!.font = `500 12px ${mono}`
      for (const { g, c } of clusters) {
        const q = proj(c)
        const text = g.label.toUpperCase(), tw = (widths[g.key] ??= ctx!.measureText(text).width)
        const left = q.x + 46 + tw > W - 8
        const lx = left ? q.x - 26 : q.x + 26, ly = q.y - 34
        const a = Math.max(0.25, Math.min(1, (1.6 - q.z) / 2.2)) * intro
        ctx!.strokeStyle = `rgba(255,255,255,${0.45 * a})`; ctx!.lineWidth = 1
        ctx!.beginPath(); ctx!.moveTo(q.x, q.y); ctx!.lineTo(lx, ly); ctx!.lineTo(left ? lx - 8 : lx + 8, ly); ctx!.stroke()
        ctx!.fillStyle = `rgba(255,255,255,${0.9 * a})`
        ctx!.fillText(text, left ? lx - 12 - tw : lx + 12, ly + 4)
      }

      if (hover >= 0 && tip.current && !drag) {
        const n = map.nodes[hover], p = pts[hover]
        tip.current.style.left = `${p.x}px`; tip.current.style.top = `${p.y}px`
        tip.current.dataset.on = 'true'
        tip.current.replaceChildren(Object.assign(document.createElement('b'), { textContent: n.title }), document.createTextNode(n.section ?? 'Overview'))
      } else if (tip.current) tip.current.dataset.on = 'false'

      wrap!.dataset.drag = drag ? 'true' : 'false'
      if (!reduced || t - born < 2000) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onDown); window.removeEventListener('pointerup', onUp) }
  }, [map])

  return (
    <div className="field" ref={box} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="field-tip" ref={tip} />
    </div>
  )
}
