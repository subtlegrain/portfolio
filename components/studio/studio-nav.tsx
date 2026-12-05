'use client'

import { useEffect, useState } from 'react'
import { Sparkle } from './sparkle'

type Item = { href: string; label: string }

export function StudioNav({ items, cta, split = 3 }: { items: Item[]; cta: Item; split?: number }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="nav">
      <a className="nav-name" href="/">
        <Sparkle size={26} color="#ffb35c" />
        Sudip Khatri
      </a>
      <nav aria-label="Main" className={open ? 'nav-links is-open' : 'nav-links'} id="nav-links">
        {items.map((item, k) => (
          <a key={item.href} href={item.href} className={k === split ? 'nav-split' : undefined} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <a className="nav-cta" href={cta.href} onClick={() => setOpen(false)}>
          {cta.label}
        </a>
      </nav>
      <button className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((v) => !v)}>
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  )
}
