'use client'

import { track } from '@vercel/analytics'
import { useEffect } from 'react'

/** Counts clicks on WhatsApp, phone and email links in Vercel Analytics, so you can see which pages bring enquiries. */
export function TrackClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a) return
      const href = a.getAttribute('href') || ''
      const channel = href.includes('wa.me') ? 'whatsapp' : href.startsWith('tel:') ? 'phone' : href.startsWith('mailto:') ? 'email' : ''
      if (channel) track('contact_click', { channel, page: window.location.pathname })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
