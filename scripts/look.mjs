import { chromium } from 'playwright'
const c = await chromium.launch({ channel: 'chrome' })
const page = await c.newPage()
page.on('pageerror', (e) => console.log(e.message.slice(0, 220)))
for (const path of process.argv.slice(2)) {
  await page.goto('http://127.0.0.1:' + (process.env.TEST_PORT || 3100) + path)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1400)
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(250)
    await page.screenshot({ path: '.private/' + path.split('/').at(-1) + width + '.jpg', quality: 90 })
  }
}
await c.close()
