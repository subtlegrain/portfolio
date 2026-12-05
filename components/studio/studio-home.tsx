import { carePlan, contactLabel, EMAIL, FOUNDING_SPOTS, packages, PHONE, PHOTO, whatsappLink } from '@/lib/studio'
import { EnquiryForm } from './enquiry-form'
import { PhoneDemo } from './phone-demo'
import { ServiceCarousel } from './service-carousel'
import { ArrowCircle, Sparkle } from './sparkle'
import { StudioFooter } from './studio-footer'
import { StudioNav } from './studio-nav'

const demoMessage = "Namaste Sudip, I'd like a free website demo for my business."

const promises = ['Free demo before you pay', 'Fixed price in writing', 'The domain is in your name']

const quotes = [
  { text: '“Guests keep asking for our menu on Messenger.”', bg: '#c9bce6' },
  { text: '“Booking.com takes a cut of every room.”', bg: '#ffd6ec' },
  { text: '“Cake orders get lost in long chats.”', bg: '#ffab95' },
  { text: '“Tourists can’t find us on Google Maps.”', bg: '#bff0cf' },
]

const credentials = [
  ['BSc CSIT, 2026', 'Tribhuvan University'],
  ['AI engineering intern', 'Fusemachines Nepal'],
  ['IT intern', 'Sanima Bank'],
  ['Based in Pokhara', 'Meet in person, Nepali or English'],
]

const steps = [
  ['Free demo', 'Send me your business name. In 2 to 3 days you see a demo with your name, menu or rooms.'],
  ['Make it yours', 'We go through it on your phone. You tell me what to change, and I send a fixed price in writing.'],
  ['Launch', 'I connect your domain, Google Maps and WhatsApp, and give you printed QR codes for tables or reception.'],
  ['Keep it fresh', 'Change prices yourself in a Google Sheet, or send me updates on the care plan.'],
]

const payment = [
  ['Nothing for the demo', 'If you don’t like it, you owe nothing.'],
  ['50% to start, 50% at launch', 'Pay by bank transfer, eSewa or Khalti. You get a receipt for each payment.'],
  ['Everything is yours', 'Domain, website and content are in your name, not mine.'],
  ['Care plan is optional', 'Stop any month. The site stays online and stays yours.'],
]

const faqs = [
  ['I already have Facebook and Instagram. Why a website?', 'Keep them. Social pages bring people in; the website is where they check prices, see the menu and book without waiting for a reply. It also shows up on Google, which Instagram mostly doesn’t.'],
  ['Will a website cause problems with my Booking.com listing?', 'No. The site takes booking requests, not instant bookings, so you confirm each one and nothing gets double booked. Many platform contracts don’t allow lower prices elsewhere, so we reward direct guests with perks like pickup or breakfast instead.'],
  ['Can I change the menu or room prices myself?', 'Yes. They live in a Google Sheet. Change a price there and the site updates within minutes.'],
  ['I don’t have good photos. Is that a problem?', 'No. For the demo I use photos from your Google Maps and Instagram. Before launch we can take new ones on a phone in good light, which is usually enough.'],
  ['Do customers pay online?', 'Only if you want. Most places start with requests on WhatsApp. Bakeries often add an eSewa, Khalti or Fonepay QR for the advance.'],
  ['What if I need changes after launch?', 'Small fixes in the first month are free. After that, the care plan covers regular updates, or I quote each change.'],
]

