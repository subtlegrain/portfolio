import { industries } from '@/lib/industries'
import { FOUNDING_SPOTS, packages, PHOTO } from '@/lib/studio'
import { PageShell } from './page-shell'
import { CafePreview, HotelPreview, TrekPreview } from './services-grid'
import { ArrowCircle, Sparkle } from './sparkle'

const promises = ['Free demo before you pay', 'Fixed price in writing', 'The domain is in your name']

const credentials = ['BSc CSIT, Tribhuvan University', 'AI engineering intern, Fusemachines Nepal', 'IT intern, Sanima Bank']

const businesses = [
  { d: industries.hotels, name: 'Hotels and guesthouses', line: 'More direct bookings, less commission to Booking.com.', preview: <HotelPreview /> },
  { d: industries.cafes, name: 'Cafés and bakeries', line: 'A menu tourists can find, and cake orders in one message.', preview: <CafePreview /> },
  { d: industries.treks, name: 'Trek and tour agencies', line: 'Itineraries and trust that win the booking.', preview: <TrekPreview /> },
]

const steps = [
  { when: 'Days 1 to 3', title: 'Free demo', text: 'Send your business name. See a demo with your name, menu or rooms.', tone: '#bff0cf' },
  { when: 'Days 3 to 5', title: 'Make it yours', text: 'Tell me what to change. Get a fixed price and timeline in writing.', tone: '#c9bce6' },
  { when: 'Days 5 to 10', title: 'Launch', text: 'Domain, Google Maps, WhatsApp and printed QR codes, all set up.', tone: '#ffb35c' },
  { when: 'Every month', title: 'Keep it fresh', text: 'Edit prices in Google Sheets yourself, or let me do it.', tone: '#9fd7f2' },
]

const planLines: Record<string, string> = {
  Starter: 'One page: menu or rooms, WhatsApp, Google Maps, table QR.',
  Business: 'Up to 6 pages, booking and order forms, prices in Google Sheets, 2 languages.',
  Signature: 'Custom design and motion, 4 languages, itineraries and galleries.',
}

