'use client'

/**
 * Small page effects, mounted once per page: spotlight and tilt on [data-tilt],
 * magnetic pull on [data-magnetic], count-up on [data-count], click-to-zoom on
 * article and gallery images, copy buttons on code blocks, and the active
 * heading in a post's table of contents. All of it is off with reduced motion,
 * and the page reads the same without it.
 */
import { useEffect } from 'react'

export function Fx() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = matchMedia('(pointer: fine)').matches
    const off: (() => void)[] = []
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(ev, fn as EventListener, { passive: true })
      off.push(() => el.removeEventListener(ev, fn as EventListener))
    }

    // Spotlight follows the pointer; tilt only with a mouse and motion allowed.
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
      on(card, 'pointermove', (e) => {
        const r = card.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
        card.style.setProperty('--mx', `${x * 100}%`)
        card.style.setProperty('--my', `${y * 100}%`)
      })
    })

    if (!reduced && fine) {
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        on(el, 'pointermove', (e) => {
          const r = el.getBoundingClientRect()
          el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`
        })
        on(el, 'pointerleave', () => { el.style.transform = '' })
      })
    }

    // Build-on-scroll, in every browser: .rv elements get .in when they enter;
    // [data-scrub] elements get --p from 0 (entering) to 1 (leaving).
    const rio = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target) }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 })
    document.querySelectorAll('.rv, .rv-scale, .build, .reveal').forEach((el) => rio.observe(el))
    off.push(() => rio.disconnect())
    const scrubs = [...document.querySelectorAll<HTMLElement>('[data-scrub]')]
    if (scrubs.length && !reduced) {
      let sraf = 0
      const scrub = () => {
        sraf = 0
        const vh = window.innerHeight
        for (const el of scrubs) {
          const r = el.getBoundingClientRect()
          const sticky = el.dataset.scrub === 'sticky'
          const p = sticky ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height)
          el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
        }
      }
      const onScroll = () => { if (!sraf) sraf = requestAnimationFrame(scrub) }
      scrub()
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll)
      off.push(() => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) })
    }

    // Count up once a number scrolls into view.
    const counters = document.querySelectorAll<HTMLElement>('[data-count]')
    const cio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        cio.unobserve(el)
        const end = Number(el.dataset.count), dec = Number(el.dataset.dec ?? 0), suffix = el.dataset.suffix ?? ''
        if (reduced || !Number.isFinite(end)) { el.textContent = `${end.toFixed(dec)}${suffix}`; continue }
        const t0 = performance.now(), dur = 1300
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 4))
          el.textContent = `${v.toFixed(dec)}${suffix}`
          if (k < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.6 })
    counters.forEach((c) => cio.observe(c))
    off.push(() => cio.disconnect())

    // Click an image to see it large.
    const box = document.createElement('dialog')
    box.className = 'lightbox'
    const big = document.createElement('img')
    box.append(big)
    document.querySelector('.sk')?.append(box)
    box.addEventListener('click', () => box.close())
    off.push(() => box.remove())
    document.querySelectorAll<HTMLImageElement>('.prose img, img[data-zoom]').forEach((img) => {
      img.tabIndex = 0
      const open = () => { big.src = img.currentSrc || img.src; big.alt = img.alt; box.showModal() }
      on(img, 'click', open)
      on(img, 'keydown', (e) => { if (e.key === 'Enter') open() })
    })

    // Copy buttons on code blocks.
    document.querySelectorAll<HTMLPreElement>('.prose pre').forEach((pre) => {
      if (pre.querySelector('.copy')) return
      const b = document.createElement('button')
      b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy'
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(pre.querySelector('code')?.textContent ?? ''); b.textContent = 'Copied' } catch { b.textContent = 'Press ⌘C' }
        setTimeout(() => (b.textContent = 'Copy'), 1600)
      })
      pre.append(b)
      off.push(() => b.remove())
    })

    // Which section of a post is on screen.
    const links = new Map([...document.querySelectorAll<HTMLAnchorElement>('.toc a')].map((a) => [a.hash.slice(1), a]))
    if (links.size) {
      const hio = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) {
          links.forEach((a) => a.removeAttribute('aria-current'))
          links.get(e.target.id)?.setAttribute('aria-current', 'true')
        }
      }, { rootMargin: '-20% 0px -70% 0px' })
      links.forEach((_, id) => { const h = document.getElementById(id); if (h) hio.observe(h) })
      off.push(() => hio.disconnect())
    }

    return () => off.forEach((f) => f())
  }, [])
  return null
}
