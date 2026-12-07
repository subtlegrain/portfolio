import type { Metadata } from 'next'
import { AskPageClient } from '@/components/ask/ask-page'
import { PageShell } from '@/components/studio/page-shell'
import { getSiteUrl } from '@/lib/site'

const title = 'Ask a question'
const description = 'Ask about website prices, timelines and what’s included, or about my AI engineering experience. Answers come from this site, in your browser.'

export const metadata: Metadata = {
  title,
  description,
  ...(getSiteUrl() ? { alternates: { canonical: '/ask' } } : {}),
  openGraph: { title: `${title} | Sudip Khatri`, description, url: '/ask', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: `${title} | Sudip Khatri`, description, images: ['/og.png'] },
}

export default function Page() {
  return (
    <PageShell active="/ask" crumbs={[{ href: '/', label: 'Home' }, { label: 'Ask a question' }]}>
      <section className="ask-page-hero">
        <h1>Ask me anything about my work</h1>
        <p>Prices, timelines, what a site for your business includes, or my AI engineering experience. Type in English, romanised Nepali or नेपाली. Answers come from this site, and nothing you type leaves your browser.</p>
      </section>
      <AskPageClient />
    </PageShell>
  )
}
