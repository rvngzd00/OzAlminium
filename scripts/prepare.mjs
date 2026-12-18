import fs from 'node:fs'
import { createHash } from 'node:crypto'
import env from '@next/env'
env.loadEnvConfig(process.cwd(), process.env.npm_lifecycle_event === 'predev')
const preview = process.env.SITE_MODE !== 'public'
const media = JSON.parse(fs.readFileSync('cms/media.json'))
const dir = 'public/visuals'
if (!preview) {
  const snapshot = JSON.parse(fs.readFileSync('cms/release.json'))
  const { services, projects } = JSON.parse(
    fs.readFileSync('01_SOURCE_RESEARCH/original-content-inventory.json'),
  )
  if (
    !snapshot.reviewedBy ||
    !snapshot.approvedAt ||
    !media.some(
      (r) =>
        r.id === snapshot.hero &&
        !r.isGeneratedConcept &&
        r.rightsStatus === 'cleared' &&
        r.variants.length,
    )
  )
    throw Error('Missing reviewed AZ/EN release or approved hero')
  for (const item of [...services, ...projects]) {
    for (const locale of ['az', 'en']) {
      const r = snapshot.records[locale + '/' + item.id]
      if (
        !r?.title ||
        (item.title_az && !r.description) ||
        (item.name && item.description_az && !r.projectContext)
      )
        throw Error('Incomplete approved ' + locale + ' copy for ' + item.id)
    }
    if (
      item.name &&
      !media.some((m) => m.entity === item.id && m.rightsStatus === 'cleared' && m.variants.length)
    )
      throw Error('Missing approved gallery for ' + item.id)
  }
  for (const v of ['NEXT_PUBLIC_SITE_URL', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY'])
    if (!process.env[v]) throw Error('Missing ' + v)
}
fs.mkdirSync(dir, { recursive: true })
const publish = new Set()
for (const r of media)
  if (
    r.associationStatus !== 'quarantine' &&
    (preview || (r.rightsStatus === 'cleared' && !r.isGeneratedConcept))
  )
    for (const v of r.variants) {
      const data = fs.readFileSync('02_MEDIA_LIBRARY/selected/' + v.name)
      if (createHash('sha256').update(data).digest('hex') !== v.checksum) throw Error(v.name)
      publish.add(v.name)
      fs.writeFileSync(dir + '/' + v.name, data)
    }
for (const f of fs.readdirSync(dir))
  if (!publish.has(f) && media.some((m) => m.variants.some((v) => v.name === f)))
    fs.unlinkSync(dir + '/' + f)
