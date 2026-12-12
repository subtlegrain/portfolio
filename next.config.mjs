/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    // Every older page now lives inside the home page (case studies, the Ask agent).
    return [
      ...['/ai', '/hotels', '/cafes', '/treks', '/pricing'].map((source) => ({ source, destination: '/', permanent: true })),
      ...['/about', '/ask', '/work/:path*', '/blog/:path*', '/prototype/:path*'].map((source) => ({ source, destination: '/', permanent: false })),
    ]
  },
  async rewrites() {
    // The home page is a single static document in public/home (design, covers and the compiled Ask engine).
    return { beforeFiles: [{ source: '/', destination: '/home/index.html' }] }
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
