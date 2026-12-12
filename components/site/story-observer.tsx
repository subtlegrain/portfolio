'use client'

/** Sets data-step on the story section to the step at the middle of the screen. */
import { useEffect } from 'react'

export function StoryObserver() {
  useEffect(() => {
    const root = document.getElementById('how')
    if (!root) return
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) root.dataset.step = (e.target as HTMLElement).dataset.n ?? '1'
    }, { rootMargin: '-45% 0px -45% 0px' })
    root.querySelectorAll('.story-step').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  return null
}
