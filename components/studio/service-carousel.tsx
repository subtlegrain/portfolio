'use client'

import { useState } from 'react'

const tiles = [
  { name: 'Café websites', kind: 'Cafés and restaurants', big: 'Rs', bg: '#ff8ccf', problem: 'Tourists check Google Maps, can’t see your menu or prices, and walk to the place next door.', fix: 'A menu and table QR you edit yourself in Google Sheets, events and live music, and a reserve button that opens WhatsApp.' },
  { name: 'Hotel booking', kind: 'Hotels and guesthouses', big: '12–15', bg: '#a98fe0', problem: 'Booking.com and Agoda take a cut of every room you sell.', fix: 'Room pages with real photos, book-direct perks like pickup or breakfast, and booking requests that reach your WhatsApp with dates and guests filled in.' },
  { name: 'Cake orders', kind: 'Bakeries', big: '2 lb', bg: '#5fc8ee', problem: 'Custom cake orders arrive as long chats and calls with missing details.', fix: 'A cake builder for flavour, size, message and pickup time that sends one neat order, plus a Khalti, eSewa or Fonepay QR for the advance.' },
  { name: 'Trek itineraries', kind: 'Travel and trek agencies', big: '5 days', bg: '#ffb35c', problem: 'Foreign travellers fear scams and book whoever looks most trustworthy.', fix: 'Day-by-day itinerary pages, your licence and team up front, and trip enquiry forms that ask the right questions the first time.' },
  { name: 'Google Maps', kind: 'Included with every site', big: 'Maps', bg: '#7ed9a1', problem: 'A half-finished Google profile loses walk-in customers every day.', fix: 'I set up or fix your Google Business Profile: photos, hours, menu, website link, and a QR code that asks happy guests for a review.' },
  { name: 'Many languages', kind: 'From the Business package', big: '中 한', bg: '#ff8f7a', problem: 'Visitors from China, Korea and India browse in their own language.', fix: 'Pages in English plus the languages your guests actually speak.' },
]

export function ServiceCarousel() {
  const [i, setI] = useState(0)
  const n = tiles.length
  const go = (k: number) => setI((k + n) % n)
  const t = tiles[i]

  return (
    <div className="carousel">
      <div className="carousel-row">
        <button className="carousel-arrow" onClick={() => go(i - 1)} aria-label="Previous service">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </button>
        <div className="carousel-window">
          <div className="carousel-track" style={{ ['--shift' as string]: Math.min(i, n - 4) }}>
            {tiles.map((tile, k) => (
              <button
                key={tile.name}
                className="tile"
                aria-pressed={k === i}
                onClick={() => go(k)}
                style={{ background: tile.bg }}
              >
                <span className="tile-big" aria-hidden="true">{tile.big}</span>
                <span className="tile-name">{tile.name}</span>
              </button>
            ))}
          </div>
        </div>
        <button className="carousel-arrow" onClick={() => go(i + 1)} aria-label="Next service">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
      <div className="carousel-detail" aria-live="polite">
        <div>
          <p className="carousel-kind">{t.kind}</p>
          <h3>{t.name}</h3>
        </div>
        <div>
          <p>{t.problem}</p>
          <p className="carousel-fix">{t.fix}</p>
        </div>
      </div>
    </div>
  )
}
