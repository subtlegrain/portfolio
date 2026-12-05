'use client'

import { useState } from 'react'
import { track } from '@vercel/analytics'
import { contactLabel, whatsappLink } from '@/lib/studio'

const types = ['Café or restaurant', 'Hotel or guesthouse', 'Bakery', 'Travel or trek agency', 'Something else']

export function EnquiryForm({ defaultType }: { defaultType?: string }) {
  const [name, setName] = useState('')
  const [business, setBusiness] = useState('')
  const [type, setType] = useState(defaultType && types.includes(defaultType) ? defaultType : types[0])
  const [need, setNeed] = useState('')
  const [error, setError] = useState('')

  function send(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim() || !business.trim()) {
      setError('Add your name and your business name so I know who to make the demo for.')
      return
    }
    setError('')
    const message =
      `Namaste Sudip, I'm ${name.trim()} from ${business.trim()} (${type}).` +
      (need.trim() ? `\nWhat I need: ${need.trim()}` : '') +
      `\nI'd like a free demo.`
    track('enquiry_sent', { type })
    window.open(whatsappLink(message), '_blank', 'noopener')
  }

  return (
    <form className="enquiry" onSubmit={send} noValidate>
      <label>
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <label>
        Business name
        <input value={business} onChange={(e) => setBusiness(e.target.value)} autoComplete="organization" />
      </label>
      <label>
        Type of business
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="enquiry-wide">
        What would help most? <span>Optional</span>
        <textarea
          rows={3}
          value={need}
          onChange={(e) => setNeed(e.target.value)}
          placeholder="For example: guests keep asking for the menu, or we pay too much commission"
        />
      </label>
      {error ? (
        <p className="enquiry-error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary enquiry-wide">
        {contactLabel} for a free demo
      </button>
      <p className="enquiry-hint enquiry-wide">
        This opens {contactLabel === 'WhatsApp me' ? 'WhatsApp' : 'your email app'} with your message ready to send. Nothing is stored on this site.
      </p>
    </form>
  )
}
