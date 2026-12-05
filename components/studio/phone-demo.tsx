'use client'

import { useState } from 'react'

type DemoId = 'cafe' | 'hotel' | 'bakery' | 'treks'

const demos: { id: DemoId; label: string }[] = [
  { id: 'cafe', label: 'Café' },
  { id: 'hotel', label: 'Hotel' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'treks', label: 'Trek agency' },
]

function LakeArt() {
  return (
    <svg viewBox="0 0 300 150" className="demo-art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="150" fill="#cfe0e6" />
      <path d="M0 96 L60 58 L92 74 L140 22 L168 52 L184 40 L230 80 L300 60 L300 150 L0 150Z" fill="#7d9fb0" />
      <path d="M140 22 L152 36 L146 38 L158 50 L168 52Z" fill="#f3f5f2" />
      <path d="M0 104 L300 104 L300 150 L0 150Z" fill="#2f6f86" />
      <path d="M40 116 h40 M150 124 h60 M230 112 h30" stroke="#cfe0e6" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <path d="M96 128 q18 8 36 0 l-4 -6 h-28z" fill="#b8321e" />
      <path d="M114 122 v-14" stroke="#102a3a" strokeWidth="1.5" />
    </svg>
  )
}

function CafeArt() {
  return (
    <svg viewBox="0 0 300 150" className="demo-art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="150" fill="#e9dcc8" />
      <path d="M90 150 V70 a60 60 0 0 1 120 0 V150" fill="#cfe0e6" />
      <path d="M90 104 h120" stroke="#e9dcc8" strokeWidth="4" />
      <path d="M150 10 v140" stroke="#e9dcc8" strokeWidth="4" />
      <rect x="40" y="118" width="220" height="10" fill="#7a4b2a" />
      <path d="M118 96 h28 v18 a14 14 0 0 1 -28 0z" fill="#f3f5f2" />
      <path d="M146 101 a6 6 0 0 1 0 10" stroke="#f3f5f2" strokeWidth="3" fill="none" />
      <path d="M126 88 q4 -6 0 -12 M136 88 q4 -6 0 -12" stroke="#7a4b2a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="186" cy="110" r="8" fill="#f2a007" />
    </svg>
  )
}

function CafeScreen() {
  const [tab, setTab] = useState<'coffee' | 'breakfast'>('coffee')
  const menu = {
    coffee: [
      ['Himalayan flat white', '280'],
      ['Iced honey latte', '320'],
      ['Masala chiya', '120'],
      ['Cold brew with lemon', '300'],
      ['Hot chocolate', '260'],
    ],
    breakfast: [
      ['Lakeside big breakfast', '650'],
      ['Buckwheat pancakes', '420'],
      ['Avocado toast, local bread', '480'],
      ['Gurung bread with honey', '350'],
      ['Granola, curd and fruit', '400'],
    ],
  }
  return (
    <>
      <div className="demo-bar">
        <strong>Taal Café</strong>
        <span>Open till 9pm</span>
      </div>
      <CafeArt />
      <div className="demo-body">
        <p className="demo-note">Tonight: acoustic set from 6pm</p>
        <div className="demo-tabs" role="tablist" aria-label="Menu section">
          <button role="tab" aria-selected={tab === 'coffee'} onClick={() => setTab('coffee')}>
            Coffee
          </button>
          <button role="tab" aria-selected={tab === 'breakfast'} onClick={() => setTab('breakfast')}>
            Breakfast
          </button>
        </div>
        <ul className="demo-menu">
          {menu[tab].map(([name, price]) => (
            <li key={name}>
              <span>{name}</span>
              <span>Rs {price}</span>
            </li>
          ))}
        </ul>
        <p className="demo-info">
          <span>Lakeside, near Barahi Ghat</span>
          <span>Directions</span>
        </p>
        <span className="demo-cta">Reserve a table on WhatsApp</span>
      </div>
    </>
  )
}

function HotelScreen() {
  return (
    <>
      <div className="demo-bar">
        <strong>Himal Sky Lodge</strong>
        <span>EN · 中文 · 한국어</span>
      </div>
      <LakeArt />
      <div className="demo-body">
        <p className="demo-perk">Book direct: free pickup from the tourist bus park and breakfast included</p>
        <div className="demo-fields">
          <span>
            <small>Check in</small>12 Jan
          </span>
          <span>
            <small>Check out</small>15 Jan
          </span>
          <span>
            <small>Guests</small>2
          </span>
        </div>
        <ul className="demo-menu">
          <li>
            <span>Deluxe, lake view</span>
            <span>Rs 4,500</span>
          </li>
          <li>
            <span>Garden double</span>
            <span>Rs 3,200</span>
          </li>
          <li>
            <span>Family room, balcony</span>
            <span>Rs 5,800</span>
          </li>
        </ul>
        <p className="demo-info">
          <span>Lakeside, 5 min from the bus park</span>
          <span>Map</span>
        </p>
        <span className="demo-cta">Request these dates</span>
      </div>
    </>
  )
}

