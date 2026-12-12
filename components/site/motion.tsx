'use client'

/**
 * Site-wide motion: smooth scrolling (Lenis) and a rail of the page's sections.
 * Smooth scrolling is off with reduced motion.
 */
import Lenis from 'lenis'
import { useEffect, useState } from 'react'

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
