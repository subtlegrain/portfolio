'use client'

/** The home page's section index: the line beside the section you're reading grows. */
import { useEffect, useState } from 'react'

export function Scrollspy({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id)
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
    }, { rootMargin: '-35% 0px -60% 0px' })
    for (const s of sections) { const el = document.getElementById(s.id); if (el) io.observe(el) }
    return () => io.disconnect()
  }, [sections])
  return (
    <nav className="spy" aria-label="On this page">
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
              <span className="spy-n">{String(i + 1).padStart(2, '0')}</span><i aria-hidden="true" /><span>{s.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
