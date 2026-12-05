import { contactLabel, whatsappLink } from '@/lib/studio'
import { ContactSection } from './contact-section'
import { Reveal } from './reveal'
import { StudioFooter } from './studio-footer'
import { StudioNav } from './studio-nav'
import { TrackClicks } from './track-clicks'

/** The frame every client-facing page shares: header, contact section, footer, floating WhatsApp button. */
export function PageShell({
  active,
  enquiryType,
  contactTitle,
  crumbs,
  children,
}: {
  active?: string
  enquiryType?: string
  contactTitle?: React.ReactNode
  crumbs?: { href?: string; label: string }[]
  children: React.ReactNode
}) {
  return (
    <div className="sk">
      <a className="skip" href="#main">Skip to content</a>
      <div className="sheet">
        <StudioNav active={active} />
        <main id="main">
          {crumbs ? (
            <nav aria-label="Breadcrumb" className="crumbs">
              <ol>
                {crumbs.map((c, i) => (
                  <li key={c.label}>{c.href ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}{i < crumbs.length - 1 ? <span aria-hidden="true"> › </span> : null}</li>
                ))}
              </ol>
            </nav>
          ) : null}
          {children}
          <ContactSection defaultType={enquiryType} title={contactTitle} />
        </main>
        <StudioFooter />
      </div>
      <a className="float-cta" href={whatsappLink("Namaste Sudip, I'd like a free website demo for my business.")} target="_blank" rel="noreferrer">{contactLabel}</a>
      <Reveal />
      <TrackClicks />
    </div>
  )
}
