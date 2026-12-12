import { Fx } from '@/components/site/fx'
import { AgentLauncher } from '@/components/site/agent'
import { FoldTransition } from '@/components/site/transition'
import { StudioFooter } from './studio-footer'
import { StudioNav } from './studio-nav'

/** Header, main and footer: the frame every page uses. */
export function SiteFrame({ children, active, progress = false }: { children: React.ReactNode; active?: string; progress?: boolean }) {
  return (
    <div className="sk">
      <a className="skip" href="#main">Skip to content</a>
      {progress ? <div className="progress" aria-hidden="true" /> : null}
      <StudioNav active={active} />
      <main id="main">{children}</main>
      <StudioFooter />
      <Fx />
      <AgentLauncher />
      <FoldTransition />
    </div>
  )
}
