import { SiteFrame } from '@/components/studio/site-frame'

export default function NotFound() {
  return (
    <SiteFrame>
      <section className="wrap nf">
        <h1>404</h1>
        <p>Nothing here. The engine searched every passage and found no match, so it won’t guess.</p>
        <div className="actions">
          <a className="btn btn-blue" href="/" data-magnetic>Home <span className="arr">→</span></a>
          <a className="btn" href="/blog" data-magnetic>Read the blog</a>
        </div>
      </section>
    </SiteFrame>
  )
}
