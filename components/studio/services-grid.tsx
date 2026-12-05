import { whatsappLink } from '@/lib/studio'
import { ArrowCircle } from './sparkle'

type Service = {
  id: string
  name: string
  kind: string
  problem: string
  gets: string[]
  from: string
  tone: string
  preview: React.ReactNode
}

export function CafePreview() {
  return (
    <div className="pv pv-cafe" aria-hidden="true">
      <div className="pv-menu">
        <span><i>Flat white</i><b>280</b></span>
        <span><i>Masala chiya</i><b>120</b></span>
        <span><i>Big breakfast</i><b>650</b></span>
      </div>
      <div className="pv-qr">
        {Array.from({ length: 25 }).map((_, k) => (
          <i key={k} style={{ opacity: [0, 2, 4, 6, 7, 9, 12, 13, 15, 17, 18, 20, 22, 24, 11].includes(k) ? 1 : 0.15 }} />
        ))}
        <span className="pv-scan" />
      </div>
    </div>
  )
}

export function HotelPreview() {
  const days = Array.from({ length: 14 }, (_, k) => k + 8)
  return (
    <div className="pv pv-hotel" aria-hidden="true">
      <div className="pv-cal">
        {days.map((d) => (
          <i key={d} className={d >= 12 && d <= 15 ? 'pv-in' : ''} style={{ ['--d' as string]: d - 12 }}>{d}</i>
        ))}
      </div>
      <span className="pv-toast">Request sent to WhatsApp</span>
    </div>
  )
}

export function CakePreview() {
  return (
    <div className="pv pv-cake" aria-hidden="true">
      <span className="pv-layer l3" />
      <span className="pv-layer l2" />
      <span className="pv-layer l1" />
      <span className="pv-cherry" />
      <span className="pv-plate" />
    </div>
  )
}

export function TrekPreview() {
  return (
    <div className="pv pv-trek" aria-hidden="true">
      <svg viewBox="0 0 200 90" preserveAspectRatio="none">
        <path d="M0 90 L40 50 L62 62 L100 14 L124 44 L140 32 L200 76 L200 90Z" fill="rgba(255,255,255,.55)" />
        <path className="pv-route" d="M8 84 C40 70, 52 66, 70 58 S 92 30, 100 20" fill="none" stroke="#2d2a35" strokeWidth="2.5" strokeDasharray="4 5" strokeLinecap="round" />
      </svg>
      <span className="pv-flag" />
      <span className="pv-tag">Day 3: High Camp</span>
    </div>
  )
}

export function MapsPreview() {
  return (
    <div className="pv pv-maps" aria-hidden="true">
      <span className="pv-road r1" /><span className="pv-road r2" /><span className="pv-lake" />
      <span className="pv-pin" />
      <span className="pv-stars"><i /><i /><i /><i /><i /></span>
    </div>
  )
}

export function LangPreview() {
  return (
    <div className="pv pv-lang" aria-hidden="true">
      <span className="pv-words">
        <b>Welcome</b><b>欢迎</b><b>환영합니다</b><b>स्वागत छ</b><b>Welcome</b>
      </span>
    </div>
  )
}

const services: Service[] = [
  { id: 'cafe', name: 'Café and restaurant sites', kind: 'Cafés', tone: '#ffd6ec', from: 'Rs 12,000', problem: 'Tourists check Google Maps, can’t see a menu, and walk next door.', gets: ['Menu and table QR you edit in Google Sheets', 'Events, live music and specials', 'Reserve a table on WhatsApp'], preview: <CafePreview /> },
  { id: 'hotel', name: 'Hotel booking sites', kind: 'Hotels and guesthouses', tone: '#e4dcf7', from: 'Rs 25,000', problem: 'Booking.com and Agoda take a cut of every room.', gets: ['Room pages with real photos and rates', 'Book-direct perks: pickup, breakfast', 'Requests arrive on WhatsApp with dates filled in'], preview: <HotelPreview /> },
  { id: 'cake', name: 'Cake order builders', kind: 'Bakeries', tone: '#d7f0fb', from: 'Rs 25,000', problem: 'Cake orders get lost in long chats and calls.', gets: ['Pick flavour, size, message and pickup time', 'One neat order on WhatsApp', 'Khalti, eSewa or Fonepay QR for the advance'], preview: <CakePreview /> },
  { id: 'trek', name: 'Trek and tour sites', kind: 'Travel agencies', tone: '#ffe7c7', from: 'Rs 25,000', problem: 'Travellers fear scams and book whoever looks most real.', gets: ['Day-by-day itineraries with altitude and costs', 'Licence, team and real photos up front', 'Trip enquiry that asks the right questions'], preview: <TrekPreview /> },
  { id: 'maps', name: 'Google Maps setup', kind: 'Every package', tone: '#d5f3e0', from: 'Included', problem: 'A half-finished Google profile loses walk-in customers.', gets: ['Photos, hours, menu and website link', 'A QR code that asks happy guests for a review', 'Monthly post on the care plan'], preview: <MapsPreview /> },
  { id: 'lang', name: 'Pages in your guests’ language', kind: 'Business and Signature', tone: '#ffe0da', from: 'From Rs 25,000', problem: 'Visitors from China, Korea and India browse in their own language.', gets: ['English plus Chinese, Korean, Hindi or Nepali', 'Language switch on every page', 'Menus and rooms translated too'], preview: <LangPreview /> },
]

export function ServicesGrid() {
  return (
    <ul className="svc-grid">
      {services.map((s) => (
        <li key={s.id} className="svc" data-reveal style={{ ['--tone' as string]: s.tone }}>
          <div className="svc-stage">{s.preview}</div>
          <div className="svc-body">
            <p className="svc-kind">{s.kind}</p>
            <h3>{s.name}</h3>
            <p className="svc-problem">{s.problem}</p>
            <ul className="svc-gets">
              {s.gets.map((g) => (<li key={g}>{g}</li>))}
            </ul>
            <div className="svc-foot">
              <span className="svc-from">{s.from}</span>
              <a className="svc-ask" href={whatsappLink(`Namaste Sudip, I'm interested in: ${s.name}.`)} target="_blank" rel="noreferrer" aria-label={`Ask about ${s.name}`}>
                <ArrowCircle />
              </a>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
