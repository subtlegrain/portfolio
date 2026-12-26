import type { MetadataRoute } from 'next'
import { absoluteSiteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/work', '/about', '/contact', '/work/content-generation-system', '/work/hotel-pms', '/work/socraticrag', '/work/bank-agents', '/work/rag-support-agent', '/work/dotrules', '/work/dotmcp', '/work/lsm-engine', '/work/hybrid-search', '/work/llm-gateway', '/work/agent-sandbox', '/work/agent-evals', '/work/llm-from-scratch']
  return paths.flatMap((path) => {
    const url = absoluteSiteUrl(path)
    return url ? [{ url, changeFrequency: 'monthly' as const, priority: path === '/' ? 1 : 0.7 }] : []
  })
}
