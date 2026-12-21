/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    // Older addresses go to the landing page. /work, /about and /contact are real pages now.
    return [
      ...['/ai', '/hotels', '/cafes', '/treks', '/pricing'].map((source) => ({ source, destination: '/', permanent: true })),
      ...['/ask', '/blog/:path*', '/prototype/:path*'].map((source) => ({ source, destination: '/', permanent: false })),
    ]
  },
  async rewrites() {
    // The site is static pages in public/site, each at a clean address.
    return {
      beforeFiles: [
        { source: '/', destination: '/site/index.html' },
        { source: '/work', destination: '/site/work.html' },
        { source: '/work/:slug', destination: '/site/work/:slug.html' },
        { source: '/about', destination: '/site/about.html' },
        { source: '/contact', destination: '/site/contact.html' },
      ],
    }
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
