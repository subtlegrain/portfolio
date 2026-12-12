'use client'

/**
 * The rail of the page's sections.
 */
import { useEffect, useState } from 'react'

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
