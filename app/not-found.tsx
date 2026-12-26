const petals = [0, 72, 144, 216, 288]

export default function NotFound() {
  return (
    <main className="nf">
      <style>{`
        @font-face{font-family:Anek;src:url(/site/fonts/anek-latin.woff2) format("woff2");font-weight:100 800;font-stretch:75% 125%}
        body{margin:0;background:#b3193b;color:#fff1dc;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif}
        .nf{min-height:100svh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:30px;padding:clamp(24px,5vw,64px)}
        .nf .n{display:flex;align-items:center;justify-content:center;font:800 min(46vw,72svh)/.72 Anek,sans-serif;letter-spacing:-.04em}
        .nf svg{width:.78em;height:.78em;fill:#ff8fa6;overflow:visible;animation:turn 40s linear infinite}
        .nf h1{font:800 clamp(34px,5vw,80px)/.9 Anek,sans-serif;letter-spacing:-.03em;margin:0 0 14px}
        .nf p{margin:0 0 22px;font-size:19px;line-height:1.45;max-width:40ch}
        .nf a{display:inline-flex;align-items:center;min-height:50px;padding:0 24px;border-radius:25px;background:#fff1dc;color:#8c0f2b;font-weight:600;text-decoration:none;margin-right:10px}
        @keyframes turn{to{transform:rotate(360deg)}}
        @media (prefers-reduced-motion:reduce){.nf svg{animation:none}}
      `}</style>
      <div className="n" aria-hidden="true">
        4
        <svg viewBox="-50 -50 100 100">
          {petals.map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0-4C-20-14-22-42-6-46Q0-41 6-46C22-42 20-14 0-4Z" />
          ))}
          <circle r="9" fill="#8c0f2b" />
        </svg>
        4
      </div>
      <div>
        <h1>Nothing grows here.</h1>
        <p>The link may be old, or there may be a typo in the address.</p>
        <a href="/">Go home</a>
        <a href="/work">See the work</a>
      </div>
    </main>
  )
}
