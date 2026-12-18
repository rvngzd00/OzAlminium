import fs from 'node:fs'
const legacy = fs
  .readFileSync('05_WEBSITE_ARCHITECTURE/url-redirect-map.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
export default {
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ['pg', 'sharp'],
  async redirects() {
    return [
      { source: '/', destination: '/az', statusCode: 307 },
      ...legacy.flatMap((row) =>
        ['az', 'en'].map((l) => {
          const [source, destination] = row.replaceAll('/az/', '/' + l + '/').split(',')
          return { source, destination, statusCode: 301 }
        }),
      ),
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(process.env.SITE_MODE === 'public'
            ? []
            : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
        ],
      },
    ]
  },
}
