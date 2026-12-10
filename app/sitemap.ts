import type { MetadataRoute } from 'next'
import { absoluteSiteUrl } from '@/lib/site'

const routes: { path: string; priority: number }[] = [
  { path: '/', priority: 1 },
  { path: '/about', priority: 0.8 },
  { path: '/ask', priority: 0.6 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  if (!absoluteSiteUrl('/')) return []
  return routes.map(({ path, priority }) => ({
    url: absoluteSiteUrl(path) as string,
    changeFrequency: 'monthly',
    priority,
  }))
}
