'use client'

import { useEffect, useRef, useState } from 'react'
import { AskRoot } from '@/components/ask/ask'

export type NavItem = { href: string; label: string }

export const siteNav: NavItem[] = [
  { href: '/#work', label: 'Work' },
  { href: '/#evals', label: 'Evals' },
  { href: '/blog', label: 'Blog' },
  { href: '/#experience', label: 'Experience' },
]

function setTheme(next: 'light' | 'dark') {
  const apply = () => {
    document.documentElement.dataset.theme = next
    document.documentElement.style.colorScheme = next
    try { localStorage.setItem('sk-theme', next) } catch {}
  }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(apply)
  else apply()
}

export function StudioNav({ active }: { active?: string }) {
  const bar = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark')
    const el = bar.current
    if (!el) return
    const update = () => {
      el.dataset.scrolled = String(window.scrollY > 8)
      // Invert over dark sections.
      const y = 36
      const under = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].some((d) => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom >= y })
      el.dataset.over = under('[data-dark]') ? 'dark' : under('[data-paper]') ? 'light' : 'page'
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="topbar" ref={bar} data-over="dark">
      <header className="nav wrap">
        <a className="nav-name" href="/" aria-label="Sudip Khatri, home">
          <span className="nav-label">Sudip Khatri</span>
        </a>
        <nav aria-label="Main" className={open ? 'nav-links is-open' : 'nav-links'} id="nav-links">
          {siteNav.map((item) => (
            <a key={item.href} href={item.href} aria-current={active === item.href ? 'page' : undefined} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <a className="nav-cta" href="/#contact" onClick={() => setOpen(false)}>Contact</a>
        </nav>
        <button
          type="button"
          className="theme-btn"
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => { const next = dark ? 'light' : 'dark'; setDark(!dark); setTheme(next) }}
        >
          {dark ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 14.5A8.5 8.5 0 0 1 9.5 3a8.5 8.5 0 1 0 11.5 11.5Z" /></svg>
          )}
        </button>
        <button className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((v) => !v)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <AskRoot />
      </header>
    </div>
  )
}
