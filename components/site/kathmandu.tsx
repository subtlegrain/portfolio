'use client'

/**
 * The one living picture: Kathmandu, drawn in SVG. The sky follows the real
 * time of day in Kathmandu (dawn, day, dusk, night), and hovering lets the
 * wind in: prayer flags flutter harder and the clouds hurry (a registered
 * custom property, --wind, eases in and dies down slowly; see studio.css).
 * Everything is CSS animation on a few dozen shapes.
 */
import { useEffect, useState } from 'react'

type Tod = 'dawn' | 'day' | 'dusk' | 'night'
const FLAG_COLORS = ['#3b6fb6', '#f3efe6', '#c9442f', '#3d8a5a', '#e8b33a']

function todOf(h: number): Tod {
  if (h >= 5 && h < 8) return 'dawn'
  if (h >= 8 && h < 16) return 'day'
  if (h >= 16 && h < 19) return 'dusk'
  return 'night'
}

/** Points along a sagging string from a to b (quadratic, sag below the chord). */
function string(ax: number, ay: number, bx: number, by: number, sag: number, n: number) {
  const cx = (ax + bx) / 2, cy = (ay + by) / 2 + sag
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.6) / (n + 0.4)
    const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx
    const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by
    return { x, y }
  })
  return { d: `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`, pts }
}

const STRINGS = [
  string(320, 92, 18, 232, 44, 12),
  string(320, 92, 622, 226, 40, 12),
  string(320, 118, 70, 300, 30, 9),
  string(320, 118, 574, 296, 30, 9),
]

const STARS = [[60, 40], [120, 70], [200, 30], [260, 60], [400, 34], [470, 66], [540, 28], [600, 58], [90, 110], [560, 112], [160, 140], [500, 150]]
const WINDOWS = [[34, 372], [52, 380], [96, 366], [118, 384], [150, 372], [182, 388], [436, 376], [470, 366], [498, 384], [528, 372], [560, 388], [596, 368]]

