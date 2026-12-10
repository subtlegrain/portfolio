import { AiProfile } from '@/components/studio/ai-profile'
import { CV_URL, EMAIL, GITHUB, LINKEDIN, NAME, ROLE } from '@/lib/profile'

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: NAME,
  jobTitle: ROLE,
  description: 'AI engineer and Python backend developer building LLM applications, retrieval systems and FastAPI services.',
  email: EMAIL,
  image: '/sudip-khatri.png',
  address: { '@type': 'PostalAddress', addressCountry: 'NP' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Tribhuvan University' },
  knowsAbout: ['Large language models', 'Retrieval-augmented generation', 'LangGraph', 'FastAPI', 'Python', 'PostgreSQL', 'pgvector'],
  sameAs: [LINKEDIN, GITHUB],
  subjectOf: { '@type': 'DigitalDocument', name: 'CV', url: CV_URL },
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AiProfile />
    </>
  )
}
