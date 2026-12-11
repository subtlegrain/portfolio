'use client'

import { useEffect, useState } from 'react'
import { AskButton, AskRoot } from '@/components/ask/ask'

export type NavItem = { href: string; label: string }

export const siteNav: NavItem[] = [
  { href: '/#work', label: 'Work' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'Case study' },
  { href: '/#experience', label: 'Experience' },
]

export function StudioNav({
  items = siteNav,
  cta = { href: '/#contact', label: 'Contact' },
  active,
}: {
  items?: NavItem[]
  cta?: NavItem
  active?: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="nav">
      <a className="nav-name" href="/" aria-label="Sudip Khatri, home">
        <i aria-hidden="true" />
        Sudip Khatri
      </a>
      <nav aria-label="Main" className={open ? 'nav-links is-open' : 'nav-links'} id="nav-links">
        {items.map((item) => (
          <a key={item.href} href={item.href} aria-current={active === item.href ? 'page' : undefined} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <AskButton />
        <a className="nav-cta" href={cta.href} onClick={() => setOpen(false)}>
          {cta.label}
        </a>
      </nav>
      <AskButton compact />
      <button className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((v) => !v)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <AskRoot />
    </header>
  )
}
