import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import pg from 'pg'
const db = process.env.OZ_LOCAL_DB ? new pg.Client() : null
await db?.connect()
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
const host = 'http://127.0.0.1:3100'
const fill = (k, v) => p.fill('[name="' + k + '"]', v)
p.setDefaultTimeout(9000)
p.on('pageerror', console.log)
try {
  for (const kind of ['contact', 'project', 'review']) {
    const url = host + '/en/contact?form=' + kind + '&service=facade-works&type=2#form'
    await p.goto(url)
    await p.locator('input[name=kind][value=' + kind + ']').waitFor({ state: 'attached' })
    await p.waitForTimeout(500)
    await fill('name', 'QA only')
    if (kind === 'review') {
      await fill('review', 'Not for publication')
      await p.selectOption('[name=rating]', '5')
    } else {
      await fill('phone', '+1 202 555 0111')
      await fill('email', 'qa@example.com')
      await fill('message', 'QA test')
    }
    if (kind === 'project') {
      await fill('location', 'Test location')
      await fill('dimensions', '10')
      assert.equal(await p.locator('[name=projectType]').inputValue(), '2')
      assert(await p.locator('[value=facade-works]').isChecked())
    }
    if (kind !== 'contact') {
      await p.setInputFiles('[type=file]', 'public/profile.webp')
      await p.locator('.file button').click()
      assert.equal(await p.locator('.file').count(), 0)
      await p.setInputFiles('[type=file]', 'public/profile.webp')
    }
    await p.check('[name=consent]')
    const response = p.waitForResponse(
      (r) =>
        r.url() === host + '/api/' + (kind === 'review' ? 'reviews' : 'inquiries') &&
        r.request().method() === 'POST',
    )
    await p.click('[type=submit]')
    const r = await response,
      body = await r.json()
    assert.equal(r.status(), kind === 'review' ? 202 : 201, JSON.stringify(body))
    await p.locator('.summary.done').waitFor()
    const file = '.private/submissions/' + body.id
    const table = kind === 'review' ? 'reviews' : 'inquiries'
    const result = db && (await db.query('select * from ' + table + ' where id=$1', [body.id])).rows[0]
    const row = db ? result.payload : JSON.parse(fs.readFileSync(file + '.json'))
    if (db) assert.equal(result.delivery_status, 'test')
    for (const f of row.attachments) assert(fs.existsSync('.private/submissions/' + f))
    assert(fs.existsSync(file + '.mail.json'))
    if (kind === 'review') assert.equal(db ? result.moderation_status : row.status, 'pending')
    if (kind === 'project') assert.deepEqual(row.serviceIds, ['facade-works'])
    console.log(
      'PASS browser to local durable storage and test mail',
      kind,
      db ? 'PostgreSQL' : 'filesystem',
    )
  }
} finally {
  await db?.end()
  await b.close()
}
