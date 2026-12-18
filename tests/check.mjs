import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { content, paths, base } from '../lib/content.js'
import { zones } from '../lib/hotspots.js'
const read = (f) => fs.readFileSync(f, 'utf8'),
  json = (f) => JSON.parse(read(f))
const hash = (f) => createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const raw = json('01_SOURCE_RESEARCH/original-content-inventory.json'),
  media = json('cms/media.json'),
  models = json('cms/models.json')
for (const [key, file] of Object.entries({
  services: 'services',
  projects: 'project',
  testimonials: 'testimonials',
  partners: 'partners',
})) {
  const data = json('01_SOURCE_RESEARCH/' + file + '-inventory.json')
  assert.deepEqual(raw[key], data.records || data.partners.map((x) => x.name))
}
assert.deepEqual(raw.contact, json('01_SOURCE_RESEARCH/contact-data.json').data)
assert.equal(media.filter((r) => r.legacy).length, 7)
let variants = 0
for (const r of media) {
  assert(r.width && r.height && r.altText.length === 2 && r.rightsStatus)
  assert.equal(hash(r.localPath), r.checksum)
  for (const v of r.variants) {
    assert.equal(hash('02_MEDIA_LIBRARY/selected/' + v.name), v.checksum)
    variants++
  }
}
for (const m of models) {
  assert.equal(hash('public/' + m.id + '.glb'), m.checksum)
  assert(m.triangles < 45000 && m.bytes < 2e6)
}
assert.equal(paths.length, 38)
for (const l of ['az', 'en']) {
  const d = content(l)
  assert.equal(d.services.filter((s) => s.status === 'needs-owner-input').length, 5)
  assert.equal(d.services.length, 18)
  assert.equal(d.projects.length, 11)
  for (const z of zones) assert(d.services.some((s) => s.id === z.serviceId))
  for (const [i, p] of d.projects.entries()) {
    assert(!p.scope && p.photos.length)
    assert.deepEqual(
      p.serviceIds.map((id) => raw.services.find((s) => s.id === id).title_az),
      raw.projects[i].services,
    )
  }
}
console.log(
  'PASS source diff, gaps, associations, claims, hashes',
  media.length,
  'assets,',
  variants,
  'variants,',
  models.length,
  'GLBs',
)
const host = process.env.QA_URL || 'http://127.0.0.1:3110'
const titles = new Set(),
  descriptions = new Set(),
  urls = new Set(),
  links = new Set()
const xml = await (await fetch(host + '/sitemap.xml')).text()
assert((await (await fetch(host + '/robots.txt')).text()).includes('Disallow: /'))
for (const l of ['az', 'en'])
  for (const p of paths) {
    const url = '/' + l + (p ? '/' + p : ''),
      res = await fetch(host + url, { redirect: 'manual' }),
      html = await res.text()
    assert.equal(res.status, 200, url)
    const title = html.match(/<title>(.*?)<\/title>/)?.[1],
      desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
    assert(title && desc && !titles.has(title) && !descriptions.has(desc), url + ' ' + desc)
    titles.add(title)
    descriptions.add(desc)
    urls.add(url)
    assert.equal((html.match(/<h1[> ]/g) || []).length, 1, url)
    assert(
      xml.includes('<loc>' + base + url + '</loc>') &&
        html.includes('rel="canonical" href="' + base + url + '"') &&
        html.includes('property="og:title"') &&
        html.includes('application/ld+json') &&
        html.includes('noindex') &&
        !html.includes('rel="alternate"'),
      url,
    )
    assert(!html.includes('ozaluminum.az/storage/') && !html.includes('A1 sinifli'), url)
    if (!p || p === 'about') {
      for (const r of raw.testimonials) {
        assert(html.includes(r.name))
        assert(html.includes(r.review_az.replaceAll('"', '&quot;')))
      }
      for (const logo of content(l).logos) assert(logo.src && html.includes(logo.src))
    }
    const body = html
      .replace(/<figure[^>]*lang="az"[^>]*>.*?<\/figure>/gs, '')
      .replace(/<script[^>]*>.*?<\/script>/gs, '')
      .replace(/<[^>]*>/g, ' ')
    if (l === 'en')
      assert(!/şəhər|işləri|layihə|əlaqə|fasad|alüminium|haqqımızda|göndər/i.test(body), url)
    for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g))
      if (href.startsWith('/')) links.add(href.split(/[?#]/)[0])
    for (const [, asset] of html.matchAll(/(?:src|srcSet|srcset)="(\/[^"]+)"/g))
      for (const entry of asset.split(', ')) {
        const file = entry.split(' ')[0]
        if (!file.startsWith('/_next')) assert(fs.existsSync('public' + file), file)
      }
  }
for (const href of links) assert(urls.has(href), href)
for (const row of read('05_WEBSITE_ARCHITECTURE/url-redirect-map.csv').trim().split(/\r?\n/).slice(1))
  for (const l of ['az', 'en']) {
    const [from, to] = row.replaceAll('/az/', '/' + l + '/').split(',')
    const r = await fetch(host + from, { redirect: 'manual' })
    assert.equal(r.status, 301)
    assert.equal(r.headers.get('location'), to)
    assert(urls.has(to))
  }
for (const url of ['/ru', '/az/privacy', '/en/projects/missing', '/api/content/services/unknown'])
  assert.equal((await fetch(host + url)).status, 404, url)
for (const path of ['projects', 'services', 'projects/grand-restaurant', 'technical-documents'])
  assert.equal((await fetch(host + '/api/content/' + path + '?locale=en')).status, 200)
console.log(
  'PASS',
  urls.size,
  'routes with unique metadata and H1, sitemap, noindex, links, localization scan, 58 direct 301s, 404s and public APIs',
)
