import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Ink } from '@/components/site/ink'
import { SiteFrame } from '@/components/studio/site-frame'
import { formatDate, getPost, getPosts } from '@/lib/blog'

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article', title: post.title, description: post.summary, publishedTime: post.date },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug)
  if (!post) notFound()
  return (
    <SiteFrame active="/blog" progress>
      <section className="page-hero" data-blue-hero>
        <Ink />
        <div className="wrap">
          <p className="crumbs"><a className="ul" href="/blog">Blog</a><span aria-hidden="true">/</span><span>{formatDate(post.date)}</span></p>
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
          <div className="article-meta"><span>{post.minutes} min read</span><span>{post.headings.length} sections</span></div>
        </div>
      </section>
      <article className="wrap article-wrap">
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        <aside className="toc" aria-label="In this post">
          <h2>In this post</h2>
          <ol>
            {post.headings.map((h) => (
              <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
            ))}
          </ol>
          <a className="btn btn-blue" href="/work/hotel-pms" style={{ marginTop: 16, justifySelf: 'start' }}>See the project <span className="arr">→</span></a>
        </aside>
      </article>
    </SiteFrame>
  )
}
