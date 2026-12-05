import type { Metadata } from 'next'
import { PageShell } from '@/components/studio/page-shell'
import { MOUNT_SKY_DESIGN_URL, MountSkyBrowser } from '@/components/studio/work-mount-sky'
import { getSiteUrl } from '@/lib/site'

const title = 'Case study: Mount Sky Travel and Adventure'
const description = 'Website design for a Lakeside, Pokhara travel agency: sightseeing, paragliding and Muktinath tour pages with 24/7 WhatsApp booking.'

export const metadata: Metadata = {
  title,
  description,
  ...(getSiteUrl() ? { alternates: { canonical: '/work/mount-sky' } } : {}),
  openGraph: { type: 'article', title: `${title} | Sudip Khatri`, description, url: '/work/mount-sky', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: `${title} | Sudip Khatri`, description, images: ['/og.png'] },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: 'Mount Sky Travel and Adventure website design',
  creator: { '@type': 'Person', name: 'Sudip Khatri' },
  dateCreated: '2026',
  about: { '@type': 'TravelAgency', name: 'Mount Sky Travel and Adventure', address: { '@type': 'PostalAddress', addressLocality: 'Pokhara', addressCountry: 'NP' } },
}

const facts = [
  ['Client', 'Travel agency, Lakeside'],
  ['My role', 'Website design'],
  ['Pages', '4 pages and a shared footer'],
  ['Year', '2026'],
]

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageShell
        active="/work/mount-sky"
        enquiryType="Travel or trek agency"
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Work' }, { label: 'Mount Sky' }]}
        contactTitle={<>Want a site like <span className="hl">this one?</span></>}
      >
        <section className="cs-hero">
          <svg className="cs-peaks" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 160 L180 90 L280 112 L500 20 L600 76 L660 58 L860 120 L1040 84 L1200 110 L1200 160Z" fill="#13264A" />
            <path d="M500 20 L536 46 L516 48 L560 72 L600 76Z" fill="#CDEFF5" />
          </svg>
          <div className="cs-badge">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/work/mount-sky-emblem.png" alt="Mount Sky emblem" width={72} height={72} />
            <span>Design complete, launching soon</span>
          </div>
          <h1>Mount Sky Travel and Adventure</h1>
          <p className="cs-sub">A website for a Lakeside travel agency that sells sightseeing, paragliding, tours across Nepal, bus and jeep tickets and vehicle rental, all from one office.</p>
          <dl className="cs-facts">
            {facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
          </dl>
        </section>

        <section className="cs-two">
          <div className="cs-card" data-reveal>
            <p className="cs-label">The problem</p>
            <h2>Too many services, no single place to see them</h2>
            <p>Travellers had to message the office to ask about every tour, ticket and vehicle. There was nowhere to compare options, see an itinerary, or book outside office hours.</p>
          </div>
          <div className="cs-card cs-card--warm" data-reveal style={{ ['--i' as string]: 1 }}>
            <p className="cs-label">The approach</p>
            <h2>One site that works like the front desk</h2>
            <p>Every service has a clear page, every page ends in a WhatsApp or call button, and booking is open 24/7. The agency’s registration with the Department of Tourism and NTB sits at the top to build trust.</p>
          </div>
        </section>

        <section className="block" aria-labelledby="pages-title">
          <div className="block-head">
            <h2 id="pages-title">The pages I designed</h2>
            <p>Pick a page to see what it does.</p>
          </div>
          <MountSkyBrowser withNotes />
        </section>

        <section className="cs-three">
          <div className="cs-mini" data-reveal>
            <p className="cs-label">Colours</p>
            <div className="cs-swatches" aria-label="Navy, marigold, blue and ice">
              <span style={{ background: '#0B1B3A' }} /><span style={{ background: '#FFC233' }} /><span style={{ background: '#007BFF' }} /><span style={{ background: '#CDEFF5' }} />
            </div>
            <p>Night-sky navy with marigold yellow, taken from the agency’s emblem.</p>
          </div>
          <div className="cs-mini" data-reveal style={{ ['--i' as string]: 1 }}>
            <p className="cs-label">Booking</p>
            <p className="cs-big">24/7</p>
            <p>Every page ends in WhatsApp, a call or an enquiry with the date and number of travellers filled in.</p>
          </div>
          <div className="cs-mini" data-reveal style={{ ['--i' as string]: 2 }}>
            <p className="cs-label">Next</p>
            <p className="cs-big">Launch</p>
            <p>Adventure pages, more tours, and bus and jeep ticket booking are planned for the next round.</p>
          </div>
        </section>

        <div className="about-actions">
          <a className="btn btn-pop" href={MOUNT_SKY_DESIGN_URL} target="_blank" rel="noreferrer">View the full design</a>
          <a className="btn btn-pop btn-yellow" href="/treks">Websites for travel agencies</a>
        </div>
      </PageShell>
    </>
  )
}
