import { ViewTransition } from 'react'
import { Fx } from '@/components/site/fx'
import { StudioFooter } from './studio-footer'

/**
 * A page's content and footer. The header and the agent live in app/layout.tsx
 * and never move; between pages this content leaves and arrives through a
 * React view transition (CSS in studio.css: .page-out / .page-in).
 */
export function SiteFrame({ children, progress = false }: { children: React.ReactNode; active?: string; progress?: boolean }) {
  return (
    <>
      {progress ? <div className="progress" aria-hidden="true" /> : null}
      <ViewTransition enter="page-in" exit="page-out" default="none">
        <div className="page">
          <main id="main">{children}</main>
          <StudioFooter />
        </div>
      </ViewTransition>
      <Fx />
    </>
  )
}
