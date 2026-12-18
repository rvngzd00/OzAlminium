// Derive preview media from the original archive. prepare.mjs applies the same
// rights checks to these as to all project photography.
import sharp from 'sharp'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
const media = JSON.parse(fs.readFileSync('cms/media.json'))
const hash = (b) => createHash('sha256').update(b).digest('hex')
for (const r of media) {
  const logo = r.entity === 'partner'
  if (!logo && !['reviewer', 'gallery', 'other'].includes(r.entity)) continue
  const original = fs.readFileSync(r.localPath)
  if (hash(original) !== r.checksum) throw Error(r.id)
  const file = logo
    ? await sharp(original).flatten({ background: 'white' }).trim({ threshold: 18 }).png().toBuffer()
    : original
  r.variants = []
  for (const width of logo ? [360] : r.entity === 'reviewer' ? [128] : [480, 960, 1600]) {
    const { data, info } = await sharp(file)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 86, lossless: logo })
      .toBuffer({ resolveWithObject: true })
    const name = r.id + '-' + info.width + '.webp'
    fs.writeFileSync('02_MEDIA_LIBRARY/selected/' + name, data)
    r.variants.push({ width: info.width, name, size: data.length, checksum: hash(data) })
    if (logo) console.log(name, info.height)
    if (info.width < width || info.width === r.width) break
  }
}
fs.writeFileSync('cms/media.json', JSON.stringify(media, null, 2))
