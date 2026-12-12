'use client'

/**
 * Site-wide motion: smooth scrolling (Lenis), a cursor follower that labels
 * what you're pointing at ([data-cursor]), and a rail of the page's sections.
 * All three switch off with reduced motion; the follower only runs with a mouse.
 */
import Lenis from 'lenis'
import { useEffect, useRef, useState } from 'react'

export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.11 })
    // Dialogs (the Ask chat, the lightbox) scroll on their own.
    const stop = () => (document.querySelector('dialog[open]') ? lenis.stop() : lenis.start())
    const mo = new MutationObserver(stop)
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    return () => { mo.disconnect(); lenis.destroy() }
  }, [])
  return null
}

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = dot.current
    if (!el) return
    el.dataset.on = 'true'
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button')
      const text = t?.dataset.cursor ?? ''
      setLabel(text)
      el.dataset.mode = text ? 'label' : t ? 'link' : ''
    }
    const loop = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  return <div className="cursor" ref={dot} aria-hidden="true"><span>{label}</span></div>
}

export function Rail({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id)
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
    }, { rootMargin: '-45% 0px -50% 0px' })
    for (const s of sections) { const el = document.getElementById(s.id); if (el) io.observe(el) }
    return () => io.disconnect()
  }, [sections])
  return (
    <nav className="rail" aria-label="Sections on this page">
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
          <span>{s.label}</span><i aria-hidden="true" />
        </a>
      ))}
    </nav>
  )
}