function BakeryScreen() {
  const flavours = { Chocolate: 1400, 'Black forest': 1500, 'Red velvet': 1700 }
  type Flavour = keyof typeof flavours
  const [flavour, setFlavour] = useState<Flavour>('Black forest')
  const [pounds, setPounds] = useState(2)
  return (
    <>
      <div className="demo-bar">
        <strong>Mitho Bakery</strong>
        <span>Pickup or delivery</span>
      </div>
      <div className="demo-cake" aria-hidden="true">
        <svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice">
          <rect width="300" height="120" fill="#f6dfe0" />
          <rect x={150 - 30 - pounds * 12} y={68 - pounds * 6} width={60 + pounds * 24} height={34 + pounds * 6} rx="6"
            fill={flavour === 'Chocolate' ? '#5b3524' : flavour === 'Red velvet' ? '#a3262e' : '#3d2219'} />
          <rect x={150 - 30 - pounds * 12} y={64 - pounds * 6} width={60 + pounds * 24} height="10" rx="5" fill="#fff7f0" />
          <circle cx="150" cy={58 - pounds * 6} r="6" fill="#b8321e" />
          <rect x="70" y="102" width="160" height="6" rx="3" fill="#d9b8a0" />
        </svg>
      </div>
      <div className="demo-body">
        <p className="demo-label">Flavour</p>
        <div className="demo-chips">
          {(Object.keys(flavours) as Flavour[]).map((f) => (
            <button key={f} aria-pressed={flavour === f} onClick={() => setFlavour(f)}>
              {f}
            </button>
          ))}
        </div>
        <p className="demo-label">Size</p>
        <div className="demo-chips">
          {[1, 2, 3].map((p) => (
            <button key={p} aria-pressed={pounds === p} onClick={() => setPounds(p)}>
              {p} lb
            </button>
          ))}
        </div>
        <ul className="demo-menu">
          <li>
            <span>Message on cake</span>
            <span>Happy birthday Aama</span>
          </li>
          <li>
            <span>Pickup</span>
            <span>Sat, 4pm</span>
          </li>
          <li>
            <span>Total</span>
            <span>Rs {(flavours[flavour] * pounds).toLocaleString('en-IN')}</span>
          </li>
        </ul>
        <span className="demo-cta">Send order on WhatsApp</span>
      </div>
    </>
  )
}

function TreksScreen() {
  const days = [
    ['Day 1', 'Drive to Kande, walk to Forest Camp'],
    ['Day 2', 'Forest Camp to Low Camp'],
    ['Day 3', 'High Camp, sunset over Machhapuchhre'],
    ['Day 4', 'Viewpoint at dawn, down to Siding'],
  ]
  return (
    <>
      <div className="demo-bar">
        <strong>Sano Trail Treks</strong>
        <span>Licence no. shown</span>
      </div>
      <LakeArt />
      <div className="demo-body">
        <p className="demo-title">Mardi Himal, 5 days</p>
        <ol className="demo-days">
          {days.map(([d, t]) => (
            <li key={d}>
              <b>{d}</b>
              {t}
            </li>
          ))}
        </ol>
        <p className="demo-note">Permits, guide and teahouse stays included. From US$ 380</p>
        <span className="demo-cta">Ask about March dates</span>
      </div>
    </>
  )
}

export function PhoneDemo() {
  const [active, setActive] = useState<DemoId>('cafe')
  return (
    <div className="phone-wrap">
      <div className="phone" aria-live="polite">
        <div className="phone-notch" aria-hidden="true" />
        <div className="phone-screen" key={active}>
          {active === 'cafe' && <CafeScreen />}
          {active === 'hotel' && <HotelScreen />}
          {active === 'bakery' && <BakeryScreen />}
          {active === 'treks' && <TreksScreen />}
        </div>
      </div>
      <div className="phone-switch" role="group" aria-label="Choose a demo website">
        {demos.map((d) => (
          <button key={d.id} aria-pressed={active === d.id} onClick={() => setActive(d.id)}>
            {d.label}
          </button>
        ))}
      </div>
      <p className="phone-caption">Made-up businesses. Tap a type, then try the menu and the cake builder.</p>
    </div>
  )
}
