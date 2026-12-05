import { carePlan, contactLabel, EMAIL, FOUNDING_SPOTS, packages, PHONE, PHOTO, whatsappLink } from '@/lib/studio'
import { EnquiryForm } from './enquiry-form'
import { PhoneDemo } from './phone-demo'
import { Reveal } from './reveal'
import { ServicesGrid } from './services-grid'
import { ArrowCircle, Sparkle } from './sparkle'
import { StudioFooter } from './studio-footer'
import { StudioNav } from './studio-nav'
import { WorkMountSky } from './work-mount-sky'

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
  { title: 'Free demo', when: 'Days 1 to 3', icon: 'spark', send: 'Your business name, or your Google Maps link', get: 'A demo website with your name, menu or rooms, on your phone', note: 'Free. No payment, no promise.' },
  { title: 'Make it yours', when: 'Days 3 to 5', icon: 'chat', send: 'What you like and what to change', get: 'A fixed price and timeline in writing', note: 'You pay 50% to start.' },
  { title: 'Build and launch', when: 'Days 5 to 10', icon: 'rocket', send: 'Photos, prices, and your logo if you have one', get: 'Your live site, domain, Google Maps profile and printed QR codes', note: 'You pay the other 50% at launch.' },
  { title: 'Keep it fresh', when: 'Every month', icon: 'refresh', send: 'New prices or photos, when they change', get: 'Updates done, or edit them yourself in Google Sheets', note: 'Care plan is optional.' },
]

const payment = [
  { amount: 'Rs 0', title: 'Demo', text: 'If you don’t like it, you owe nothing.', tone: '#bff0cf' },
  { amount: '50%', title: 'To start', text: 'After you approve the demo and the fixed price.', tone: '#c9bce6' },
  { amount: '50%', title: 'At launch', text: 'Only when the site is live and you are happy.', tone: '#ffb35c' },
  { amount: 'Optional', title: 'Care plan', text: 'From Rs 1,500 a month. Stop any month.', tone: '#9fd7f2' },
]

function StepIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    spark: <path d="M12 2C13 9 15 11 22 12 15 13 13 15 12 22 11 15 9 13 2 12 9 11 11 9 12 2Z" />,
    chat: <path d="M4 5h16v10H9l-5 4z" />,
    rocket: <><path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3C6 9 8 5 12 3z" /><circle cx="12" cy="10" r="2" /><path d="M8 17l-2 4M16 17l2 4" /></>,
    refresh: <><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4v5h-5" /></>,
  }
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
  )
}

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
            { href: '#about', label: 'About' },
            { href: '#work', label: 'Work' },
            { href: '#services', label: 'Services' },
            { href: '#how', label: 'How it works' },
            { href: '/ai', label: 'AI engineering' },
          ]}
          cta={{ href: '#contact', label: 'Contact me' }}
          split={4}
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

          <section id="about" className="about" data-reveal aria-labelledby="about-title">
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

          <WorkMountSky />

          <section id="services" className="block" aria-labelledby="services-title">
            <div className="block-head">
              <h2 id="services-title">What I build for you</h2>
              <p>Each card shows the feature working. Every site includes Google Maps setup and WhatsApp buttons.</p>
            </div>
            <ServicesGrid />
          </section>

          <section id="demos" className="block demos" aria-labelledby="demos-title">
            <div>
              <h2 id="demos-title">Try a demo site <span className="hl">yourself</span></h2>
              <p className="block-lede">These are made-up businesses so you can see how your own site would work. Tap through the menu, the room request and the cake builder.</p>
              <a className="btn btn-outline" href={demoHref} target="_blank" rel="noreferrer">Make one for my business</a>
            </div>
            <PhoneDemo />
          </section>

          <section id="how" className="block how" aria-labelledby="how-title">
            <div className="block-head">
              <h2 id="how-title">How it works</h2>
              <p>From free demo to a live site in about 10 days. You always know what happens next.</p>
            </div>
            <ol className="timeline-steps">
              {steps.map((st, i) => (
                <li key={st.title} className="tstep" data-reveal style={{ ['--i' as string]: i }}>
                  <div className="tstep-head">
                    <span className="tstep-icon"><StepIcon name={st.icon} /></span>
                    <span className="tstep-when">{st.when}</span>
                  </div>
                  <h3><span className="tstep-n">{i + 1}</span>{st.title}</h3>
                  <dl>
                    <div><dt>You send</dt><dd>{st.send}</dd></div>
                    <div><dt>You get</dt><dd>{st.get}</dd></div>
                  </dl>
                  <p className="tstep-note">{st.note}</p>
                </li>
              ))}
            </ol>

            <div className="pay" data-reveal>
              <div className="pay-head">
                <h3>How payment works</h3>
                <p>Pay by bank transfer, eSewa or Khalti. You get a receipt every time, and the domain and website are in your name.</p>
              </div>
              <div className="pay-bar" aria-hidden="true">
                <span style={{ flex: 0.6, background: '#bff0cf' }}>Rs 0</span>
                <span style={{ flex: 2, background: '#c9bce6' }}>50%</span>
                <span style={{ flex: 2, background: '#ffb35c' }}>50%</span>
                <span style={{ flex: 1, background: '#9fd7f2' }}>optional</span>
              </div>
              <ul className="pay-cards">
                {payment.map((pm) => (
                  <li key={pm.title} style={{ ['--tone' as string]: pm.tone }}>
                    <b>{pm.amount}</b>
                    <span>{pm.title}</span>
                    <p>{pm.text}</p>
                  </li>
                ))}
              </ul>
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
      <Reveal />
      <a className="float-cta" href={demoHref} target="_blank" rel="noreferrer">{contactLabel}</a>
    </div>
  )
}