export function Kathmandu() {
  const [tod, setTod] = useState<Tod>('dusk')
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kathmandu' })
    const tick = () => {
      const s = f.format(new Date())
      setTime(s)
      setTod(todOf(Number(s.slice(0, 2))))
    }
    tick()
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])

  return (
    <figure className="ktm" data-tod={tod}>
      <svg viewBox="0 0 640 440" role="img" aria-label={`Kathmandu at ${tod}: the Himalaya, the Boudhanath stupa and prayer flags`}>
        <defs>
          <linearGradient id="ktm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--k-sky1)" />
            <stop offset="1" stopColor="var(--k-sky2)" />
          </linearGradient>
          <linearGradient id="ktm-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b9862e" />
            <stop offset=".5" stopColor="#f0cf7a" />
            <stop offset="1" stopColor="#a7741f" />
          </linearGradient>
          <radialGradient id="ktm-glow" cx="50%" cy="100%" r="70%">
            <stop offset="0" stopColor="var(--k-glow)" stopOpacity=".55" />
            <stop offset="1" stopColor="var(--k-glow)" stopOpacity="0" />
          </radialGradient>
          <filter id="ktm-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <clipPath id="ktm-frame"><rect width="640" height="440" rx="18" /></clipPath>
        </defs>
        <g clipPath="url(#ktm-frame)">
          <rect width="640" height="440" fill="url(#ktm-sky)" />
          <rect y="160" width="640" height="200" fill="url(#ktm-glow)" />

          <g className="k-stars">
            {STARS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.6} style={{ '--i': i } as React.CSSProperties} />)}
          </g>
          <circle className="k-sun" cx="470" cy="150" r="26" />
          <g className="k-moon"><circle cx="480" cy="86" r="18" /><circle cx="489" cy="80" r="16" className="k-moon-cut" /></g>

          <g className="k-clouds">
            <g className="k-cloud" style={{ '--y': '96px', '--s': '1', '--t': '70s', '--o': '-10s' } as React.CSSProperties}><ellipse cx="0" cy="0" rx="60" ry="12" /><ellipse cx="28" cy="-8" rx="34" ry="12" /></g>
            <g className="k-cloud" style={{ '--y': '150px', '--s': '.8', '--t': '95s', '--o': '-48s' } as React.CSSProperties}><ellipse cx="0" cy="0" rx="70" ry="10" /><ellipse cx="-24" cy="-7" rx="30" ry="10" /></g>
            <g className="k-cloud" style={{ '--y': '60px', '--s': '.6', '--t': '120s', '--o': '-80s' } as React.CSSProperties}><ellipse cx="0" cy="0" rx="50" ry="9" /></g>
          </g>

          {/* The Himalaya */}
          <path className="k-far" d="M0 250 L42 214 L70 232 L112 176 L140 204 L178 146 L206 186 L240 160 L276 198 L312 132 L346 180 L382 156 L420 202 L456 168 L492 194 L532 146 L570 196 L610 170 L640 190 V440 H0Z" />
          <path className="k-snow" d="M112 176 L101 189 L113 186 L122 191Z M178 146 L165 162 L178 158 L190 163Z M312 132 L298 150 L312 146 L325 151Z M532 146 L520 161 L533 157 L544 162Z M240 160 L232 170 L241 168 L248 172Z M456 168 L447 178 L457 176 L464 180Z" />
          <path className="k-mid" d="M0 300 C60 270 110 282 160 262 C210 244 250 270 300 262 C360 252 400 238 450 256 C500 274 560 250 640 266 V440 H0Z" />

          {/* The city */}
          <path className="k-city" d="M0 360 V340 H22 V328 L32 318 L42 328 V336 H64 V322 H80 V344 H92 V330 L104 320 L116 330 V346 H138 V334 H156 V350 H170 V326 L182 316 L194 326 V352 H216 V360 Z M424 360 V348 H440 V330 L452 320 L464 330 V346 H486 V334 H506 V352 H520 V324 L532 314 L544 324 V350 H566 V336 H584 V354 H598 V328 L610 318 L622 328 V346 H640 V360 Z" />
          <g className="k-windows">{WINDOWS.map(([x, y], i) => <rect key={i} x={x} y={y - 12} width="4" height="5" style={{ '--i': i } as React.CSSProperties} />)}</g>

          {/* Boudhanath */}
          <g className="k-stupa">
            <rect x="196" y="376" width="248" height="14" rx="2" className="k-base" />
            <rect x="214" y="364" width="212" height="14" rx="2" className="k-base" />
            <rect x="232" y="352" width="176" height="14" rx="2" className="k-base" />
            <path d="M246 354 C250 300 282 272 320 270 C358 272 390 300 394 354 Z" className="k-dome" />
            <path d="M262 330 C286 322 354 322 378 330" className="k-dome-line" />
            <rect x="298" y="236" width="44" height="34" className="k-harmika" />
            <path d="M304 252 q6 -6 12 0 q-6 5 -12 0Z M324 252 q6 -6 12 0 q-6 5 -12 0Z" className="k-eye" />
            <path d="M320 256 q-3 6 2 9" className="k-nose" />
            <path d="M302 236 L338 236 L332 222 L308 222Z M308 222 L332 222 L328 210 L312 210Z M312 210 L328 210 L325 199 L315 199Z M315 199 L325 199 L323 190 L317 190Z M317 190 L323 190 L322 182 L318 182Z" fill="url(#ktm-gold)" />
            <path d="M306 180 Q320 170 334 180 Z" fill="url(#ktm-gold)" />
            <path d="M320 170 L320 92" className="k-pole" />
            <circle cx="320" cy="90" r="3" fill="url(#ktm-gold)" />
          </g>

          {/* Prayer flags */}
          <g className="k-flags">
            {STRINGS.map((st, s) => (
              <g key={s}>
                <path d={st.d} className="k-string" />
                {st.pts.map((p, i) => (
                  <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
                    <rect className="k-flag" x="-7" y="0" width="14" height="17" fill={FLAG_COLORS[i % 5]} style={{ '--d': `${-(s * 0.37 + i * 0.23).toFixed(2)}s` } as React.CSSProperties} />
                  </g>
                ))}
              </g>
            ))}
          </g>

          <g className="k-birds">
            <path d="M0 0 q5 -5 10 0 q5 -5 10 0" /><path d="M26 10 q4 -4 8 0 q4 -4 8 0" /><path d="M-18 14 q4 -4 8 0 q4 -4 8 0" />
          </g>
          <rect width="640" height="440" filter="url(#ktm-grain)" className="k-grain" />
        </g>
      </svg>
      <figcaption><span>Kathmandu{time ? `, ${time}` : ''}</span><span className="k-hint">hover to let the wind in</span></figcaption>
    </figure>
  )
}
