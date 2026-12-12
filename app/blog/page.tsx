import type { Metadata } from 'next'
import { Ink } from '@/components/site/ink'
import { SiteFrame } from '@/components/studio/site-frame'
import { formatDate, getPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Notes on building reliable software and AI systems: the decisions, the bugs and the trade-offs.',
  alternates: { canonical: '/blog' },
}

const covers: Record<string, string> = { 'building-a-hotel-pms-for-nepal': '/blog/hotel-pms/01-rooms-board.png' }

export default function BlogPage() {
  const [first, ...rest] = getPosts()
  return (
    <SiteFrame active="/blog">
      <section className="page-hero" data-blue-hero>
        <Ink />
        <div className="wrap">
          <h1>Notes on building things that hold up</h1>
          <p>What I learn making software and AI systems reliable: the decisions, the bugs and the trade-offs, with the code.</p>
        </div>
      </section>
      <section className="wrap band">
        {first ? (
          <a className="post-feature rv" href={`/blog/${first.slug}`} data-cursor="Read">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {covers[first.slug] ? <img src={covers[first.slug]} alt="" width={1440} height={900} /> : null}
            <div>
              <span className="pill">Latest · {formatDate(first.date)}</span>
              <h2>{first.title}</h2>
              <p>{first.summary}</p>
              <span className="go-link">{first.minutes} min read <span className="arr">→</span></span>
            </div>
          </a>
        ) : null}
        {rest.length ? (
          <ul className="posts" style={{ marginTop: 48 }}>
            {rest.map((p) => (
              <li key={p.slug}>
                <a href={`/blog/${p.slug}`}>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <div><h3>{p.title}</h3><p>{p.summary}</p></div>
                  <span className="go">{p.minutes} min →</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </SiteFrame>
  )
}
