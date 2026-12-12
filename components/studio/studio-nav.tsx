'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AskRoot, openAsk, loadAsk } from '@/components/ask/ask'
import { LocalTime } from '@/components/site/contact'

const links = [
  { href: '/#work', label: 'Work' },
  { href: '/blog', label: 'Writing' },
  { href: '/#contact', label: 'Contact' },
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

export function StudioNav() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(true)
  const [mac, setMac] = useState(true)

  useEffect(() => {
    setDark(document.documentElement.dataset.theme !== 'light')
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent))
  }, [])
  useEffect(() => { setOpen(false) }, [path])

  return (
    <header className="topbar">
      <div className="nav wrap">
        <Link className="nav-name" href="/">Sudip Khatri</Link>
        <span className="nav-clock" aria-label="Local time in Kathmandu">Kathmandu <LocalTime /></span>
        <nav aria-label="Main" className={open ? 'nav-links is-open' : 'nav-links'} id="nav-links">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={(l.href === '/blog' && path.startsWith('/blog')) ? 'page' : undefined}>{l.label}</Link>
          ))}
        </nav>
        <button type="button" className="nav-ask" onClick={() => openAsk()} onPointerEnter={() => void loadAsk()} aria-keyshortcuts="Control+K Meta+K">
          Ask <kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <button type="button" className="theme-btn" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => { setDark(!dark); setTheme(dark ? 'light' : 'dark') }}>
          <span aria-hidden="true" className={dark ? 'tb tb-dark' : 'tb'} />
        </button>
        <button className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((v) => !v)}>{open ? 'Close' : 'Menu'}</button>
        <AskRoot />
      </div>
    </header>
  )
}
