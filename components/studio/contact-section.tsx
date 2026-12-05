import { contactLabel, EMAIL, PHONE, whatsappLink } from '@/lib/studio'
import { EnquiryForm } from './enquiry-form'
import { Sparkle } from './sparkle'

export function ContactSection({ defaultType, title }: { defaultType?: string; title?: React.ReactNode }) {
  const href = whatsappLink("Namaste Sudip, I'd like a free website demo for my business.")
  return (
    <section id="contact" className="block contact" aria-labelledby="contact-title" data-reveal>
      <Sparkle size={40} className="tw deco" style={{ left: 50, top: 50 }} />
      <div className="contact-head">
        <p className="contact-kicker">Free demo in 2 to 3 days</p>
        <h2 id="contact-title">{title ?? <>See your business on a website <span className="hl">before you pay</span></>}</h2>
        <p>Tell me about your business. I reply within a day, in Nepali or English.</p>
      </div>
      <div className="contact-grid">
        <EnquiryForm defaultType={defaultType} />
        <ul className="contact-direct">
          <li><a className="btn btn-green" href={href} target="_blank" rel="noreferrer">{contactLabel}</a></li>
          {PHONE ? <li><a href={`tel:${PHONE.replace(/[^+\d]/g, '')}`}>Call {PHONE}</a></li> : null}
          <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          <li>Lakeside, Pokhara. Happy to meet at your place.</li>
        </ul>
      </div>
    </section>
  )
}
