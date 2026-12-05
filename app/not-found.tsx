import { Sparkle } from '@/components/studio/sparkle'
import { StudioFooter } from '@/components/studio/studio-footer'
import { StudioNav } from '@/components/studio/studio-nav'

export default function NotFound() {
  return (
    <div className="sk">
      <div className="sheet">
        <StudioNav cta={{ href: '/#contact', label: 'Get a free demo' }} />
        <main id="main" className="nf">
          <Sparkle size={56} color="#ffb35c" className="spin" />
          <h1>This page doesn’t exist</h1>
          <p>The link may be old, or there may be a typo in the address.</p>
          <div className="about-actions center">
            <a className="btn btn-pop btn-yellow" href="/">Go to the home page</a>
            <a className="btn btn-pop" href="/work/mount-sky">See my work</a>
          </div>
        </main>
        <StudioFooter />
      </div>
    </div>
  )
}
