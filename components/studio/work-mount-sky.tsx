'use client'

import { useState } from 'react'

export const MOUNT_SKY_DESIGN_URL = 'https://claude.ai/artifact/BogE9kq6nJ5pZ9EiaWeSSc'

const pages = [
  {
    name: 'Home',
    kicker: 'Lakeside, Pokhara',
    title: 'Mount Sky Travel and Adventure',
    text: 'Sightseeing, sky adventures, tours across Nepal, tickets and vehicles, all from one office.',
    cards: [['Pokhara sightseeing', 'Half day or full day'], ['Paragliding', 'From Sarangkot'], ['Muktinath tour', 'Day-by-day itinerary'], ['Bus and jeep tickets', 'Booking open 24/7']],
    points: ['Every service on one screen, grouped the way travellers think', 'Registration with the Department of Tourism and NTB at the top', 'A bus ticket picker and vehicle rental section'],
  },
  {
    name: 'Sightseeing',
    kicker: 'Half day · 4 stops / Full day · 9 stops',
    title: 'Pokhara Sightseeing',
    text: 'Davis Fall, Gupteshwor Cave, Pumdikot and the Peace Pagoda, with more stops on the full day.',
    cards: [['Davis Fall', 'Stop 1'], ['Gupteshwor Cave', 'Stop 2'], ['Pumdikot', 'Stop 3'], ['Peace Pagoda', 'Stop 4']],
    points: ['Half-day and full-day options side by side', 'Each stop listed in order, so guests know the plan', 'Enquiry with travel date and group size'],
  },
  {
    name: 'Paragliding',
    kicker: 'About 3 hours · Hotel pickup included',
    title: 'Tandem Paragliding from Sarangkot',
    text: 'Take off from the Sarangkot ridge with a tandem pilot and glide over Phewa Lake, with Machhapuchhre ahead.',
    cards: [['Jeep up', 'About 30–45 minutes'], ['Briefing and take-off', 'About 15 minutes'], ['Tandem flight', '20–30 minutes'], ['Landing at Lakeside', 'Then back to your hotel']],
    points: ['The whole morning laid out step by step', 'Safety notes on weather, clothing and health', 'Flight length and number of flyers in the enquiry'],
  },
  {
    name: 'Muktinath',
    kicker: '2 days · Private 4WD jeep',
    title: 'Pokhara to Jomsom, Kagbeni and Muktinath',
    text: 'Up the Kali Gandaki gorge past temples, hot springs and waterfalls, to the Muktinath temple and back.',
    cards: [['Day 1', 'Pokhara, Tatopani, Jomsom'], ['Day 2', 'Kagbeni, Muktinath, back to Pokhara'], ['9 stops', 'Rupse, Marpha and more'], ['Price', 'On request']],
    points: ['A route map with all 9 stops across 2 days', 'What is and isn’t included, and what to bring', 'Permit and altitude notes for first-time visitors'],
  },
  {
    name: 'Footer',
    kicker: 'On every page',
    title: 'Office, phones and map',
    text: 'Pokhara-6, Lakeside, Dihikopatan. Two phone and WhatsApp numbers, email, and a link to Google Maps.',
    cards: [['Phone and WhatsApp', 'Two numbers'], ['Email', 'One address'], ['Office', 'Lakeside, Street 18'], ['Booking', 'Open 24/7']],
    points: ['The same contact block everywhere, so no page is a dead end', 'Map coordinates for walk-in guests', 'Both numbers tap to call or WhatsApp'],
  },
]

/** A browser mock-up of the Mount Sky site, with tabs for each designed page. */
export function MountSkyBrowser({ withNotes = false }: { withNotes?: boolean }) {
  const [i, setI] = useState(0)
  const p = pages[i]
  const tabs = (
    <div className="ms-tabs" role="tablist" aria-label="Mount Sky pages">
      {pages.map((pg, k) => (
        <button key={pg.name} role="tab" aria-selected={k === i} onClick={() => setI(k)}>{pg.name}</button>
      ))}
    </div>
  )
  const browser = (
    <div className="ms-browser">
      <div className="ms-chrome" aria-hidden="true">
        <span /><span /><span />
        <i>Mount Sky website design</i>
      </div>
      <div className="ms-site">
        <div className="ms-nav">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/work/mount-sky-emblem.png" alt="" width={34} height={34} />
          <b>Mount Sky</b>
          {withNotes ? null : tabs}
          <span className="ms-plan">Plan my trip</span>
        </div>
        <div className="ms-hero" key={p.name}>
          <svg className="ms-peaks" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 160 L90 90 L140 112 L250 20 L300 76 L330 58 L430 120 L520 84 L600 110 L600 160Z" fill="#13264A" />
            <path d="M250 20 L268 46 L258 48 L280 72 L300 76Z" fill="#CDEFF5" />
          </svg>
          <p className="ms-kicker">{p.kicker}</p>
          <p className="ms-title">{p.title}</p>
          <p className="ms-text">{p.text}</p>
          <div className="ms-btns"><span>Explore</span><span>WhatsApp us</span></div>
        </div>
        <ul className="ms-cards" key={p.name + '-cards'}>
          {p.cards.map(([a, b]) => (<li key={a}><b>{a}</b>{b}</li>))}
        </ul>
      </div>
    </div>
  )
  if (!withNotes) return browser
  return (
    <div className="ms-viewer">
      <div className="ms-viewer-tabs">{tabs}</div>
      <div className="work-grid">
        {browser}
        <div className="ms-notes" aria-live="polite">
          <h3>{p.name}</h3>
          <ul className="work-list">{p.points.map((pt) => (<li key={pt}>{pt}</li>))}</ul>
        </div>
      </div>
    </div>
  )
}
