import type { Metadata } from 'next'
import { AskPageClient } from '@/components/ask/ask-page'
import { StudioFooter } from '@/components/studio/studio-footer'
import { StudioNav } from '@/components/studio/studio-nav'
import { getSiteUrl } from '@/lib/site'

const title = 'Chat with me'
const description = 'Chat with an AI version of Sudip Khatri about his AI engineering experience, projects and skills.'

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
            <h1>Chat with me</h1>
            <p>This is an AI version of me. Ask about my experience, projects and skills, and if it can’t answer, the real me reads every email.</p>
          </section>
          <AskPageClient />
        </main>
        <StudioFooter />
      </div>
    </div>
  )
}
