import type { Industry } from '@/lib/industries'
import { industryList } from '@/lib/industries'
import { whatsappLink } from '@/lib/studio'
import { PageShell } from './page-shell'
import { PhoneDemo } from './phone-demo'
import { Sparkle } from './sparkle'

export function IndustryPage({ d }: { d: Industry }) {
  const others = industryList.filter((x) => x.key !== d.key)
  return (
    <PageShell
      active={d.path}
      enquiryType={d.enquiryType}
      crumbs={[{ href: '/', label: 'Home' }, { label: d.kicker.replace('For ', '').replace(/^./, (c) => c.toUpperCase()) }]}
      contactTitle={<>Get a free demo for your <span className="hl">{d.noun}</span></>}
    >
      <section className="ind-hero" style={{ ['--tone' as string]: d.tone }}>
        <div>
          <p className="ind-kicker">{d.kicker}</p>
          <h1>{d.title}</h1>
          <p className="ind-sub">{d.sub}</p>
          <div className="about-actions">
            <a className="btn btn-pop btn-yellow" href="#contact">Get a free demo for my {d.noun}</a>
            <a className="btn btn-pop" href="#demo">Try the demo</a>
          </div>
        </div>
        <div className="ind-wins">
          <p>What changes for you</p>
          <ul>
            {d.wins.map((w, i) => (
              <li key={w.big} data-reveal style={{ ['--i' as string]: i }}>
                <b>{w.big}</b>
                <span>{w.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="block" aria-labelledby="problems-title">
        <div className="block-head">
          <h2 id="problems-title">Problems this fixes</h2>
          <p>What {d.plural} in Pokhara tell me, and what the website does about it.</p>
        </div>
        <ul className="ind-problems">
          {d.problems.map((p, i) => (
            <li key={p.pain} data-reveal style={{ ['--i' as string]: i }}>
              <p className="ind-pain">“{p.pain}”</p>
              <p className="ind-fix"><span>The fix</span>{p.fix}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="demo" className="block demos" aria-labelledby="demo-title">
        <div>
          <h2 id="demo-title">Try it like your <span className="hl">guests</span> would</h2>
          <p className="block-lede">{d.demoNote} This is a made-up business; yours would have your name, photos and prices.</p>
          <p className="ind-inc-title">Included on every {d.noun} site</p>
          <ul className="ind-inc">
            {d.included.map((i) => (<li key={i}><Sparkle size={13} />{i}</li>))}
          </ul>
        </div>
        <PhoneDemo only={d.demos} />
      </section>

      <section className="ind-plan-faq" aria-labelledby="faq-title">
        <div className="ind-plan" data-reveal>
          <p className="ind-plan-k">Best fit for most {d.plural}</p>
          <p className="ind-plan-name">{d.plan.name}</p>
          <p className="ind-plan-price"><small>from</small> {d.plan.price}</p>
          <p>{d.plan.text}</p>
          <p className="ind-plan-time">Live in {d.plan.time}. Care plan from Rs 1,500 a month, optional.</p>
          <a className="btn btn-pop btn-yellow" href={whatsappLink(`Namaste Sudip, I have a ${d.noun} and I'm interested in the ${d.plan.name} package.`)} target="_blank" rel="noreferrer">Ask about this package</a>
          <a className="ind-plan-more" href="/pricing">Compare all packages</a>
        </div>
        <div>
          <h2 id="faq-title" className="ind-faq-title">Questions {d.plural} ask</h2>
          <div className="faq">
            {d.faqs.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="block ind-work" aria-labelledby="proof-title">
        <div>
          <h2 id="proof-title">Recent work</h2>
          <p className="block-lede">Mount Sky Travel and Adventure, a travel agency in Lakeside: four pages with itineraries and 24/7 WhatsApp booking.</p>
        </div>
        <a className="btn btn-pop" href="/work/mount-sky">Read the case study</a>
      </section>

      <nav className="ind-others" aria-label="Other business types">
        {others.map((o) => (
          <a key={o.key} href={o.path} style={{ ['--tone' as string]: o.tone }}>
            <span>{o.kicker}</span>
            <b>{o.title}</b>
          </a>
        ))}
      </nav>
    </PageShell>
  )
}
