import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'

export function StudioFooter() {
  return (
    <footer className="foot wrap">
      <span>Sudip Khatri, AI engineer in Kathmandu</span>
      <nav aria-label="Footer">
        <a href="/blog">Blog</a>
        <a href="/about">CGS case study</a>
        <a href="/ask">Ask</a>
        <a href={`mailto:${EMAIL}`}>Email</a>
        <a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
        <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a href={CV_URL} target="_blank" rel="noreferrer">CV</a>
      </nav>
    </footer>
  )
}
