import { SiteFrame } from '@/components/studio/site-frame'

export default function NotFound() {
  return (
    <SiteFrame>
      <section className="wrap nf">
        <h1>This page doesn’t exist</h1>
        <p>The link may be old, or there may be a typo in the address.</p>
        <div className="actions">
          <a className="btn btn-solid" href="/">Go to the home page</a>
          <a className="btn" href="/blog">Read the blog</a>
        </div>
      </section>
    </SiteFrame>
  )
}
