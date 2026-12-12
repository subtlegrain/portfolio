import type { Metadata } from 'next'
import { AskPageClient } from '@/components/ask/ask-page'
import { Ink } from '@/components/site/ink'
import { SiteFrame } from '@/components/studio/site-frame'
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
    <SiteFrame active="/ask">
      <section className="page-hero" data-blue-hero>
        <Ink />
        <div className="wrap">
          <h1>Ask about my work</h1>
          <p>It answers only from what’s on this site, shows how it ranked each answer, and nothing you type leaves your browser. <a className="ul" href="/work/ask" style={{ color: '#fff' }}>How it works</a></p>
        </div>
      </section>
      <div className="wrap band">
        <AskPageClient />
      </div>
    </SiteFrame>
  )
}
