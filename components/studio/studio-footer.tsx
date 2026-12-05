import { CV_URL, EMAIL, GITHUB, LINKEDIN } from '@/lib/studio'

export function StudioFooter() {
  return (
    <footer className="foot">
      <span>Sudip Khatri, web design and development, Pokhara</span>
      <nav aria-label="Footer" className="foot-links">
        <a href="/">Websites</a>
        <a href="/ai">AI engineering</a>
        <a href="/about">CGS case study</a>
        <a href={`mailto:${EMAIL}`}>Email</a>
        <a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
        <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a href={CV_URL} target="_blank" rel="noreferrer">CV</a>
      </nav>
      <span>© 2026</span>
    </footer>
  )
}
