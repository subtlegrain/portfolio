'use client'

/** The email that copies itself, and the time where I am. */
import { useEffect, useState } from 'react'

export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="mail-btn"
      data-magnetic
      onClick={async () => {
        try { await navigator.clipboard.writeText(email); setDone(true); setTimeout(() => setDone(false), 1800) } catch { window.location.href = `mailto:${email}` }
      }}
    >
      <span>{email}</span>
      <span>{done ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

export function LocalTime() {
  const [now, setNow] = useState<string | null>(null)
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kathmandu' })
    const tick = () => setNow(f.format(new Date()))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  return <b suppressHydrationWarning>{now ?? '--:--'}</b>
}
