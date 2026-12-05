'use client'

import { useState } from 'react'

import type { DemoId } from '@/lib/industries'

const demos: { id: DemoId; label: string }[] = [
  { id: 'cafe', label: 'Café' },
  { id: 'hotel', label: 'Hotel' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'treks', label: 'Trek agency' },
]

function Lake({ night = false }: { night?: boolean }) {
  return (
    <svg viewBox="0 0 300 170" className="ds-art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={night ? 'skyN' : 'skyD'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#2b2a5a' : '#ffd8b0'} />
          <stop offset="1" stopColor={night ? '#7a63a8' : '#f6eee6'} />
        </linearGradient>
      </defs>
      <rect width="300" height="170" fill={`url(#${night ? 'skyN' : 'skyD'})`} />
      <circle cx="235" cy="44" r="16" fill={night ? '#f3eadf' : '#ffb35c'} opacity=".9" />
      <path d="M0 112 L52 76 L86 92 L140 24 L166 58 L182 46 L232 92 L300 70 L300 170 L0 170Z" fill="#8aa6b8" />
      <path d="M140 24 L152 40 L146 42 L160 56 L166 58Z" fill="#fff" />
      <path d="M0 120 L300 120 L300 170 L0 170Z" fill="#2f6f86" />
      <path d="M30 134 h46 M150 146 h70 M236 130 h34" stroke="#cfe0e6" strokeWidth="2" strokeLinecap="round" opacity=".5" />
      <path d="M96 150 q20 9 40 0 l-5 -7 h-30z" fill="#e8463a" />
      <path d="M116 143 v-16" stroke="#2d2a35" strokeWidth="1.6" />
    </svg>
  )
}

function CafeScreen() {
  const [tab, setTab] = useState<'coffee' | 'food'>('coffee')
  const menu = {
    coffee: [['Himalayan flat white', '280', 'House favourite'], ['Iced honey latte', '320', ''], ['Masala chiya', '120', ''], ['Cold brew with lemon', '300', 'New']],
    food: [['Lakeside big breakfast', '650', 'Until 11am'], ['Buckwheat pancakes', '420', ''], ['Avocado toast', '480', ''], ['Dal bhat set', '450', 'Local']],
  }
  return (
    <>
      <div className="ds-hero ds-hero--cafe">
        <div className="ds-top"><b>Taal Café</b><span className="ds-open">Open now</span></div>
        <p className="ds-h">Coffee with a view of Phewa</p>
        <div className="ds-chips"><span>Lakeside</span><span>Wi-Fi</span><span>Live music Fri</span></div>
      </div>
      <div className="ds-body">
        <div className="ds-special"><span className="ds-cup" />Today’s special<b>Honey cinnamon latte, Rs 300</b></div>
        <div className="ds-tabs" role="tablist" aria-label="Menu section">
          <button role="tab" aria-selected={tab === 'coffee'} onClick={() => setTab('coffee')}>Coffee</button>
          <button role="tab" aria-selected={tab === 'food'} onClick={() => setTab('food')}>Food</button>
        </div>
        <ul className="ds-menu">
          {menu[tab].map(([n, p, t]) => (
            <li key={n}><span>{n}{t ? <em>{t}</em> : null}</span><b>Rs {p}</b></li>
          ))}
        </ul>
        <div className="ds-map"><span className="ds-pin" />Lakeside, near Barahi Ghat<u>Directions</u></div>
      </div>
      <span className="ds-cta">Reserve a table on WhatsApp</span>
    </>
  )
}

function HotelScreen() {
  const rooms = [
    { name: 'Deluxe, lake view', price: 4500, tone: '#9fd7f2' },
    { name: 'Garden double', price: 3200, tone: '#bff0cf' },
    { name: 'Family, balcony', price: 5800, tone: '#ffd6ec' },
  ]
  const [room, setRoom] = useState(0)
  const [nights, setNights] = useState(3)
  return (
    <>
      <div className="ds-hero ds-hero--img">
        <Lake />
        <div className="ds-over"><b>Himal Sky Lodge</b><span>EN · 中文 · 한국어</span></div>
      </div>
      <div className="ds-body">
        <p className="ds-perk">Book direct: free pickup and breakfast</p>
        <div className="ds-rooms">
          {rooms.map((r, k) => (
            <button key={r.name} aria-pressed={room === k} onClick={() => setRoom(k)}>
              <span className="ds-thumb" style={{ background: r.tone }} />
              <span>{r.name}<b>Rs {r.price.toLocaleString('en-IN')}</b></span>
            </button>
          ))}
        </div>
        <div className="ds-stepper">
          <span>Nights</span>
          <button onClick={() => setNights(Math.max(1, nights - 1))} aria-label="Fewer nights">−</button>
          <b>{nights}</b>
          <button onClick={() => setNights(Math.min(14, nights + 1))} aria-label="More nights">+</button>
        </div>
        <div className="ds-total"><span>Total, 2 guests</span><b>Rs {(rooms[room].price * nights).toLocaleString('en-IN')}</b></div>
        <div className="ds-amen"><span>Lake view</span><span>Hot shower</span><span>Bus park pickup</span></div>
      </div>
      <span className="ds-cta">Request these dates</span>
    </>
  )
}

