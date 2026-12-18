// Reviewed content only. Run manually after Directus review, before rebuilding.
import pg from 'pg'
import fs from 'node:fs'
import { paths } from '../lib/content.js'
const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
if (!process.env.DATABASE_URL && !process.env.OZ_LOCAL_DB) throw Error('Database required')
await db.connect()
try {
  const published = async (table) =>
    (
      await db.query(
        `select substr(id,length($1)+1) as id,approved,approved_by,approved_at from publications where starts_with(id,$1) and status='published'`,
        [table + ':'],
      )
    ).rows
  const settings = (await published('site_settings')).find((r) => r.id === 'release')
  if (!settings) throw Error('Missing reviewed release')
  const out = {
    finishes: [],
    statistics: [],
    assembly: null,
    ...settings.approved,
    approvedAt: settings.approved_at,
    reviewedBy: settings.approved_by,
    records: {},
    testimonials: [],
    documents: [],
  }
  for (const row of await published('translations')) out.records[row.id] = row.approved
  for (const l of ['az', 'en'])
    for (const path of paths.filter((p) => /^(solutions|projects)\//.test(p))) {
      const id = l + '/' + path.split('/')[1]
      if (!out.records[id]?.title) throw Error('Missing reviewed translation ' + id)
    }
  for (const r of await published('testimonials'))
    if (r.approved.consent) out.testimonials.push({ ...r.approved, id: r.id, approvedBy: r.approved_by })
  const partners = await published('partners')
  if (partners.length === 10)
    out.partners = partners
      .sort((a, b) => a.approved.displayOrder - b.approved.displayOrder)
      .map((p) => p.approved.name)
  const locations = await published('locations')
  if (locations.length === 2) {
    out.locations = {}
    for (const l of ['az', 'en'])
      out.locations[l] = ['office', 'showroom'].map(
        (id) => locations.find((r) => r.id === id).approved[l],
      )
  }
  const media = JSON.parse(fs.readFileSync('cms/media.json'))
  for (const m of media) if (!m.isGeneratedConcept) m.rightsStatus = 'pending'
  for (const r of await published('media')) {
    const file = media.find((m) => m.id === r.id)
    if (
      file &&
      !file.isGeneratedConcept &&
      r.approved.checksum === file.checksum &&
      r.approved.rightsStatus === 'cleared'
    )
      Object.assign(file, {
        rightsStatus: 'cleared',
        altText: r.approved.altText,
        approvedBy: r.approved_by,
        approvedAt: r.approved_at,
      })
  }
  for (const doc of (await db.query("SELECT * FROM technical_documents WHERE status='published'"))
    .rows) {
    if (
      !/^[a-z0-9._-]+\.pdf$/i.test(doc.file_asset_id) ||
      !fs.existsSync('public/docs/' + doc.file_asset_id)
    )
      throw Error('Missing approved PDF')
    out.documents.push({
      ...doc,
      approvedBy: doc.approved_by,
      approvedAt: doc.approved_at,
      publishedAt: doc.published_at,
      serviceId: doc.service_id,
      path: '/docs/' + doc.file_asset_id,
    })
  }
  if (
    out.locations &&
    !Object.values(out.locations)
      .flat()
      .every((r) => r?.label && r?.address)
  )
    throw Error('Provide localized locations')
  fs.writeFileSync('cms/media.json', JSON.stringify(media, null, 2))
  fs.writeFileSync('cms/release.json', JSON.stringify(out, null, 2))
} finally {
  await db.end()
}
