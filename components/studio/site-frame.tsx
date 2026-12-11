import { StudioFooter } from './studio-footer'
import { StudioNav } from './studio-nav'

/** Header, main and footer: the frame every page uses. */
export function SiteFrame({ children, active }: { children: React.ReactNode; active?: string }) {
  return (
    <div className="sk">
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap">
        <StudioNav active={active} />
      </div>
      <main id="main">{children}</main>
      <StudioFooter />
    </div>
  )
}
