/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    // The old website-studio pages now point to the AI engineering profile.
    return [
      { source: '/work/cgs', destination: '/about', permanent: false },
      // Old studio-era pages; the current /work pages are hotel-pms and ask.
      ...['/ai', '/hotels', '/cafes', '/treks', '/pricing', '/work/:slug((?!hotel-pms$|ask$|cgs$).*)'].map((source) => ({ source, destination: '/', permanent: true })),
    ]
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
