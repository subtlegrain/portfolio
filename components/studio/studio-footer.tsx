import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'

export function StudioFooter() {
  return (
    <footer className="foot wrap">
      <span>© 2026 Sudip Khatri. Made with Next.js; the chat runs in your browser.</span>
      <nav aria-label="Footer">
        <a className="ul" href="/work/hotel-pms">Hotel PMS</a>
        <a className="ul" href="/work/ask">Ask engine</a>
        <a className="ul" href="/about">CGS</a>
        <a className="ul" href="/blog">Blog</a>
        <a className="ul" href={`mailto:${EMAIL}`}>Email</a>
        <a className="ul" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className="ul" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a className="ul" href={CV_URL} target="_blank" rel="noreferrer">CV</a>
      </nav>
    </footer>
  )
}
