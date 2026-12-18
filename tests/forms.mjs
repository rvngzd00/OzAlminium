import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import pg from 'pg'
import sharp from 'sharp'
import { randomUUID } from 'node:crypto'
assert(
  !process.env.DATABASE_URL && !process.env.TURNSTILE_SECRET_KEY,
  'Tests require isolated local storage',
)
const root = await fs.mkdtemp(os.tmpdir() + '/ozal-')
Object.assign(process.env, {
  NODE_ENV: 'development',
  PRIVATE_STORAGE_DIR: root,
  TRUSTED_IP_HEADER: 'x-test',
})
const { submit, disconnect } = await import('../lib/submissions.js')
const db = process.env.OZ_LOCAL_DB ? new pg.Client() : null
await db?.connect()
const contact = {
  kind: 'contact',
  name: 'QA Example',
  email: 'qa@example.com',
  phone: '+1 202 555 0111',
  message: 'Test only',
  locale: 'en',
  consent: 'yes',
}
const project = {
  ...contact,
  kind: 'project',
  location: 'QA',
  serviceIds: 'acp-works',
  dimensions: '10',
  projectType: '2',
}
const review = {
  kind: 'review',
  name: 'QA Reviewer',
  review: 'For local test only',
  rating: '4',
  locale: 'az',
  consent: 'yes',
}
const jpeg = await sharp({ create: { width: 24, height: 24, channels: 3, background: 'red' } })
  .jpeg()
  .toBuffer()
const client = randomUUID()
async function post(data, status, file, ip = client) {
  const form = new FormData()
  for (const [k, v] of Object.entries({ requestId: randomUUID(), ...data })) form.set(k, v)
  if (file) form.append('attachments', new Blob([file], { type: 'image/jpeg' }), 'photo.jpg')
  const res = await submit(
    new Request('http://localhost/api/inquiries', {
      method: 'POST',
      headers: { 'x-test': ip },
      body: form,
    }),
    data.kind === 'review',
  )
  const json = await res.json()
  assert.equal(res.status, status, JSON.stringify(json))
  if (status >= 400) assert(!json.id)
  return json
}
try {
  await post({ ...contact, email: 'bad' }, 422)
  await post({ ...contact, website: 'trap' }, 403)
  await post({ ...project, serviceIds: 'made-up' }, 422)
  await post({ ...review, rating: 6 }, 422)
  await post(project, 422, 'bad bytes')
  await post(project, 422, Buffer.alloc(5 * 1024 * 1024 + 1))
  const a = await post(contact, 201),
    b = await post(project, 201, jpeg),
    c = await post(review, 202, jpeg)
  assert.equal(c.status, 'pending-review')
  for (const [entity, id] of [
    ['inquiries', a.id],
    ['inquiries', b.id],
    ['reviews', c.id],
  ]) {
    const row = db
      ? (await db.query('select * from ' + entity + ' where id=$1', [id])).rows[0]
      : JSON.parse(await fs.readFile(root + '/' + id + '.json'))
    assert((await fs.readFile(root + '/' + id + '.mail.json', 'utf8')).includes(id))
    if (id === c.id) assert.equal(row.moderation_status || row.status, 'pending')
    if (id !== a.id)
      assert.equal(
        (await sharp(root + '/' + (row.payload || row).attachments[0]).metadata()).format,
        'webp',
      )
  }
  process.env.TEST_MAIL_FAIL = '1'
  await post(contact, 503)
  if (db)
    assert.equal(
      (await db.query('select delivery_status from inquiries order by created_at desc limit 1')).rows[0]
        .delivery_status,
      'failed',
    )
  for (let i = 0; i < 2; i++) await post({ ...review, rating: 0 }, 422)
  await post(contact, 429)
  console.log(
    'PASS',
    db ? 'PostgreSQL' : 'filesystem',
    'persistence, 3 test notifications, private images, pending review, failed dispatch, invalid values, honeypot, rate and file checks',
  )
} finally {
  await db?.end()
  await disconnect()
  await fs.rm(root, { recursive: true })
}
