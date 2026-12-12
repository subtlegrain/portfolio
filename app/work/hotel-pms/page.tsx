import Link from 'next/link'
import type { Metadata } from 'next'
import { ViewTransition } from 'react'
import { SiteFrame } from '@/components/studio/site-frame'

export const metadata: Metadata = {
  title: 'Hotel PMS for Nepal',
  description: 'A multi-tenant hotel system with forced row-level security, idempotent commands, an append-only ledger and encrypted guest data. How it is built and what broke.',
  alternates: { canonical: '/work/hotel-pms' },
}

const decisions = [
  { t: 'The database enforces tenancy', p: 'Every hotel-owned table has row-level security, enabled and forced, so even the table owner is filtered. The runtime role has no BYPASSRLS. Each request sets its hotel inside its own transaction.', code: "await tx.execute(sql`select set_config('app.tenant_id', ${tenantId}, true)`)" },
  { t: 'Every command is safe to send twice', p: 'Each change carries a command id from the browser, unique per hotel, plus the record’s version. A retried check-in returns its first result; a stale screen is refused instead of overwriting.', code: 'UNIQUE (tenant_id, command_id)' },
  { t: 'Money is a ledger', p: 'Payments and refunds are rows in integer paisa. Nothing is edited or deleted: a correction is a reversing entry that points to the original, and triggers refuse anything else.', code: "RAISE EXCEPTION 'public.% is append-only: % is not allowed', TG_TABLE_NAME, TG_OP" },
  { t: 'A constraint says no to double booking', p: 'Two desks, one room, the same night: the database refuses the overlap, using half-open time ranges so noon check-out and noon check-in don’t clash.', code: 'EXCLUDE USING gist (tenant_id WITH =, property_id WITH =,\n  room_ref WITH =, period WITH &&) WHERE (active)' },
  { t: 'Passport data is encrypted per hotel', p: 'AES-256-GCM in the application, with a data key per hotel wrapped by a server master key. The hotel id is bound into every ciphertext, and the server refuses to start without a valid key.', code: 'HOTEL_MASTER_KEY  →  wraps each hotel’s data key  →  encrypts guest fields' },
]

const broke = [
  { t: 'Setup could leave a half-made hotel', p: <>The reviewer agent found that a too-short password for the second person left the first login behind, and a re-run then failed. <b>Fix:</b> validate everything first, write the rest in one transaction, and add a resume flag.</> },
  { t: 'Docker’s clock drifted 25 minutes', p: <>Database tests comparing times started failing after heavy Docker use on the Mac. Check-ins would have been stamped wrong. <b>Fix:</b> the start script refuses to run when Docker’s clock is more than 30 seconds off.</> },
  { t: 'A failed tunnel looked like a link', p: <>The pilot’s start script read the first trycloudflare address in the log, which could be Cloudflare’s own API on an error. <b>Fix:</b> match whole addresses only, never the API host, with a test for that error line.</> },
]

const shots = [
  ['/blog/hotel-pms/01-rooms-board.png', 'The rooms board: every room, its guest and what is due'],
  ['/blog/hotel-pms/02-check-in.png', 'Check-in: one form, the price on the button'],
  ['/blog/hotel-pms/03-immigration-details.png', 'Immigration details for foreign guests, encrypted at rest'],
  ['/blog/hotel-pms/04-check-out-bill.png', 'The check-out bill, worked out by the server in paisa'],
]

function Arch() {
  const box = (x: number, y: number, w: number, h: number, title: string, sub: string, fill = 'var(--panel)', ink = 'var(--ink)') => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill={fill} stroke="var(--line-strong)" />
      <text x={x + 18} y={y + 30} fontSize="17" fontWeight="700" fill={ink}>{title}</text>
      {sub.split('|').map((line, i) => <text key={i} x={x + 18} y={y + 54 + i * 20} fontSize="14" fill={ink} opacity=".75">{line}</text>)}
    </g>
  )
  const arrow = (x1: number, y1: number, x2: number, y2: number) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--blue)" strokeWidth="2.5" markerEnd="url(#ah)" />
  return (
    <svg viewBox="0 0 980 400" role="img" aria-label="Architecture: the browser sends commands to Next.js route handlers, which check the session, capability, idempotency and version, then write to PostgreSQL under forced row-level security. Guest fields are encrypted with per-hotel keys wrapped by the server key.">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--blue)" /></marker></defs>
      {box(20, 150, 190, 100, 'Browser', 'Rooms board|commands + command id')}
      {box(280, 40, 300, 320, 'Next.js route handlers', 'Better Auth session → hotel|Zod schema per command|capability, deny by default|idempotency key + version|audit row, same transaction|old store copy (being retired)', 'var(--blue)', '#fff')}
      {box(660, 40, 300, 150, 'PostgreSQL 17', 'RLS enabled and forced|stays, ledger, bookings, audit|exclusion constraint on rooms')}
      {box(660, 220, 300, 140, 'Key provider', 'server master key wraps|a data key per hotel|AES-256-GCM guest fields')}
      {arrow(210, 200, 278, 200)}
      {arrow(580, 115, 658, 115)}
      {arrow(580, 290, 658, 290)}
    </svg>
  )
}

