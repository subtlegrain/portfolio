import type { Metadata } from 'next'
import { SiteFrame } from '@/components/studio/site-frame'
import { formatDate, getPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Notes on building reliable software and AI systems.',
  alternates: { canonical: '/blog' },
}

export default function BlogPage() {
  const posts = getPosts()
  return (
    <SiteFrame active="/blog">
      <section className="wrap page-head">
        <h1>Notes on building things that hold up</h1>
        <p>What I learn making software and AI systems reliable: the decisions, the bugs and the trade-offs.</p>
      </section>
      <section className="wrap" style={{ paddingBottom: 'clamp(48px, 6vw, 96px)' }}>
        <ul className="posts">
          {posts.map((p) => (
            <li key={p.slug}>
              <a href={`/blog/${p.slug}`}>
                <time dateTime={p.date}>{formatDate(p.date)}</time>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.summary}</p>
                </div>
                <span className="go">{p.minutes} min read</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </SiteFrame>
  )
}
