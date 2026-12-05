import type { Metadata } from 'next'
import { IndustryPage } from '@/components/studio/industry-page'
import { industries } from '@/lib/industries'
import { getSiteUrl } from '@/lib/site'

const d = industries.hotels

export const metadata: Metadata = {
  title: d.metaTitle,
  description: d.metaDescription,
  ...(getSiteUrl() ? { alternates: { canonical: d.path } } : {}),
  openGraph: { title: `${d.metaTitle} | Sudip Khatri`, description: d.metaDescription, url: d.path, images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: `${d.metaTitle} | Sudip Khatri`, description: d.metaDescription, images: ['/og.png'] },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      name: d.metaTitle,
      description: d.metaDescription,
      serviceType: 'Website design and development',
      areaServed: { '@type': 'City', name: 'Pokhara' },
      provider: { '@type': 'Person', name: 'Sudip Khatri' },
      offers: { '@type': 'Offer', priceCurrency: 'NPR', price: d.plan.price.replace(/[^0-9]/g, '') },
    },
    {
      '@type': 'FAQPage',
      mainEntity: d.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <IndustryPage d={d} />
    </>
  )
}
