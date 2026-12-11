import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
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
    <SiteFrame active="/blog">
      <article className="wrap">
        <header className="article-head">
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
          <div className="article-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.minutes} min read</span>
            <a href="/blog">All posts</a>
          </div>
        </header>
        <div className="article">
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          <aside className="aside" aria-label="In this post">
            <h2>In this post</h2>
            <ol>
              {post.headings.map((h) => (
                <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
              ))}
            </ol>
          </aside>
        </div>
      </article>
    </SiteFrame>
  )
}
