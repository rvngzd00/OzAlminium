import { preview, base } from '../lib/content'
export default function robots() {
  return {
    rules: { userAgent: '*', disallow: preview ? '/' : ['/api/', '/admin/'] },
    sitemap: base + '/sitemap.xml',
  }
}