export function StudioHome() {
  const demoHref = whatsappLink(demoMessage)
  return (
    <div className="sk">
      <a className="skip" href="#main">Skip to content</a>
      <div className="sheet">
        <StudioNav
          items={[
            { href: '#services', label: 'Services' },
            { href: '#demos', label: 'Demos' },
            { href: '#prices', label: 'Prices' },
            { href: '#about', label: 'About' },
            { href: '/ai', label: 'AI engineering' },
          ]}
          cta={{ href: '#contact', label: 'Contact me' }}
        />

        <main id="main">
          <section className="hero">
            {FOUNDING_SPOTS > 0 ? (
              <div className="hero-tags">
                <span>Pokhara, Nepal</span>
                <span>Taking {FOUNDING_SPOTS} founding clients</span>
              </div>
            ) : null}
            <Sparkle size={26} className="tw deco" style={{ left: '8%', top: 70 }} />
            <Sparkle size={34} className="tw deco" style={{ right: '16%', top: 150, animationDelay: '-1s' }} />
            <Sparkle size={20} className="tw deco" style={{ right: '22%', top: 330, animationDelay: '-2s' }} />
            <svg className="deco doodle" aria-hidden="true" width="150" height="70" viewBox="0 0 150 70">
              <path d="M140 14 C 80 -6, 6 18, 14 44 C 20 62, 70 60, 96 50" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              <path d="M112 40l8 8m0-8l-8 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>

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

            <div className="hero-foot">
              <div>
                <p className="hero-lede">For cafés, hotels, bakeries and trek agencies. Connected to your WhatsApp, Google Maps and the booking sites you already use.</p>
                <ul className="promises">
                  {promises.map((p) => (
                    <li key={p}><Sparkle size={14} />{p}</li>
                  ))}
                </ul>
              </div>
              <a className="cta-split" href={demoHref} target="_blank" rel="noreferrer">
                <span>Get a free demo</span>
                <ArrowCircle />
              </a>
            </div>
          </section>

          <section id="services" className="block" aria-labelledby="services-title">
            <div className="block-head">
              <h2 id="services-title">What I build</h2>
              <p>Pick a service to see the problem it fixes.</p>
            </div>
            <ServiceCarousel />
          </section>

          <section id="demos" className="block demos" aria-labelledby="demos-title">
            <div>
              <h2 id="demos-title">Try a demo site <span className="hl">yourself</span></h2>
              <p className="block-lede">These are made-up businesses so you can see how your own site would work. Tap through the menu, the room request and the cake builder.</p>
              <a className="btn btn-outline" href={demoHref} target="_blank" rel="noreferrer">Make one for my business</a>
            </div>
            <PhoneDemo />
          </section>

          <section id="about" className="about" aria-labelledby="about-title">
            <div className="about-grid">
              <div>
                <h2 id="about-title">Hi, I’m Sudip. I build it, you run your business.</h2>
                <p className="about-text">I’m a computer science graduate living in Pokhara. I did an IT internship at Sanima Bank and an AI engineering internship at Fusemachines Nepal. Now I build websites for local businesses, and you deal with me directly, in person, in Nepali or English.</p>
                <div className="about-actions">
                  <a className="btn btn-pop btn-yellow" href="#contact">Get a free demo</a>
                  <a className="btn btn-pop" href="/ai">My AI engineering work</a>
                </div>
              </div>
              <div className="photo-stage">
                <div className="photo-frame sway">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={PHOTO} alt="Sudip Khatri" width={641} height={1170} />
                </div>
                <Sparkle size={80} color="#ff8ccf" className="tw photo-star" />
                <svg className="spin photo-badge" aria-hidden="true" width="110" height="110" viewBox="0 0 110 110">
                  <circle cx="55" cy="55" r="53" fill="#e8463a" stroke="#2d2a35" strokeWidth="2.5" />
                  <defs><path id="badge-ring" d="M55 55m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs>
                  <text fontSize="10.5" fontWeight="700" letterSpacing="2.4" fill="#fff"><textPath href="#badge-ring">FREE DEMO • POKHARA • FREE DEMO •</textPath></text>
                  <circle cx="55" cy="55" r="12" fill="#ffd23f" stroke="#2d2a35" strokeWidth="2" />
                </svg>
              </div>
            </div>
            <ul className="creds">
              {credentials.map(([a, b]) => (
                <li key={a}><span className="cred-dot"><Sparkle size={16} /></span><span><strong>{a}</strong>{b}</span></li>
              ))}
            </ul>
            <ul className="quotes">
              {quotes.map((q) => (
                <li key={q.text} style={{ background: q.bg }}>{q.text}</li>
              ))}
            </ul>
            <p className="quotes-note">Problems owners in Pokhara describe. Each site is built to fix one.</p>
          </section>

          <section id="how" className="block" aria-labelledby="how-title">
            <div className="block-head">
              <h2 id="how-title">How it works</h2>
              <p>From free demo to a live site in about 10 days.</p>
            </div>
            <ol className="steps">
              {steps.map(([t, d], i) => (
                <li key={t}><span className="step-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
              ))}
            </ol>
            <div className="payment">
              <h3>How payment works</h3>
              <dl>
                {payment.map(([t, d]) => (
                  <div key={t}><dt><Sparkle size={14} />{t}</dt><dd>{d}</dd></div>
                ))}
              </dl>
            </div>
          </section>

          <section id="prices" className="block" aria-labelledby="prices-title">
            <div className="block-head">
              <h2 id="prices-title">Packages</h2>
              <p>Starting prices in Nepali rupees. You get a fixed quote after your free demo.</p>
            </div>
            <div className="plans">
              {packages.map((p) => (
                <article key={p.name} className={p.featured ? 'plan plan--featured' : 'plan'}>
                  <div className="plan-top">
                    <h3>{p.name}{p.featured ? <span className="plan-flag">Most chosen</span> : null}</h3>
                    <a href="#contact" aria-label={`Ask about the ${p.name} package`} className="plan-link"><ArrowCircle dark={!p.featured} /></a>
                  </div>
                  <p className="plan-price"><small>from</small> {p.price}</p>
                  <p className="plan-for">{p.forWho}</p>
                  <ul>
                    {p.items.map((i) => (<li key={i}><Sparkle size={12} />{i}</li>))}
                  </ul>
                  <p className="plan-time">{p.time}</p>
                </article>
              ))}
            </div>
            <div className="care">
              <div><h3>Care plan</h3><p className="care-price">from {carePlan.price}</p></div>
              <ul>{carePlan.items.map((i) => (<li key={i}><Sparkle size={12} />{i}</li>))}</ul>
            </div>
            {FOUNDING_SPOTS > 0 ? (
              <p className="founding"><Sparkle size={16} /> Founding offer: my first {FOUNDING_SPOTS} Pokhara clients get 30% off in exchange for an honest review.</p>
            ) : null}
          </section>

          <section className="block faq-block" aria-labelledby="faq-title">
            <div className="block-head">
              <h2 id="faq-title">Questions owners ask</h2>
            </div>
            <div className="faq">
              {faqs.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </section>

          <section id="contact" className="block contact" aria-labelledby="contact-title">
            <Sparkle size={40} className="tw deco" style={{ left: 50, top: 50 }} />
            <div className="contact-head">
              <p className="contact-kicker">Free demo in 2 to 3 days</p>
              <h2 id="contact-title">See your business on a website <span className="hl">before you pay</span> anything</h2>
              <p>Tell me about your business. I reply within a day.</p>
            </div>
            <div className="contact-grid">
              <EnquiryForm />
              <ul className="contact-direct">
                <li><a className="btn btn-green" href={demoHref} target="_blank" rel="noreferrer">{contactLabel}</a></li>
                <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                {PHONE ? <li><a href={`tel:${PHONE.replace(/[^+\d]/g, '')}`}>{PHONE}</a></li> : null}
                <li>Pokhara, Nepal. Happy to meet at your place.</li>
              </ul>
            </div>
          </section>
        </main>

        <StudioFooter />
      </div>
      <a className="float-cta" href={demoHref} target="_blank" rel="noreferrer">{contactLabel}</a>
    </div>
  )
}
