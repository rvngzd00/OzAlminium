import sharp from 'sharp'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
const files = JSON.parse(fs.readFileSync('reports/retrieval.json')).filter((r) => r.localPath)
const dir = '02_MEDIA_LIBRARY/selected'
fs.mkdirSync('.private', { recursive: true })
const layers = []
for (const [i, r] of files.entries()) {
  const b = fs.readFileSync(r.localPath)
  if (createHash('sha256').update(b).digest('hex') !== r.checksum) throw Error(r.id)
  const { width, height, format } = await sharp(b).metadata()
  Object.assign(r, { width, height, format })
  const left = (i % 5) * 250,
    top = Math.floor(i / 5) * 164
  layers.push(
    {
      input: await sharp(b).resize(248, 138, { fit: 'contain', background: '#eee' }).png().toBuffer(),
      left,
      top,
    },
    {
      input: Buffer.from(
        `<svg width="250" height="25"><text x="4" y="16" font-family="Helvetica" font-size="12">${r.id} ${width}×${height}</text></svg>`,
      ),
      left,
      top: top + 138,
    },
  )
}
await sharp({
  create: { width: 1250, height: Math.ceil(files.length / 5) * 164, channels: 3, background: '#fff' },
})
  .composite(layers)
  .jpeg()
  .toFile('.private/sheet.jpg')
for (const r of files) {
  r.variants = []
  if (['reviewer', 'partner', 'brand', 'gallery', 'other'].includes(r.entity)) continue
  for (const w of [480, 960, 1600].filter((w, i, a) => !i || a[i - 1] < r.width)) {
    const width = Math.min(w, r.width)
    for (const format of ['webp', 'avif']) {
      const name = r.id + '-' + width + '.' + format,
        path = dir + '/' + name
      if (!fs.existsSync(path))
        await sharp(r.localPath)
          .rotate()
          .resize(width)
          [format]({ quality: format === 'webp' ? 86 : 68, effort: 3 })
          .toFile(path)
      const b = fs.readFileSync(path)
      r.variants.push({
        name,
        width,
        size: b.length,
        checksum: createHash('sha256').update(b).digest('hex'),
      })
    }
  }
}
import { captions } from '../cms/alts.js'
for (const r of files) {
  const n = r.id.split('-').at(-1)
  r.altText =
    captions[n] ||
    {
      reviewer: ['Seymur Aliyev', 'Seymur Aliyev'],
      brand: ['ÖZALUMINUM', 'ÖZALUMINUM'],
      other: ['İnteryer', 'Interior'],
      partner: ['Tərəfdaş nişanı', 'Partner mark'],
      gallery: ['Şourum', 'Showroom'],
    }[r.entity]
  r.associationStatus = r.entity === 'aluminium-sheets' ? 'quarantine' : 'source-page-only'
}
const localPath = '02_MEDIA_LIBRARY/generated-concept-visuals/ozaluminum-hero-concept.png'
const b = fs.readFileSync(localPath)
const art = {
  id: 'concept',
  entity: 'hero',
  sourceUrl: null,
  originalFilename: localPath.split('/').at(-1),
  localPath,
  width: 1672,
  height: 941,
  format: 'png',
  checksum: createHash('sha256').update(b).digest('hex'),
  fileSize: b.length,
  isGeneratedConcept: true,
  rightsStatus: 'mockup-only',
  altText: [
    'Şüşə və alüminium fasadlı binanın konsept vizualı',
    'Concept rendering of a glass and aluminium façade',
  ],
  variants: [],
}
for (const width of [720, 880, 1200, 1672])
  for (const format of ['webp', 'avif']) {
    const name = 'concept-' + width + '.' + format
    const data = await sharp(b)
      .resize(width)
      [format]({ quality: width < 1000 ? 60 : 76 })
      .toBuffer()
    fs.writeFileSync(dir + '/' + name, data)
    art.variants.push({
      width,
      name,
      size: data.length,
      checksum: createHash('sha256').update(data).digest('hex'),
    })
  }
files.push(art)
fs.writeFileSync('cms/media.json', JSON.stringify(files, null, 2))

await import('./showroom.mjs')
