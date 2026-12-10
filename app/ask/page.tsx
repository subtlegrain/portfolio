import type { Metadata } from 'next'
import { AskPageClient } from '@/components/ask/ask-page'
import { StudioFooter } from '@/components/studio/studio-footer'
import { StudioNav } from '@/components/studio/studio-nav'
import { getSiteUrl } from '@/lib/site'

const title = 'Ask about my work'
const description = 'Chat about my AI engineering experience, projects and skills. Answers come from this site and run in your browser.'

export const metadata: Metadata = {
  title,
  description,
  ...(getSiteUrl() ? { alternates: { canonical: '/ask' } } : {}),
  openGraph: { title: `${title} | Sudip Khatri`, description, url: '/ask', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: `${title} | Sudip Khatri`, description, images: ['/og.png'] },
}

export default function Page() {
  return (
    <div className="sk">
      <a className="skip" href="#main">Skip to content</a>
      <div className="sheet">
        <StudioNav />
        <main id="main">
          <section className="ask-page-hero">
            <h1>Ask about my work</h1>
            <p>Chat about my experience, projects and skills. It answers only from what’s on this site, and nothing you type leaves your browser.</p>
          </section>
          <AskPageClient />
        </main>
        <StudioFooter />
      </div>
    </div>
  )
}
