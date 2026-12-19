import { chromium, webkit, firefox } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { content } from '../lib/content.js'
const host = process.env.QA_URL || 'http://127.0.0.1:3110',
  dev = 'http://127.0.0.1:3100'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const context = await b.newContext({ hasTouch: true, viewport: { width: 1440, height: 900 } })
const p = await context.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text().slice(0, 200))
})
p.setDefaultTimeout(5000)
const go = async (path) => {
  await p.goto(host + path)
  await p.waitForTimeout(180)
}
const by = (s) => p.locator(s)
const data = content('az')
try {
  await go('/az')
  assert(
    !(await p.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.endsWith('.glb')),
    )),
  )
  await by('.stepper .circle').last().click()
  assert((await by('.intro .button').getAttribute('href')).endsWith('aluminum-windows-and-doors'))
  await by('.navgroup button').click()
  assert.equal(await by('.mega a').count(), 18)
  await p.keyboard.press('Escape')
  console.log('PASS hero, mega menu, deferred models')
  for (const [path, list, sel] of [
    ['solutions', data.services, '.catalog .row'],
    ['projects', data.projects, '.portfolio a'],
  ]) {
    await go('/az/' + path)
    for (const r of list) {
      const q = by(sel + '[href="' + r.path + '"]')
      await q.click()
      await p.waitForURL(host + r.path)
      assert.equal(await by('h1').innerText(), r.title)
      await p.goBack()
    }
    console.log('PASS click-through', path, list.length)
  }
  await go('/az/solutions')
  await by('.filters select').selectOption({ index: 1 })
  assert.equal(await by('.catalog .row').count(), 8)
  await by('input[type=search]').fill('alkopan')
  assert.equal(await by('.catalog .row').count(), 1)
  await by('.filters button').click()
  assert.equal(await by('.catalog .row').count(), 18)
  await by('.catalog .row').first().click()
  await by('.language button').click()
  await by('.language a').click()
  assert.equal(await by('h1').innerText(), 'Facade works')
  await go('/en/projects/sea-breeze-marina-village')
  const alt = await by('.gallery > picture img').getAttribute('alt')
  await by('.gallery button').last().tap()
  assert.notEqual(await by('.gallery > picture img').getAttribute('alt'), alt)
  await by('.enlarge').tap()
  assert(await by('.gallery dialog').isVisible())
  await p.keyboard.press('Escape')
  console.log('PASS search, filter, locale switch, gallery and full-screen view')
  await p.setViewportSize({ width: 390, height: 844 })
  await by('button.mobile').focus()
  await p.keyboard.press('Enter')
  assert(await by('header dialog').isVisible())
  assert(await by('header dialog').evaluate((el) => el.contains(document.activeElement)))
  await p.keyboard.press('Escape')
  assert(await by('button.mobile').evaluate((el) => el === document.activeElement))
  console.log('PASS drawer and focus return')
  for (const product of [false, true]) {
    await go('/en/interactive-lab/' + (product ? 'product-viewer' : 'building-explorer'))
    if (!product)
      for (let i = 0; i < 3; i++) {
        await by('.mark').nth(i).tap()
        assert.equal(await by('#components button').nth(i).getAttribute('aria-pressed'), 'true')
      }
    if (product) {
      await by('.angles button').nth(1).tap()
      await by('[aria-label="Zoom in"]').tap()
      assert.equal(await by('.zoomWindow').getAttribute('data-zoomed'), 'true')
      await by('[aria-label="Reset"]').tap()
      await by('#components button').last().tap()
    }
    await by('.conceptSwitch button').tap()
    await by('canvas').waitFor()
    await p.waitForTimeout(300)
    const snap = async () => await by('canvas').screenshot()
    const before = await snap()
    await by('[aria-label="Rotate right"]').tap()
    await p.waitForTimeout(620)
    assert(!before.equals(await snap()))
    await by('[aria-label="Zoom in"]').focus()
    await p.keyboard.press('Enter')
    await by('[aria-label=Front]').tap()
    await by('[aria-label=Side]').tap()
    await by('[aria-label=Reset]').tap()
    if (!product) {
      await by('.mark').nth(3).tap()
      assert((await by('#components a').first().getAttribute('href')).includes('skylight'))
    }
    const box = await by('canvas').boundingBox()
    await p.mouse.move(box.x + 85, box.y + 55)
    await p.mouse.down()
    await p.mouse.move(box.x + 145, box.y + 95, { steps: 10 })
    await p.mouse.up()
    const cd = await context.newCDPSession(p)
    for (const [type, dx] of [
      ['touchStart', 0],
      ['touchMove', 32],
      ['touchMove', 64],
      ['touchEnd', 0],
    ])
      await cd.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + 90 + dx, y: box.y + 70 }],
      })
    await by('.tools button').last().click()
    assert.equal(await by('canvas').count(), 0)
    console.log('PASS WebGL, presets, touch, keyboard and disposal', product ? 'profile' : 'building')
  }
  await go('/en/interactive-lab/material-studio')
  await by('.studio select').first().selectOption('2')
  await by('.studio select').last().selectOption('terra-cotta-works')
  assert((await by('.studio strong').innerText()).includes('Office'))
  await by('.studio a').first().click()
  await by('input[value="terra-cotta-works"]:checked').waitFor({ state: 'attached' })
  assert.equal(await by('[name=projectType]').inputValue(), '2')
  await by('button[type=submit]').click()
  assert(await by('#error-email').isVisible())
  for (const v of ['tel:+994702386638', 'tel:+994702386648', 'mailto:info@ozaluminum.az'])
    assert(await by('a[href="' + v + '"]').count())
  console.log('PASS selection to inquiry, validation and contact links')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await go('/az/interactive-lab/building-explorer')
  assert.equal(await by('.conceptSwitch button').count(), 0)
  await by('#components button').nth(2).click()
  assert((await by('#components .actions a').first().getAttribute('href')).includes('acp-works'))
  for (const mode of ['nowebgl', 'missing']) {
    const q = await context.newPage()
    if (mode === 'nowebgl')
      await q.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null))
    else await q.route('**/*.glb', (r) => r.abort())
    await q.goto(host + '/en/interactive-lab/building-explorer')
    await q.locator('.conceptSwitch button').click()
    await q.getByText('Static view.', { exact: false }).waitFor({ timeout: 4000 })
    assert(await q.locator('.facadePhoto img').isVisible())
    await q.close()
  }
  console.log('PASS motion, unavailable WebGL, failed model')
  const nojs = await b.newPage({ javaScriptEnabled: false })
  for (const r of [data.services[0], data.projects[1]]) {
    await nojs.goto(host + r.path)
    assert.equal(await nojs.locator('h1').innerText(), r.title)
    assert((await nojs.locator('main').innerText()).includes(r.description.slice(0, 36)))
  }
  await nojs.close()
  console.log('PASS JS-disabled service and project content')
  const violations = []
  for (const path of [
    '/az',
    '/en/solutions',
    '/az/projects',
    '/en/projects/grand-restaurant',
    '/az/solutions/facade-works',
    '/en/interactive-lab',
    '/az/interactive-lab/building-explorer',
    '/en/contact',
    '/az/about',
  ]) {
    await go(path)
    const result = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    for (const v of result.violations)
      violations.push([path, v.id, v.nodes[0].target, v.nodes[0].failureSummary])
  }
  console.log('AXE', violations)
  console.log('CONSOLE', errs)
  assert(!errs.length && !violations.length)
} finally {
  await b.close()
}
