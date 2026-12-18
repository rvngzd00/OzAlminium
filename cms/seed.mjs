import pg from 'pg'
import fs from 'node:fs'
import { content } from '../lib/content.js'
import raw from '../01_SOURCE_RESEARCH/original-content-inventory.json' with { type: 'json' }
import media from './media.json' with { type: 'json' }
import models from './models.json' with { type: 'json' }
if (!process.env.DATABASE_URL && !process.env.OZ_LOCAL_DB) throw Error('Provide an isolated database')
const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
const az = content('az')
const collection = {
  services: raw.services.map((s, i) => [
    s.id,
    {
      ...s,
      sourceTitle: s.title_az,
      sourceDescription: s.description_az,
      sourceUrl: s.source_url,
      relatedProjectIds: az.projects.filter((p) => p.serviceIds.includes(s.id)).map((p) => p.id),
      gallery: az.services[i].photos.map((p) => p.id),
      claims: s.features_az.map((text) => ({
        text,
        sourceDocument: s.source_url,
        approver: null,
        approvedDate: null,
      })),
    },
    az.services[i].status,
  ]),
  projects: raw.projects.map((p, i) => [
    p.id,
    {
      ...p,
      sourceUrl: p.source_url,
      projectContext: p.description_az,
      ozaluminumScope: null,
      locationText: p.address_az,
      serviceIds: az.projects[i].serviceIds,
      gallery: az.projects[i].photos.map((p) => p.id),
      completionDate: null,
    },
    'needs-owner-input',
  ]),
  partners: raw.partners.map((name, i) => [
    'partner-' + i,
    {
      name,
      logoAssetId: media.filter((m) => m.entity === 'partner')[i].id,
      displayOrder: i,
      usagePermissionStatus: 'pending',
      website: null,
    },
  ]),
  testimonials: raw.testimonials.map((r, i) => [
    'testimonial-' + i,
    {
      ...r,
      quote: r.review_az,
      roleCompany: r.role_company,
      rating: r.rating_stars,
      consentStatus: 'pending',
      moderationStatus: 'pending',
      locale: 'az',
      imageAssetId: r.image_visible ? 'reviewer-47' : null,
    },
  ]),
  media: media.map((m) => [m.id, m, m.rightsStatus]),
  models: models.map((m) => [m.id, m, m.status]),
  locations: ['office', 'showroom'].map((id, i) => [
    id,
    {
      ...raw.contact[id + '_address'],
      phone: az.phones,
      email: az.email,
      latitude: null,
      longitude: null,
      openingHours: null,
      mapVerifiedAt: null,
      sourceUrl: raw.primary_source + (i ? '' : '/contact'),
    },
  ]),
  site_settings: [
    [
      'source',
      { statistics: raw.statistics, advantages: raw.advantages, contact: raw.contact, approved: false },
    ],
    ['release', { hero: null, statistics: [], finishes: [], assembly: null }],
  ],
  redirects: fs
    .readFileSync('05_WEBSITE_ARCHITECTURE/url-redirect-map.csv', 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .flatMap((line) =>
      ['az', 'en'].map((l) => {
        const [from, to] = line.replaceAll('/az/', '/' + l + '/').split(',')
        return [from, { from, to, status: 301 }]
      }),
    ),
  translations: ['az', 'en'].flatMap((l) => {
    const d = content(l)
    return [...d.services, ...d.projects].map(({ photos, ...r }) => [
      l + '/' + r.id,
      { ...r, locale: l },
      l === 'en' ? 'translation-pending' : r.status || 'draft',
    ])
  }),
}
try {
  await db.query('begin')
  await db.query(fs.readFileSync('cms/schema.sql', 'utf8'))
  for (const [name, rows] of Object.entries(collection)) {
    await db.query(
      `CREATE TABLE IF NOT EXISTS ${name}(id text PRIMARY KEY,source jsonb NOT NULL,draft jsonb,approved jsonb,status text NOT NULL,approved_by text,approved_at date,imported_at timestamptz DEFAULT now(),CHECK(status!='published' OR (approved IS NOT NULL AND approved_by IS NOT NULL AND approved_at IS NOT NULL)))`,
    )
    for (const [id, data, status = 'draft'] of rows)
      await db.query(
        `INSERT INTO ${name}(id,source,draft,status) VALUES($1,$2,$3,$4) ON CONFLICT(id) DO NOTHING`,
        [id, { sourceLocale: 'az', sourceUrl: raw.primary_source, ...data }, data, status],
      )
    if (name !== 'redirects') {
      await db.query(
        `INSERT INTO editorial_drafts(id,body) SELECT $1||id,draft FROM ${name} ON CONFLICT DO NOTHING`,
        [name + ':'],
      )
      await db.query(`INSERT INTO publications(id) SELECT $1||id FROM ${name} ON CONFLICT DO NOTHING`, [
        name + ':',
      ])
    }
    console.log(name, rows.length)
  }
  await db.query('commit')
} finally {
  await db.end()
}
