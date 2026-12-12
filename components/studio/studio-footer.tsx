import Link from 'next/link'
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'

export function StudioFooter() {
  return (
    <footer className="foot wrap">
      <span>© 2026 Sudip Khatri. Made with Next.js; the chat runs in your browser.</span>
      <nav aria-label="Footer">
        <Link className="ul" href="/work/hotel-pms">Hotel PMS</Link>
        <Link className="ul" href="/work/ask">Ask engine</Link>
        <Link className="ul" href="/about">CGS</Link>
        <Link className="ul" href="/blog">Blog</Link>
        <a className="ul" href={`mailto:${EMAIL}`}>Email</a>
        <a className="ul" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className="ul" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a className="ul" href={CV_URL} target="_blank" rel="noreferrer">CV</a>
      </nav>
    </footer>
  )
}
