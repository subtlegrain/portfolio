import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/profile'

export function StudioFooter() {
  return (
    <footer className="foot">
      <span>Sudip Khatri, AI engineer, Nepal</span>
      <nav aria-label="Footer" className="foot-links">
        <a href="/#experience">Experience</a>
        <a href="/about">CGS case study</a>
        <a href="/ask">Chat with me</a>
        <a href={`mailto:${EMAIL}`}>Email</a>
        <a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
        <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a href={CV_URL} target="_blank" rel="noreferrer">CV</a>
      </nav>
      <span>© 2026</span>
    </footer>
  )
}
