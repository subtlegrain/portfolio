'use client'

/**
 * Selected work as a list. Hovering a row dims the others; a preview of the
 * project follows the pointer with a little lag, labelled "Case study ↗".
 * Clicking a row navigates, and the preview morphs into the case page's hero
 * (a React view transition named after the project).
 */
import Link from 'next/link'
import { ViewTransition, useEffect, useRef, useState } from 'react'
import type { Project } from '@/lib/projects'

export function WorkList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const fine = useRef(false)

  useEffect(() => {
    fine.current = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine.current) return
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop) }
    const loop = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16
      if (box.current) box.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])

  const current = projects.find((p) => p.id === active)
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="work" onPointerLeave={() => setActive(null)}>
      <ol className="work-list">
        {projects.map((p, i) => {
          const inner = (
            <>
              <span className="w-i">{pad(i + 1)}</span>
              <span className="w-main">
                <span className="w-name">{p.name}</span>
                <span className="w-sum">{p.summary}</span>
              </span>
              <span className="w-meta"><span>{p.where}</span><span>{p.year}</span></span>
            </>
          )
          return (
            <li key={p.id} onPointerEnter={() => setActive(p.id)} onFocus={() => setActive(p.id)}>
              {p.link ? <Link className="w-row" href={p.link}>{inner}</Link> : <div className="w-row">{inner}</div>}
            </li>
          )
        })}
      </ol>
      <div className="w-preview-pos" ref={box} aria-hidden="true">
        <div className="w-preview" data-on={!!current}>
          {current ? (
            <ViewTransition name={`proj-${current.id}`} share="morph" default="none">
              <div className="w-card">
                {current.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={current.cover} alt="" />
                ) : (
                  <ul className="w-facts">{current.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                )}
              </div>
            </ViewTransition>
          ) : null}
          <span className="w-pill">{current?.link ? 'Case study ↗' : 'In the CV'}</span>
        </div>
      </div>
    </div>
  )
}

/** Short or long version of the bio; the underline slides between the tabs. */
export function BioToggle({ short, long }: { short: React.ReactNode; long: React.ReactNode }) {
  const [mode, setMode] = useState<'short' | 'long'>('short')
  return (
    <div className="bio" data-mode={mode}>
      <div className="bio-tabs" role="tablist" aria-label="Bio length">
        <button role="tab" aria-selected={mode === 'short'} onClick={() => setMode('short')}>Short</button>
        <button role="tab" aria-selected={mode === 'long'} onClick={() => setMode('long')}>Long</button>
        <i aria-hidden="true" />
      </div>
      <div className="bio-body" key={mode}>{mode === 'short' ? short : long}</div>
    </div>
  )
}
