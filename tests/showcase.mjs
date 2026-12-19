import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { content } from '../lib/content.js'
import fs from 'node:fs'
const host = process.env.QA_URL || 'http://127.0.0.1:3110'
const b = await chromium.launch({ channel: 'chrome' })
const dir = process.env.QA_DIR || 'reports/review'
fs.mkdirSync(dir, { recursive: true })
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true })
const find = (s) => p.locator(s)
const capture = async (name, fullPage = false) =>
  p.screenshot({ path: dir + '/' + name + '.jpg', quality: 90, fullPage })
const state = () => find('.stepper span').innerText()
p.setDefaultTimeout(9000)
try {
  await p.goto(host + '/az')
  await p.waitForTimeout(1250)
  await capture('desktop')
  assert.equal(await state(), '01')
  await p.waitForFunction(() => document.querySelector('.stepper span').textContent === '02')
  await p.waitForTimeout(1100)
  await capture('interior')
  await find('.toggle').click()
  const paused = await state()
  await p.waitForTimeout(7550)
  assert.equal(await state(), paused)
  await find('.previews button').last().click()
  assert.equal(await state(), '04')
  await find('.stepper .circle').last().click()
  assert.equal(await state(), '01')
  await p.keyboard.press('ArrowLeft')
  assert.equal(await state(), '04')
  await find('.progress button').first().click()
  await p.mouse.move(1, 1)
  await find('.toggle').click()
  await p.mouse.move(2,2)
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await p.waitForTimeout(7550)
  assert.equal(await state(), '01')
  await p.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await p.waitForFunction(() => document.querySelector('.stepper span').textContent === '02')
  console.log('PASS autoplay, pause, direct selection, wrap, keyboard, simulated hidden tab and resume')
  await find('.toggle').click()
  await find('.progress button').first().click()
  await p.mouse.move(2, 2)
  await p.evaluate(() => document.querySelectorAll('img,iframe').forEach((el) => (el.loading = 'eager')))
  await find('.partners').scrollIntoViewIfNeeded()
  await p.waitForTimeout(1000)
  const logos = find('.track > div:first-child img')
  assert.equal(await logos.count(), 10)
  await find('.partners button').click()
  assert.equal(
    await find('.track>div')
      .first()
      .evaluate((el) => getComputedStyle(el).animationPlayState),
    'paused',
  )
  for (const r of content('az').testimonials) {
    const current = find('.quotes figure:visible')
    assert.equal(await current.locator('blockquote').textContent(), r.quote)
    assert.equal(await current.locator('figcaption').textContent(), r.name + r.roleCompany)
    assert.equal(await current.locator('svg').count(), r.rating)
    await find('.reviewNav button').last().click()
  }
  console.log('PASS 10 partner marks, pause and 4 original reviews, roles and ratings')
  await find('.places').scrollIntoViewIfNeeded()
  await p.waitForTimeout(2100)
  for (let i = 0; i < 2; i++) {
    const frame = await find('iframe').nth(i).contentFrame().locator('body').innerText()
    assert(frame.includes('Map data'), frame.slice(0, 200))
    const src = decodeURIComponent(await find('iframe').nth(i).getAttribute('src'))
    assert(src.includes(i ? '67a Ziya Bünyadov' : '79 Zaur Nudirəliyev'))
    assert(
      (await find('.places a').nth(i).getAttribute('href')).endsWith(
        i ? '40.4256601,49.8789444' : '40.4128165,49.8559525',
      ),
    )
  }
  await capture('maps')
  assert.equal(
    await find('footer a[aria-label=Instagram]').getAttribute('href'),
    'https://www.instagram.com/ozaluminum/',
  )
  assert.equal(
    await find('footer a[aria-label=WhatsApp]').getAttribute('href'),
    'https://wa.me/994702386638',
  )
  console.log('PASS Google Maps frame content and social hrefs')
  for (const width of [1440, 768, 390]) {
    await p.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 })
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await p.waitForTimeout(650)
    if (width !== 1440) await capture(width === 390 ? 'mobile' : 'tablet')
    await p.evaluate(async () => {
      for (const el of document.querySelectorAll('.reveal')) {
        el.scrollIntoView({ behavior: 'instant', block: 'center' })
        await new Promise((resolve) => setTimeout(resolve, 70))
      }
      scrollTo({ top: 0, behavior: 'instant' })
    })
    await p.waitForTimeout(1250)
    assert.deepEqual(
      await p.evaluate(() =>
        [...document.images]
          .filter((el) => !el.naturalWidth && !el.closest('[hidden]'))
          .map((el) => el.src),
      ),
      [],
    )
    await capture('after-' + width, true)
    if (width === 390) {
      for (const i of [0, 1]) {
        await find('.places article').nth(i).scrollIntoViewIfNeeded()
        await p.waitForTimeout(1400)
        await capture('map-mobile-' + i)
      }
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    }
  }
  const session = await p.context().newCDPSession(p)
  for (const [type, x] of [
    ['touchStart', 287],
    ['touchMove', 210],
    ['touchMove', 80],
    ['touchEnd', 0],
  ])
    await session.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 306 }] : [] })
  await p.waitForTimeout(500)
  assert.equal(await state(), '02')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto(host + '/en')
  await p.waitForTimeout(7550)
  assert.equal(await state(), '01')
  assert.equal(
    await find('.track>div')
      .first()
      .evaluate((e) => getComputedStyle(e).animationName),
    'none',
  )
  console.log('PASS visible homepage images, desktop, tablet, phone, swipe and reduced motion')
} finally {
  await b.close()
}
