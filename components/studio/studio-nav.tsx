'use client'

import { useEffect, useState } from 'react'
import { AskButton, AskRoot } from '@/components/ask/ask'
import { Sparkle } from './sparkle'

export type NavItem = { href: string; label: string; aside?: boolean }

export const siteNav: NavItem[] = [
  { href: '/work/mount-sky', label: 'Work' },
  { href: '/hotels', label: 'Hotels' },
  { href: '/cafes', label: 'Cafés and bakeries' },
  { href: '/treks', label: 'Trek agencies' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/ai', label: 'AI engineering', aside: true },
]

export function StudioNav({
  items = siteNav,
  cta = { href: '#contact', label: 'Get a free demo' },
  active,
}: {
  items?: NavItem[]
  cta?: NavItem
  active?: string
  split?: number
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
        <Sparkle size={26} color="#ffb35c" />
        Sudip Khatri
      </a>
      <nav aria-label="Main" className={open ? 'nav-links is-open' : 'nav-links'} id="nav-links">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={item.aside ? 'nav-aside' : undefined}
            title={item.aside ? 'My AI engineering profile, for hiring teams' : undefined}
            aria-current={active === item.href ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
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
