import { StudioHome } from '@/components/studio/studio-home'
import { EMAIL } from '@/lib/studio'

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Sudip Khatri, web design and development',
  description:
    'Websites for cafés, hotels, bakeries and trek agencies in Pokhara, connected to WhatsApp, Google Maps and booking sites.',
  areaServed: { '@type': 'City', name: 'Pokhara' },
  address: { '@type': 'PostalAddress', addressLocality: 'Pokhara', addressCountry: 'NP' },
  email: EMAIL,
  image: '/sudip-khatri.png',
  founder: { '@type': 'Person', name: 'Sudip Khatri' },
  priceRange: 'Rs 12,000 to Rs 45,000',
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StudioHome />
    </>
  )
}
