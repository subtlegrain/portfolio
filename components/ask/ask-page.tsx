'use client'

import { useEffect, useState } from 'react'
import { Chat } from './ask'

/** The /ask page: a full-size chat that reads ?q= so a conversation can start from a link. */
export function AskPageClient() {
  const [request, setRequest] = useState<{ q: string; n: number } | undefined>()

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) setRequest({ q: q.slice(0, 300), n: 1 })
  }, [])

  return (
    <div className="ask-page-chat">
      <Chat request={request} embedded />
    </div>
  )
}
