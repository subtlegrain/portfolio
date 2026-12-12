'use client'

/**
 * The agent's launcher: one button, bottom right, that opens the chat panel
 * (AskRoot in the header). Hidden while the panel is open.
 */
import { useEffect, useState } from 'react'
import { loadAsk, openAsk } from '@/components/ask/ask'
import { Logo } from './logo'

export function AgentLauncher() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const check = () => setOpen(!!document.querySelector('.ask-dialog[open]'))
    const mo = new MutationObserver(check)
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    return () => mo.disconnect()
  }, [])
  return (
    <button
      type="button"
      className="agent-launch"
      data-hidden={open}
      onClick={() => openAsk()}
      onPointerEnter={() => void loadAsk()}
      onFocus={() => void loadAsk()}
      aria-label="Open Sudip’s agent"
    >
      <span className="agent-face" aria-hidden="true"><Logo size={40} /></span>
      <span className="agent-text"><b>Ask my agent</b><small>about my work</small></span>
    </button>
  )
}

/** A button anywhere on a page that opens the agent. */
export function OpenAgent({ className, children, question }: { className?: string; children: React.ReactNode; question?: string }) {
  return (
    <button type="button" className={className} onClick={() => openAsk(question)} onPointerEnter={() => void loadAsk()}>
      {children}
    </button>
  )
}
