import type { MetadataRoute } from 'next'
import { getPosts } from '@/lib/blog'
import { absoluteSiteUrl } from '@/lib/site'

const routes: { path: string; priority: number }[] = [
  { path: '/', priority: 1 },
  { path: '/about', priority: 0.8 },
  { path: '/work/hotel-pms', priority: 0.9 },
  { path: '/work/ask', priority: 0.9 },
  { path: '/blog', priority: 0.8 },
  { path: '/ask', priority: 0.6 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  if (!absoluteSiteUrl('/')) return []
  const posts = getPosts().map((p) => ({ path: `/blog/${p.slug}`, priority: 0.7 }))
  return [...routes, ...posts].map(({ path, priority }) => ({
    url: absoluteSiteUrl(path) as string,
    changeFrequency: 'monthly',
    priority,
  }))
}
