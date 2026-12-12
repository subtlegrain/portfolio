export default function NotFound() {
  return (
    <main className="nf">
      <style>{`
        body{margin:0;background:#e8e7e3;color:#171614;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif}
        .nf{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:18px}
        .nf .wm{font-weight:800;font-size:28px;letter-spacing:-.02em}.nf .wm i{font-style:normal;color:#ff3b1f}
        .nf h1{font-size:clamp(44px,9vw,110px);line-height:.9;margin:0;text-transform:uppercase;letter-spacing:-.02em}
        .nf p{color:#85827a;margin:0;max-width:36ch;line-height:1.5}
        .nf a.cap{display:inline-flex;align-items:center;gap:12px;background:#0b0b0a;color:#ece8df;border-radius:999px;padding:6px 22px 6px 6px;font-weight:500;text-decoration:none;margin-top:10px}
        .nf a.cap span{width:40px;height:40px;border-radius:50%;background:#ece8df;color:#0b0b0a;display:grid;place-items:center;font-size:18px}
      `}</style>
      <span className="wm">sudip<i>.</i></span>
      <h1>Page not found</h1>
      <p>The link may be old, or there may be a typo in the address.</p>
      <a className="cap" href="/"><span aria-hidden="true">←</span>Back to the home page</a>
    </main>
  )
}
