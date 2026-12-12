'use client'

/**
 * Page-to-page fold. Clicking a link to another page on this site folds six
 * strips in from the right; the next page opens covered and folds them away
 * to the left (the flag is read before paint by a script in app/layout.tsx).
 * Works in every browser; skipped with reduced motion or modified clicks.
 */
import { useEffect } from 'react'

const STRIPS = 6
const OUT_MS = 520

export function FoldTransition() {
  useEffect(() => {
    const html = document.documentElement
    // Arriving: let the covered page paint, then fold the strips away.
    if (html.dataset.vt === 'in') requestAnimationFrame(() => requestAnimationFrame(() => { html.dataset.vt = 'reveal'; setTimeout(() => { delete html.dataset.vt }, 900) }))

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const a = (e.target as HTMLElement).closest('a')
      if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || /\.(pdf|png|jpe?g|gif|svg)$/i.test(url.pathname)) return
      if (url.pathname === location.pathname) return // same page: anchors scroll
      e.preventDefault()
      html.dataset.vt = 'out'
      try { sessionStorage.setItem('vt', '1') } catch {}
      setTimeout(() => { location.href = url.href }, OUT_MS)
    }
    document.addEventListener('click', onClick)
    // Back/forward from the bfcache: never stay covered.
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) delete html.dataset.vt }
    window.addEventListener('pageshow', onShow)
    return () => { document.removeEventListener('click', onClick); window.removeEventListener('pageshow', onShow) }
  }, [])

  return (
    <div className="veil" aria-hidden="true">
      {Array.from({ length: STRIPS }, (_, i) => <i key={i} style={{ '--i': i } as React.CSSProperties} />)}
    </div>
  )
}