export default function HotelPmsPage() {
  return (
    <SiteFrame active="/#work">
      <section className="page-hero" data-dark>
        <div className="wrap">
          <p className="crumbs"><Link className="ul" href="/#work">Work</Link><span aria-hidden="true">/</span><span>Hotel PMS</span></p>
          <h1>Hotel software that refuses to be wrong</h1>
          <p>A multi-tenant property management system for independent hotels in Nepal. I took it from a demo that trusted the browser to a pilot-ready system where the database enforces the rules.</p>
          <div className="hero-facts"><span>Personal project, Nov–Dec 2026</span><span>Next.js · TypeScript · PostgreSQL</span><span>Paused</span></div>
        </div>
      </section>

      <div className="wrap">
        <figure className="case-shot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <ViewTransition name="proj-hotel-pms" share="morph" default="none">
            <img src="/blog/hotel-pms/check-in-to-check-out.gif" alt="Checking a guest in, taking payment and checking another guest out on the rooms board" width={960} height={600} data-zoom />
          </ViewTransition>
        </figure>
      </div>

      <section className="wrap band">
        <div className="facts-row">
          <div className="rv"><b className="num" data-count="563">563</b><span>unit and real-PostgreSQL tests, cross-hotel included</span></div>
          <div className="rv"><b className="num" data-count="18">18</b><span>forward-only SQL migrations</span></div>
          <div className="rv"><b className="num" data-count="8">8</b><span>production-mode server and browser tests</span></div>
          <div className="rv"><b>1 review</b><span>by an independent agent before every merge</span></div>
        </div>
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="split">
          <div>
            <h2 className="rv">The problem</h2>
            <p className="lead rv">Small hotels run on a paper register, a calculator and a WhatsApp group. The demo I started from looked finished, but the browser sent the whole hotel’s state on every click, and any staff member could change anything.</p>
          </div>
          <div className="prose rv">
            <p>The first job was writing rules before features: identity only from the server session, deny-by-default capabilities, explicit commands instead of snapshots, forced row-level security, money as integer paisa in an append-only ledger, encrypted guest data.</p>
            <p>Then every feature was rebuilt until the code obeyed them: rooms, check-in, immigration details, charges, payments, refunds, check-out, housekeeping and bookings.</p>
          </div>
        </div>
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="sec-head rv"><h2>Architecture</h2><p>One request, from the rooms board to a row the database will defend.</p></div>
        <div className="arch rv-scale"><Arch /></div>
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="split">
          <div className="xp-side" style={{ position: 'sticky' }}>
            <h2 className="rv">Five decisions that did most of the work</h2>
            <p className="lead rv">Each one moves a rule from “we must remember” to “the system refuses”.</p>
          </div>
          <div className="decisions">
            {decisions.map((d) => (
              <article className="decision rv" key={d.t}>
                <div><h3>{d.t}</h3><p>{d.p}</p><pre><code>{d.code}</code></pre></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="sec-head rv"><h2>What broke</h2><p>Three real bugs from the last week, each found by a test, a review or a dry run.</p></div>
        <div className="broke">
          {broke.map((b) => (<div key={b.t} className="rv"><h3>{b.t}</h3><p>{b.p}</p></div>))}
        </div>
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="sec-head rv"><h2>Screens</h2><p>Click any to see it large.</p></div>
        <div className="gallery">
          {shots.map(([src, cap]) => (
            <figure key={src} className="rv">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={cap} width={1440} height={900} loading="lazy" data-zoom />
              <figcaption>{cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="wrap band" style={{ paddingTop: 0 }}>
        <div className="split">
          <div><h2 className="rv">If I picked it up again</h2><p className="lead rv">The pilot was ready; a server wasn’t affordable. This is the order I would finish it in.</p></div>
          <ol className="next-steps">
            <li className="rv">Move the last features (room layout, staff, settings) from SQLite into PostgreSQL, so it runs on free serverless hosting.</li>
            <li className="rv">VAT, service charge and numbered invoices, once an accountant signs off the rules.</li>
            <li className="rv">In-app onboarding and staff management, and password reset by email.</li>
            <li className="rv">A managed KMS in place of the server-held master key.</li>
          </ol>
        </div>
        <div className="actions" style={{ marginTop: 40 }}>
          <Link className="btn btn-blue" href="/blog/building-a-hotel-pms-for-nepal" data-magnetic>Read the full write-up <span className="arr">→</span></Link>
          <Link className="btn" href="/#work" data-magnetic>Back to work</Link>
        </div>
      </section>
    </SiteFrame>
  )
}
