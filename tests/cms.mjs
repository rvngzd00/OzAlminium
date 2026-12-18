import assert from 'node:assert/strict'
import pg from 'pg'
const { CMS_URL, ADMIN_EMAIL, ADMIN_PASSWORD, OZ_LOCAL_DB } = process.env
assert(OZ_LOCAL_DB && new URL(CMS_URL).hostname === '127.0.0.1' && !process.env.DATABASE_URL)
const res = await fetch(CMS_URL + '/auth/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
})
assert.equal(res.status, 200)
const token = (await res.json()).data.access_token
for (const [name, n] of Object.entries({
  services: 18,
  projects: 11,
  media: 66,
  translations: 58,
  partners: 10,
  testimonials: 4,
  locations: 2,
  models: 3,
  publications: 174,
  editorial_drafts: 174,
})) {
  const r = await fetch(CMS_URL + '/items/' + name + '?limit=-1&fields=id', {
    headers: { authorization: 'Bearer ' + token },
  })
  assert.equal(r.status, 200, name)
  assert.equal((await r.json()).data.length, n, name)
}
for (const name of ['reviews', 'inquiries', 'editorial_drafts', 'translations', 'publications']) {
  assert.equal((await fetch(CMS_URL + '/items/' + name)).status, 403)
}
const db = new pg.Client()
await db.connect()
try {
  const roles = (
    await db.query(
      "SELECT name,collection,action FROM directus_permissions JOIN directus_policies ON policy=directus_policies.id WHERE action <> 'read' AND name IN ('OZ Editor','OZ Reviewer')",
    )
  ).rows
  assert.deepEqual(
    roles.filter((r) => r.name === 'OZ Editor').map((r) => r.collection),
    ['editorial_drafts'],
  )
  assert.deepEqual(
    roles
      .filter((r) => r.name === 'OZ Reviewer')
      .map((r) => r.collection)
      .sort(),
    ['moderation', 'moderation', 'publications'],
  )
  await db.query('begin')
  const id = (
    await db.query(
      "select id from reviews where moderation_status='pending' and payload->>'name'='QA Reviewer' limit 1",
    )
  ).rows[0].id
  await db.query("insert into moderation values($1,'QA','approved')", [id])
  assert.equal(
    (await db.query('select moderation_status from reviews where id=$1', [id])).rows[0]
      .moderation_status,
    'approved',
  )
  await db.query('rollback')
  console.log(
    'PASS Directus authenticated counts, public denial, collection permissions and moderation transaction rollback',
  )
} finally {
  await db.end()
}
