'use client'

/**
 * Selected work: projects laid side by side, moved sideways by vertical
 * scroll. Each panel unfolds as it reaches the middle and folds away as it
 * leaves, hinged on alternate sides. On narrow screens the panels stack and
 * unfold one after another instead. Content comes from content/projects/*.md.
 */
import { useEffect, useRef, useState } from 'react'
import type { Project } from '@/lib/projects'

export function FoldGallery({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const sec = root.current, tr = track.current
    if (!sec || !tr) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const panels = [...tr.querySelectorAll<HTMLElement>('.fold')]
    let raf = 0
    const update = () => {
      raf = 0
      const wide = window.innerWidth > 900
      sec.dataset.mode = wide ? 'row' : 'stack'
      if (!wide) { tr.style.transform = ''; panels.forEach((p) => { p.style.transform = ''; p.style.opacity = '' }); return }
      const r = sec.getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth
      const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)))
      // Layout positions (offsetLeft ignores transforms), so the maths never feeds back on itself.
      const first = panels[0], last = panels[panels.length - 1]
      const startC = first.offsetLeft + first.offsetWidth / 2, endC = last.offsetLeft + last.offsetWidth / 2
      const T = vw / 2 - (startC + p * (endC - startC)) // the track shift that puts the right point in the middle
      tr.style.transform = `translate3d(${T}px,0,0)`
      const step = panels.length > 1 ? panels[1].offsetLeft - first.offsetLeft : vw
      let best = 0, bestD = Infinity
      panels.forEach((el, i) => {
        const c = el.offsetLeft + el.offsetWidth / 2 + T
        const d = (c - vw / 2) / step // in panels: 0 centred, +1 next, -1 previous
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i }
        if (reduced) return
        const k = Math.min(1, Math.max(0, Math.abs(d)))
        const e = k * k * (3 - 2 * k)
        // Entering from the right: hinged on its left edge, right side folded back.
        // Leaving to the left: hinged on its right edge, left side folded back.
        el.style.transformOrigin = d > 0 ? '0% 50%' : '100% 50%'
        el.style.transform = `rotateY(${(d > 0 ? 1 : -1) * e * 58}deg)`
        el.style.opacity = String(1 - e * 0.55)
      })
      setCurrent(best)
      sec.style.setProperty('--p', String(p))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <section className="hs" id="work" data-paper ref={root} style={{ '--n': projects.length } as React.CSSProperties} aria-labelledby="work-title">
      <div className="hs-stick">
        <header className="hs-head wrap">
          <h2 id="work-title">Selected work</h2>
          <p className="hs-count" aria-live="polite"><b>{pad(current + 1)}</b> / {pad(projects.length)}</p>
        </header>
        <div className="hs-track" ref={track}>
          {projects.map((p, i) => (
            <article key={p.id} className={i % 2 ? 'fold flip' : 'fold'} aria-labelledby={`p-${p.id}`}>
              <div className="fold-media">
                {p.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt="" loading="lazy" />
                ) : (
                  <ol className="spec">
                    {p.facts.map((f, k) => (<li key={f}><span>{pad(k + 1)}</span>{f}</li>))}
                  </ol>
                )}
              </div>
              <div className="fold-body">
                <p className="fold-meta"><span>{pad(i + 1)}</span><span>{p.where}</span><span>{p.year}</span></p>
                <h3 id={`p-${p.id}`}>{p.name}</h3>
                <p className="fold-sum">{p.summary}</p>
                {p.cover ? (
                  <ul className="fold-facts">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                ) : null}
                <p className="fold-stack">{p.stack.join(' / ')}</p>
                <p className="fold-role">{p.role}</p>
                {p.link ? <a className="fold-link" href={p.link}>Open the case study <span aria-hidden="true">→</span></a> : null}
              </div>
            </article>
          ))}
        </div>
        <div className="hs-bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  )
}
