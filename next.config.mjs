import fs from 'node:fs'
import { isPresentation } from './lib/site-mode.js'
const publicRelease = process.env.SITE_MODE === 'public'
const presentation = isPresentation(process.env.NEXT_PUBLIC_SITE_MODE, publicRelease)

const legacy = fs
  .readFileSync('05_WEBSITE_ARCHITECTURE/url-redirect-map.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
export default {
  env: { NEXT_PUBLIC_RELEASE_APPROVED: String(publicRelease) },
  async rewrites() {
    const base = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL
    if (presentation || !base) return []
    const remote = new URL(base)
    if (
      !['https:', 'http:'].includes(remote.protocol) ||
      remote.username ||
      remote.password ||
      remote.pathname !== '/' ||
      remote.search ||
      remote.hash
    )
      throw Error('API_BASE_URL must be an HTTP(S) origin without credentials or a path')
    return {
      beforeFiles: ['/api/inquiries', '/api/reviews', '/api/content/:path*'].map((source) => ({
        source,
        destination: remote.origin + source,
      })),
    }
  },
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