export function StudioHome() {
  return (
    <PageShell active="/">
      <section className="hero">
        <Sparkle size={26} className="tw deco" style={{ left: '8%', top: 70 }} />
        <Sparkle size={34} className="tw deco" style={{ right: '14%', top: 150, animationDelay: '-1s' }} />
        <h1>
          Websites{' '}
          <span className="hero-pill">
            <span className="hero-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PHOTO} alt="" width={122} height={222} />
            </span>
            <Sparkle size={40} color="#fff" className="spin" />
          </span>{' '}
          that bring guests to Pokhara businesses
        </h1>
        <p className="hero-lede hero-lede--center">For hotels, cafés, bakeries and trek agencies. Every enquiry lands in your WhatsApp.</p>
        <div className="about-actions center">
          <a className="btn btn-pop btn-yellow" href="#contact">Get a free demo</a>
          <a className="btn btn-pop" href="/work/mount-sky">See my work</a>
        </div>
        <ul className="promises promises--center">
          {promises.map((p) => (<li key={p}><Sparkle size={14} />{p}</li>))}
        </ul>
      </section>

      <section id="about" className="about about--compact" aria-labelledby="about-title" data-reveal>
        <div>
          <h2 id="about-title">Hi, I’m Sudip. I build it, you run your business.</h2>
          <p className="about-text">A computer science graduate in Lakeside. You deal with me directly, in person, in Nepali or English.</p>
          <ul className="chips">
            {credentials.map((c) => (<li key={c}>{c}</li>))}
          </ul>
        </div>
        <div className="photo-stage photo-stage--sm">
          <div className="photo-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTO} alt="Sudip Khatri" width={641} height={1170} />
          </div>
          <svg className="spin photo-badge" aria-hidden="true" width="92" height="92" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="53" fill="#e8463a" stroke="#2d2a35" strokeWidth="2.5" />
            <defs><path id="badge-ring" d="M55 55m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs>
            <text fontSize="10.5" fontWeight="700" letterSpacing="2.4" fill="#fff"><textPath href="#badge-ring">FREE DEMO • POKHARA • FREE DEMO •</textPath></text>
            <circle cx="55" cy="55" r="12" fill="#ffd23f" stroke="#2d2a35" strokeWidth="2" />
          </svg>
        </div>
      </section>

      <section className="home-sec" aria-labelledby="work-title">
        <div className="block-head">
          <h2 id="work-title">Recent work</h2>
          <a className="text-link" href="/work/mount-sky">Read the case study</a>
        </div>
        <a className="work-card" href="/work/mount-sky" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/mount-sky-emblem.png" alt="" width={84} height={84} />
          <span>
            <span className="work-card-k">Travel agency, Lakeside · Design complete, launching soon</span>
            <span className="work-card-t">Mount Sky Travel and Adventure</span>
            <span className="work-card-s">4 pages: home, sightseeing, paragliding and a Muktinath tour, with 24/7 WhatsApp booking.</span>
          </span>
          <span className="work-card-go"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M7 17L17 7M9 7h8v8" /></svg></span>
        </a>
      </section>

      <section className="home-sec" aria-labelledby="biz-title">
        <div className="block-head">
          <h2 id="biz-title">Pick your business</h2>
          <p>Each page shows the problems it solves, a demo you can tap, and the right package.</p>
        </div>
        <ul className="biz-cards">
          {businesses.map((b, i) => (
            <li key={b.d.key} data-reveal style={{ ['--i' as string]: i }}>
              <a href={b.d.path} className="svc" style={{ ['--tone' as string]: b.d.tone }}>
                <div className="svc-stage">{b.preview}</div>
                <div className="svc-body">
                  <h3>{b.name}</h3>
                  <p className="svc-problem">{b.line}</p>
                  <div className="svc-foot"><span className="svc-from">See the page</span><ArrowCircle /></div>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <p className="home-note">Every site includes Google Maps setup, WhatsApp buttons, and pages that load fast on mobile data.</p>
      </section>

      <section id="how" className="block" aria-labelledby="how-title">
        <div className="block-head">
          <h2 id="how-title">How it works</h2>
          <p>Live in about 10 days. You always know what happens next.</p>
        </div>
        <ol className="steps-c">
          {steps.map((s, i) => (
            <li key={s.title} data-reveal style={{ ['--i' as string]: i, ['--tone' as string]: s.tone }}>
              <span className="steps-c-when">{s.when}</span>
              <h3><span>{i + 1}</span>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="pay pay--light" data-reveal>
          <div className="pay-bar">
            <span style={{ flex: 0.7, background: '#bff0cf' }}>Demo Rs 0</span>
            <span style={{ flex: 2, background: '#c9bce6' }}>50% to start</span>
            <span style={{ flex: 2, background: '#ffb35c' }}>50% at launch</span>
            <span style={{ flex: 1.2, background: '#9fd7f2' }}>Care plan, optional</span>
          </div>
          <p className="pay-note">Pay by bank transfer, eSewa or Khalti, with a receipt each time. The domain and website are in your name.</p>
        </div>
      </section>

      <section id="prices" className="home-sec" aria-labelledby="prices-title">
        <div className="block-head">
          <h2 id="prices-title">Pricing</h2>
          <a className="text-link" href="/pricing">Compare all packages</a>
        </div>
        <div className="plans plans--c">
          {packages.map((p) => (
            <article key={p.name} className={p.featured ? 'plan plan--featured' : 'plan'}>
              <h3>{p.name}{p.featured ? <span className="plan-flag">Most chosen</span> : null}</h3>
              <p className="plan-price"><small>from</small> {p.price}</p>
              <p className="plan-for">{planLines[p.name]}</p>
              <p className="plan-time">{p.time}</p>
            </article>
          ))}
        </div>
        <p className="home-note">Starting prices, paid once. You get a fixed price in writing after your free demo. Optional care plan from Rs 1,500 a month.{FOUNDING_SPOTS > 0 ? ` My first ${FOUNDING_SPOTS} Pokhara clients get 30% off.` : ''}</p>
      </section>
    </PageShell>
  )
}
