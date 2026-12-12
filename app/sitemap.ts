import type { MetadataRoute } from 'next'
import { absoluteSiteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const home = absoluteSiteUrl('/')
  return home ? [{ url: home, changeFrequency: 'monthly', priority: 1 }] : []
}
