import type { MetadataRoute } from 'next'
import { absoluteSiteUrl } from '@/lib/site'

const routes: { path: string; priority: number }[] = [
  { path: '/', priority: 1 },
  { path: '/hotels', priority: 0.9 },
  { path: '/cafes', priority: 0.9 },
  { path: '/treks', priority: 0.9 },
  { path: '/pricing', priority: 0.9 },
  { path: '/work/mount-sky', priority: 0.8 },
  { path: '/ai', priority: 0.6 },
  { path: '/about', priority: 0.5 },
  { path: '/ask', priority: 0.5 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  if (!absoluteSiteUrl('/')) return []
  return routes.map(({ path, priority }) => ({
    url: absoluteSiteUrl(path) as string,
    changeFrequency: 'monthly',
    priority,
  }))
}
