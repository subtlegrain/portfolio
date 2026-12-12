// Social cards need absolute image URLs. public/home/index.html ships with "/og.png";
// when NEXT_PUBLIC_SITE_URL is set (as on Vercel), this rewrites it to the full address before `next build`.
import { readFileSync, writeFileSync } from 'node:fs'

const file = new URL('../public/home/index.html', import.meta.url)
const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
let origin = null
try { if (raw) origin = new URL(raw).origin } catch { origin = null }
if (!origin) { console.log('stamp-home: NEXT_PUBLIC_SITE_URL not set, leaving relative image URLs'); process.exit(0) }
const html = readFileSync(file, 'utf8')
const out = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")\/og\.png"/g, `$1${origin}/og.png"`)
  .replace(/(<meta property="og:type" content="website">)(?!<meta property="og:url")/, `$1<meta property="og:url" content="${origin}/">`)
writeFileSync(file, out)
console.log(`stamp-home: social image URLs now use ${origin}`)
