'use client'

import { useState } from 'react'
import { ArrowCircle } from './sparkle'

const DESIGN_URL = 'https://claude.ai/artifact/BogE9kq6nJ5pZ9EiaWeSSc'

const pages = {
  Home: {
    kicker: 'Lakeside, Pokhara',
    title: 'Mount Sky Travel and Adventure',
    text: 'Sightseeing, sky adventures, tours across Nepal, tickets and vehicles, all from one office.',
    cards: [['Pokhara sightseeing', 'Half day or full day'], ['Paragliding', 'From Sarangkot'], ['Muktinath tour', 'Day-by-day itinerary'], ['Bus and jeep tickets', 'Booking open 24/7']],
  },
  Sightseeing: {
    kicker: 'Half day · 4 stops / Full day · 9 stops',
    title: 'Pokhara Sightseeing',
    text: 'Davis Fall, Gupteshwor Cave, Pumdikot and the Peace Pagoda, with more stops on the full day.',
    cards: [['Davis Fall', 'Stop 1'], ['Gupteshwor Cave', 'Stop 2'], ['Pumdikot', 'Stop 3'], ['Peace Pagoda', 'Stop 4']],
  },
  Paragliding: {
    kicker: 'About 3 hours · Hotel pickup included',
    title: 'Tandem Paragliding from Sarangkot',
    text: 'Take off from the Sarangkot ridge with a tandem pilot and glide over Phewa Lake, with Machhapuchhre ahead.',
    cards: [['Jeep up', 'About 30–45 minutes'], ['Briefing and take-off', 'About 15 minutes'], ['Tandem flight', '20–30 minutes'], ['Landing at Lakeside', 'Then back to your hotel']],
  },
  Muktinath: {
    kicker: '2 days · Private 4WD jeep',
    title: 'Pokhara to Jomsom, Kagbeni and Muktinath',
    text: 'Up the Kali Gandaki gorge past temples, hot springs and waterfalls, to the Muktinath temple and back.',
    cards: [['Day 1', 'Pokhara, Tatopani, Jomsom'], ['Day 2', 'Kagbeni, Muktinath, back to Pokhara'], ['9 stops', 'Rupse, Marpha and more'], ['Price', 'On request']],
  },
}
type PageName = keyof typeof pages

export function WorkMountSky() {
  const [tab, setTab] = useState<PageName>('Home')
  const p = pages[tab]
  return (
    <section id="work" className="block work" aria-labelledby="work-title" data-reveal>
      <div className="block-head">
        <h2 id="work-title">Recent work</h2>
        <p>A real Lakeside travel agency. Click the tabs to look through the pages I designed.</p>
      </div>
      <div className="work-grid">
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
              <div className="ms-tabs" role="tablist" aria-label="Mount Sky pages">
                {(Object.keys(pages) as PageName[]).map((name) => (
                  <button key={name} role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>{name}</button>
                ))}
              </div>
              <span className="ms-plan">Plan my trip</span>
            </div>
            <div className="ms-hero" key={tab}>
              <svg className="ms-peaks" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 160 L90 90 L140 112 L250 20 L300 76 L330 58 L430 120 L520 84 L600 110 L600 160Z" fill="#13264A" />
                <path d="M250 20 L268 46 L258 48 L280 72 L300 76Z" fill="#CDEFF5" />
              </svg>
              <p className="ms-kicker">{p.kicker}</p>
              <p className="ms-title">{p.title}</p>
              <p className="ms-text">{p.text}</p>
              <div className="ms-btns"><span>Explore</span><span>WhatsApp us</span></div>
            </div>
            <ul className="ms-cards" key={tab + '-cards'}>
              {p.cards.map(([a, b]) => (<li key={a}><b>{a}</b>{b}</li>))}
            </ul>
          </div>
        </div>

        <div className="work-info">
          <div className="work-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/work/mount-sky-emblem.png" alt="Mount Sky emblem" width={56} height={56} />
            <div><h3>Mount Sky Travel and Adventure</h3><p>Lakeside, Pokhara · Website design, 2026</p></div>
          </div>
          <span className="work-status">Design complete, launching soon</span>
          <dl className="work-facts">
            <div><dt>4</dt><dd>pages designed</dd></div>
            <div><dt>1</dt><dd>desk for tours, tickets and vehicles</dd></div>
            <div><dt>24/7</dt><dd>booking on WhatsApp</dd></div>
          </dl>
          <h4>The problem</h4>
          <p>The agency sells sightseeing, paragliding, Muktinath tours, bus and jeep tickets, hotels and vehicle rental. Travellers needed one place to see all of it and book without a long back-and-forth.</p>
          <h4>What I designed</h4>
          <ul className="work-list">
            <li>Home page that shows every service in one place, with the agency’s registration up front</li>
            <li>Sightseeing, paragliding and Muktinath pages with stops, what’s included and day-by-day plans</li>
            <li>A bus ticket picker and vehicle rental section that end in a WhatsApp message</li>
            <li>One shared footer with both phone numbers, the office map and 24/7 booking</li>
          </ul>
          <a className="btn btn-pop" href={DESIGN_URL} target="_blank" rel="noreferrer">View the full design <ArrowCircle /></a>
        </div>
      </div>
    </section>
  )
}
