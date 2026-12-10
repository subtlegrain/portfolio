'use client'

import { useEffect, useState } from 'react'
import { AskButton, AskRoot } from '@/components/ask/ask'
import { Sparkle } from './sparkle'

export type NavItem = { href: string; label: string }

export const siteNav: NavItem[] = [
  { href: '/#experience', label: 'Experience' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#capabilities', label: 'Skills' },
  { href: '/#education', label: 'Education' },
  { href: '/about', label: 'Case study' },
]

export function StudioNav({
  items = siteNav,
  cta = { href: '/#contact', label: 'Contact me' },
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
