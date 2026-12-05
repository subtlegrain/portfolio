import type { Metadata } from 'next'
import { PageShell } from '@/components/studio/page-shell'
import { Sparkle } from '@/components/studio/sparkle'
import { getSiteUrl } from '@/lib/site'
import { carePlan, FOUNDING_SPOTS, packages, whatsappLink } from '@/lib/studio'

const title = 'Pricing'
const description = 'Website packages for Pokhara businesses from Rs 12,000, paid once. Fixed price in writing, free demo first, 50% to start and 50% at launch.'

export const metadata: Metadata = {
  title,
  description,
  ...(getSiteUrl() ? { alternates: { canonical: '/pricing' } } : {}),
  openGraph: { title: `${title} | Sudip Khatri`, description, url: '/pricing', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: `${title} | Sudip Khatri`, description, images: ['/og.png'] },
}

const bestFor: Record<string, string> = {
  Starter: 'Cafés, bakeries and small guesthouses that need a menu or rooms online.',
  Business: 'Hotels, busy cafés and agencies that take enquiries every day.',
  Signature: 'Places that sell on atmosphere, or agencies with many trips.',
}

type Cell = string | boolean
const compare: [string, Cell, Cell, Cell][] = [
  ['Pages', '1', 'Up to 6', 'As many as you need'],
  ['WhatsApp, call and map buttons', true, true, true],
  ['Google Business Profile set up', true, true, true],
  ['Table QR code', true, true, true],
  ['Prices you edit in Google Sheets', false, true, true],
  ['Booking, cake order or trip enquiry forms', false, true, true],
  ['Languages', 'English', 'English plus 1', 'Up to 4'],
  ['Galleries, seasonal menus or itineraries', false, false, true],
  ['Custom design and animation', false, false, true],
  ['News page for Google search', false, false, true],
  ['Live in', 'About 5 days', 'About 10 days', 'About 3 weeks'],
]

const payment = [
  { amount: 'Rs 0', title: 'Free demo', text: 'See a demo with your name and menu or rooms. If you don’t like it, you owe nothing.', tone: '#bff0cf' },
  { amount: '50%', title: 'To start', text: 'After you approve the demo and the fixed price in writing.', tone: '#c9bce6' },
  { amount: '50%', title: 'At launch', text: 'When the site is live on your domain and you are happy with it.', tone: '#ffb35c' },
]

const faqs: [string, string][] = [
  ['Is the price really fixed?', 'Yes. After the free demo you get a written price and timeline. It only changes if you ask for something new, and I tell you the cost before doing it.'],
  ['What else will I pay for?', 'Only your domain name. A .com.np domain is free for registered Nepali businesses; a .com costs a yearly fee. Hosting on the setup I use is free.'],
  ['How do I pay?', 'By bank transfer, eSewa or Khalti. You get a receipt for every payment.'],
  ['What about changes after launch?', 'Small fixes in the first month are free. After that, the care plan covers regular updates, or I quote each change before doing it.'],
  ['Who owns the website?', 'You do. The domain, the website and the content are in your name, whether or not you keep the care plan.'],
]

function Mark({ v }: { v: Cell }) {
  if (v === true) return <span className="pr-yes" aria-label="Included">✓</span>
  if (v === false) return <span className="pr-no" aria-label="Not included">–</span>
  return <>{v}</>
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  name: 'Website packages',
  itemListElement: packages.map((p) => ({
    '@type': 'Offer',
    name: `${p.name} website package`,
    priceCurrency: 'NPR',
    price: p.price.replace(/[^0-9]/g, ''),
    description: p.forWho,
  })),
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageShell active="/pricing" crumbs={[{ href: '/', label: 'Home' }, { label: 'Pricing' }]}>
        <section className="pr-hero">
          <h1>Simple pricing, <span className="hl">paid once</span></h1>
          <p>You see a free demo first. Then you get a fixed price in writing, before any work starts.</p>
          {FOUNDING_SPOTS > 0 ? (
            <p className="pr-offer"><Sparkle size={16} /> Founding offer: my first {FOUNDING_SPOTS} Pokhara clients get 30% off in exchange for an honest review.</p>
          ) : null}
        </section>

        <section aria-labelledby="plans-title">
          <h2 id="plans-title" className="sr-only">Packages</h2>
          <div className="plans">
            {packages.map((p, i) => (
              <article key={p.name} className={p.featured ? 'plan plan--featured' : 'plan'} data-reveal style={{ ['--i' as string]: i }}>
                <h3>{p.name}{p.featured ? <span className="plan-flag">Most chosen</span> : null}</h3>
                <p className="plan-price"><small>from</small> {p.price}</p>
                <p className="plan-for">{bestFor[p.name]}</p>
                <ul>{p.items.map((it) => (<li key={it}><Sparkle size={12} />{it}</li>))}</ul>
                <p className="plan-time">{p.time}</p>
                <a className={p.featured ? 'btn btn-pop btn-yellow' : 'btn btn-pop'} href={whatsappLink(`Namaste Sudip, I'm interested in the ${p.name} package.`)} target="_blank" rel="noreferrer">Ask about {p.name}</a>
              </article>
            ))}
          </div>
        </section>

        <section className="block" aria-labelledby="compare-title">
          <div className="block-head">
            <h2 id="compare-title">Compare packages</h2>
            <p>Every package includes the free demo and a written price.</p>
          </div>
          <div className="pr-table-wrap">
            <table className="pr-table">
              <thead>
                <tr><th scope="col">What you get</th>{packages.map((p) => (<th key={p.name} scope="col" className={p.featured ? 'is-featured' : undefined}>{p.name}<span>{p.price}</span></th>))}</tr>
              </thead>
              <tbody>
                {compare.map(([label, a, b, c]) => (
                  <tr key={label}><th scope="row">{label}</th><td><Mark v={a} /></td><td className="is-featured"><Mark v={b} /></td><td><Mark v={c} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pr-two">
          <div className="pr-care" data-reveal>
            <p className="cs-label">Optional</p>
            <h2>Care plan</h2>
            <p className="pr-care-price">from {carePlan.price}</p>
            <ul>{carePlan.items.map((it) => (<li key={it}><Sparkle size={12} />{it}</li>))}</ul>
            <p className="pr-small">Stop any month. Your site stays online and stays yours.</p>
          </div>
          <div className="pr-pay" data-reveal style={{ ['--i' as string]: 1 }}>
            <p className="cs-label">How payment works</p>
            <h2>Nothing until you’ve seen it</h2>
            <ol>
              {payment.map((pm) => (
                <li key={pm.title} style={{ ['--tone' as string]: pm.tone }}>
                  <b>{pm.amount}</b>
                  <span><strong>{pm.title}</strong>{pm.text}</span>
                </li>
              ))}
            </ol>
            <p className="pr-small">Bank transfer, eSewa or Khalti, with a receipt each time.</p>
          </div>
        </section>

        <section className="block faq-block" aria-labelledby="pfaq-title">
          <div className="block-head"><h2 id="pfaq-title">Questions about pricing</h2></div>
          <div className="faq">
            {faqs.map(([q, a], i) => (
              <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </PageShell>
    </>
  )
}