function BakeryScreen() {
  const flavours = { Chocolate: 1400, 'Black forest': 1500, 'Red velvet': 1700 }
  type Flavour = keyof typeof flavours
  const [flavour, setFlavour] = useState<Flavour>('Black forest')
  const [pounds, setPounds] = useState(2)
  const [time, setTime] = useState('4pm')
  const body = flavour === 'Chocolate' ? '#5b3524' : flavour === 'Red velvet' ? '#a3262e' : '#3d2219'
  return (
    <>
      <div className="ds-hero ds-hero--cake">
        <div className="ds-top"><b>Mitho Bakery</b><span className="ds-open">Pickup or delivery</span></div>
        <svg viewBox="0 0 300 110" className="ds-cakeart" aria-hidden="true">
          <rect x={150 - 30 - pounds * 12} y={70 - pounds * 7} width={60 + pounds * 24} height={30 + pounds * 7} rx="8" fill={body} />
          <rect x={150 - 30 - pounds * 12} y={64 - pounds * 7} width={60 + pounds * 24} height="12" rx="6" fill="#fff7f0" />
          <circle cx="150" cy={58 - pounds * 7} r="7" fill="#e8463a" />
          <rect x="70" y="100" width="160" height="6" rx="3" fill="#d9b8a0" />
        </svg>
      </div>
      <div className="ds-body">
        <p className="ds-label">Flavour</p>
        <div className="ds-pills">
          {(Object.keys(flavours) as Flavour[]).map((f) => (
            <button key={f} aria-pressed={flavour === f} onClick={() => setFlavour(f)}>{f}</button>
          ))}
        </div>
        <p className="ds-label">Size</p>
        <div className="ds-pills">
          {[1, 2, 3].map((p) => (<button key={p} aria-pressed={pounds === p} onClick={() => setPounds(p)}>{p} lb</button>))}
        </div>
        <p className="ds-label">Pickup, Saturday</p>
        <div className="ds-pills">
          {['11am', '2pm', '4pm', '6pm'].map((t) => (<button key={t} aria-pressed={time === t} onClick={() => setTime(t)}>{t}</button>))}
        </div>
        <div className="ds-total"><span>On the cake: Happy birthday Aama</span><b>Rs {(flavours[flavour] * pounds).toLocaleString('en-IN')}</b></div>
      </div>
      <span className="ds-cta">Send order on WhatsApp</span>
    </>
  )
}

function TreksScreen() {
  const days = [
    ['Day 1', 'Kande to Forest Camp', '2,550 m'],
    ['Day 2', 'Forest Camp to Low Camp', '2,990 m'],
    ['Day 3', 'High Camp, sunset over Machhapuchhre', '3,580 m'],
    ['Day 4', 'Viewpoint at dawn, down to Siding', '4,200 m'],
    ['Day 5', 'Drive back to Pokhara', '820 m'],
  ]
  const [open, setOpen] = useState(2)
  return (
    <>
      <div className="ds-hero ds-hero--img">
        <Lake night />
        <div className="ds-over"><b>Sano Trail Treks</b><span>Licence no. on page</span></div>
      </div>
      <div className="ds-body">
        <p className="ds-h ds-h--dark">Mardi Himal, 5 days</p>
        <div className="ds-facts"><span><b>4,200 m</b>max</span><span><b>Moderate</b>level</span><span><b>US$ 380</b>from</span></div>
        <ol className="ds-days">
          {days.map(([d, t, alt], k) => (
            <li key={d}>
              <button aria-expanded={open === k} onClick={() => setOpen(open === k ? -1 : k)}>
                <b>{d}</b>{t}
              </button>
              {open === k ? <p>Altitude {alt}. Teahouse stay, meals and guide included.</p> : null}
            </li>
          ))}
        </ol>
      </div>
      <span className="ds-cta">Ask about March dates</span>
    </>
  )
}

export function PhoneDemo({ only }: { only?: DemoId[] }) {
  const list = only && only.length ? demos.filter((d) => only.includes(d.id)) : demos
  const [active, setActive] = useState<DemoId>(list[0].id)
  return (
    <div className="phone-wrap">
      <div className="phone">
        <div className="phone-notch" aria-hidden="true" />
        <div className="phone-screen" key={active}>
          <div className="ds-scroll">
            {active === 'cafe' && <CafeScreen />}
            {active === 'hotel' && <HotelScreen />}
            {active === 'bakery' && <BakeryScreen />}
            {active === 'treks' && <TreksScreen />}
          </div>
        </div>
      </div>
      {list.length > 1 ? (
      <div className="phone-switch" role="group" aria-label="Choose a demo website">
        {list.map((d) => (
          <button key={d.id} aria-pressed={active === d.id} onClick={() => setActive(d.id)}>{d.label}</button>
        ))}
      </div>
      ) : null}
      <p className="phone-caption">A made-up business. Every button inside the phone works.</p>
    </div>
  )
}
