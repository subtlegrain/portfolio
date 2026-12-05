import type { Metadata } from 'next'
import { AiProfile } from '@/components/studio/ai-profile'
import { getSiteUrl } from '@/lib/site'

const title = 'AI Engineer and Python Backend Developer'
const description =
  'Sudip Khatri: AI engineer and Python backend developer. LLM applications, RAG and FastAPI services. Former AI Engineering Intern at Fusemachines Nepal.'

export const metadata: Metadata = {
  title,
  description,
  ...(getSiteUrl() ? { alternates: { canonical: '/ai' } } : {}),
  openGraph: { type: 'profile', title: `${title} | Sudip Khatri`, description },
  twitter: { card: 'summary', title: `${title} | Sudip Khatri`, description },
}

export default function AiPage() {
  return <AiProfile />
}
