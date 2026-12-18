import { createHash, randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import pg from 'pg'
import { content } from './content.js'
import { dual } from './shared.js'
import { errors, read } from './validation.js'
const env = process.env,
  dev = env.NODE_ENV !== 'production'
const hash = (b) => createHash('sha256').update(b).digest('hex')
const root = path.resolve(/*turbopackIgnore: true*/ env.PRIVATE_STORAGE_DIR || '.private/submissions')
const pool =
  env.DATABASE_URL || env.OZ_LOCAL_DB
    ? new pg.Pool({ connectionString: env.DATABASE_URL, max: 5, connectionTimeoutMillis: 3000 })
    : null
const localLimits = new Map()
async function allowed(req) {
  const ip = env.TRUSTED_IP_HEADER ? req.headers.get(env.TRUSTED_IP_HEADER) : 'local'
  if (!ip) return false
  const now = Date.now(),
    key = hash(ip + ':' + Math.floor(now / 600000))
  if (pool) {
    const { rows } = await pool.query(
      "insert into submission_limits values($1,1,now()+interval '10 minutes') on conflict(id) do update set hits=submission_limits.hits+1 returning hits",
      [key],
    )
    if (rows[0].hits === 1) await pool.query('delete from submission_limits where expires<now()')
    return rows[0].hits <= 12
  }
  if (!dev) throw Error('Missing database')
  if (localLimits.size > 512) localLimits.clear()
  localLimits.set(key, (localLimits.get(key) || 0) + 1)
  return localLimits.get(key) <= 12
}
async function clean(file) {
  if (file.size > 5 * 1024 * 1024 || !file.size) throw Error('size')
  const b = Buffer.from(await file.arrayBuffer())
  const image = sharp(b, { limitInputPixels: 18000000, failOn: 'warning' })
  const { format, pages } = await image.metadata()
  if (
    !['jpeg', 'png', 'webp'].includes(format) ||
    file.type !== 'image/' + format ||
    !file.name.toLowerCase().match(format === 'jpeg' ? /\.jpe?g$/ : new RegExp('\\.' + format + '$')) ||
    pages > 1
  )
    throw Error('file')
  return image
    .rotate()
    .resize({ width: 3200, height: 3200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer()
}
async function send(id, data) {
  const t = dual(data.locale),
    review = data.kind === 'review'
  const subject =
    'ÖZALUMINUM · ' +
    (review
      ? t('Yeni rəy', 'New review')
      : data.kind === 'project'
        ? t('Layihə sorğusu', 'Project inquiry')
        : t('Yeni mesaj', 'New message'))
  const text = [
    subject,
    id,
    data.name,
    data.email,
    data.phone,
    data.company,
    data.review || data.message,
    data.location,
    data.serviceIds?.join(', '),
    data.dimensions,
    data.finish,
    t(
      'Ətraflı məlumat üçün idarəetmə panelini açın.',
      'Open the administration panel for the complete record.',
    ),
  ]
    .filter(Boolean)
    .join('\n')
  if (dev) {
    if (env.TEST_MAIL_FAIL === '1') throw Error('simulated')
    await fs.writeFile(
      path.join(/*turbopackIgnore: true*/ root, id + '.mail.json'),
      JSON.stringify({ subject, text }),
      { mode: 0o600 },
    )
    return
  }
  const to = review ? env.REVIEW_NOTIFICATION_EMAIL : env.INQUIRY_RECIPIENT_EMAIL
  if (!env.MAIL_PROVIDER_API_KEY || !to || !env.MAIL_FROM) throw Error('mail')
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: 'Bearer ' + env.MAIL_PROVIDER_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': id,
    },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text }),
  })
  if (!response.ok || !(await response.json()).id) throw Error('dispatch')
}
async function save(data, files, key) {
  const id = randomUUID(),
    review = data.kind === 'review',
    table = review ? 'reviews' : 'inquiries'
  const row = { ...data, attachments: files.map((b) => id + '-' + hash(b) + '.webp'), consent: true }
  const values = [id, data.locale, JSON.stringify(row), key, review ? +data.rating : data.kind]
  const record = path.join(/*turbopackIgnore: true*/ root, id + '.json')
  await fs.mkdir(root, { recursive: true, mode: 0o700 })
  const written = []
  let stored = false
  try {
    for (const [i, name] of row.attachments.entries()) {
      const file = path.join(/*turbopackIgnore: true*/ root, name)
      await fs.writeFile(file, files[i], { flag: 'wx', mode: 0o600, flush: true })
      written.push(file)
    }
    if (pool) {
      const { rowCount } = await pool.query(
        `INSERT INTO ${table}(id,locale,payload,consent,request_hash,${review ? 'rating' : 'kind'}) VALUES($1,$2,$3,true,$4,$5) ON CONFLICT(request_hash) DO NOTHING`,
        values,
      )
      if (!rowCount) return null
    } else if (!dev) throw Error('Missing DB')
    else
      await fs.writeFile(
        record,
        JSON.stringify({
          id,
          createdAt: new Date(),
          ...row,
          status: review ? 'pending' : 'received',
          delivery: 'queued',
        }),
        { mode: 0o600, flush: true },
      )
    stored = true
  } finally {
    if (!stored) await Promise.all(written.map((f) => fs.unlink(f)))
  }
  let delivered = false
  try {
    await send(id, data)
    delivered = true
  } finally {
    if (pool)
      await pool.query('UPDATE ' + table + ' SET delivery_status=$1 WHERE id=$2', [
        delivered ? (dev ? 'test' : 'sent') : 'failed',
        id,
      ])
    else await fs.writeFile(record + '.delivery', delivered ? 'test' : 'failed', { mode: 0o600 })
  }
  return id
}
export async function submit(req, review) {
  const reply = (status, body) =>
    Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
  const deny = (status) => reply(status, { status: 'rejected' })
  try {
    const origin = req.headers.get('origin')
    if (
      origin &&
      origin !== (dev ? new URL(req.url).origin : env.NEXT_PUBLIC_SITE_URL) &&
      !(dev && new URL(origin).host === req.headers.get('host'))
    )
      return deny(403)
    if (
      !dev &&
      (!env.PRIVATE_STORAGE_DIR ||
        !env.TRUSTED_IP_HEADER ||
        !env.NEXT_PUBLIC_SITE_URL ||
        !pool ||
        !env.TURNSTILE_SECRET_KEY)
    )
      return deny(503)
    if (root === path.resolve('public') || root.startsWith(path.resolve('public') + path.sep))
      return deny(503)
    if (!(await allowed(req))) return deny(429)
    if (!req.headers.get('content-type')?.startsWith('multipart/form-data')) return deny(415)
    const max = 11 * 1024 * 1024
    if (Number(req.headers.get('content-length')) > max) return deny(413)
    let size = 0,
      form
    try {
      const limited = req.body.pipeThrough(
        new TransformStream({
          transform(chunk, c) {
            size += chunk.length
            if (size > max) throw Error('limit')
            c.enqueue(chunk)
          },
        }),
      )
      form = await new Response(limited, {
        headers: { 'content-type': req.headers.get('content-type') },
      }).formData()
    } catch {
      return deny(size > max ? 413 : 400)
    }
    if (form.get('website')) return deny(403)
    const kind = review ? 'review' : form.get('kind') || 'contact'
    if (!review && !['contact', 'project'].includes(kind)) return deny(400)
    const data = read(form, kind),
      l = data.locale
    if (!['az', 'en'].includes(l)) return deny(400)
    const d = content(l),
      t = dual(l),
      issues = errors(data, l, d.services, d.finishes)
    if (Object.keys(issues).length) return reply(422, { errors: issues })
    if (env.TURNSTILE_SECRET_KEY) {
      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: form.get('cf-turnstile-response') || '',
        }),
        signal: AbortSignal.timeout(6000),
      })
      const verdict = await res.json()
      if (!verdict.success || verdict.hostname !== new URL(env.NEXT_PUBLIC_SITE_URL).hostname)
        return deny(403)
    }
    const uploads = [...form.entries()].filter(([, v]) => typeof v !== 'string' && (v.name || v.size))
    let files = []
    try {
      if (
        uploads.length > (review ? 1 : kind === 'project' ? 2 : 0) ||
        uploads.some(([k]) => k !== 'attachments')
      )
        throw Error('count')
      for (const [, file] of uploads) files.push(await clean(file))
    } catch {
      return reply(422, {
        errors: {
          attachments: t(
            'JPG, PNG və ya WebP şəkli seçin. Hər fayl üçün ən çox 5 MB.',
            'Choose a valid JPG, PNG or WebP up to 5 MB each.',
          ),
        },
      })
    }
    const key = hash(JSON.stringify([data, files.map(hash), form.get('requestId') || '']))
    const id = await save(data, files, key)
    if (!id) return deny(409)
    return reply(review ? 202 : 201, { id, status: review ? 'pending-review' : 'received' })
  } catch {
    return deny(503)
  }
}
export async function disconnect() {
  await pool?.end()
}
