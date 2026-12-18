import { chromium, firefox, webkit } from 'playwright'
import { paths } from '../lib/content.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const host = process.env.QA_URL || 'http://127.0.0.1:3110'
const matrix = [
  [320, 720],
  [360, 800],
  [390, 844],
  [430, 932],
  [640, 400],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
]
const problems = [],
  log = []
fs.mkdirSync('reports/redesign/screens', { recursive: true })
for (const engine of process.env.QA_FIREFOX ? [chromium, webkit, firefox] : [chromium, webkit]) {
  const b = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
  try {
    const p = await b.newPage({ reducedMotion: 'reduce' })
    const subset =
      engine === chromium
        ? paths
        : [
            '',
            'solutions',
            'solutions/facade-works',
            'projects',
            'projects/grand-restaurant',
            'interactive-lab',
            'interactive-lab/building-explorer',
            'contact',
            'about',
          ]
    let count = 0
    for (const locale of ['az', 'en'])
      for (const path of subset) {
        await p.goto(host + '/' + locale + (path ? '/' + path : ''), { waitUntil: 'domcontentloaded' })
        await p.evaluate(() =>
          Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(r, 1400))]),
        )
        for (const [width, height] of engine === chromium ? matrix : [matrix[2], matrix[8]]) {
          await p.setViewportSize({ width, height })
          const result = await p.evaluate(() => {
            const overflow = document.documentElement.scrollWidth > innerWidth + 1
            const bad = [
              ...document.querySelectorAll('h1,h2,.stepper,.intro,.top,.tag,.button,.contact,.row'),
            ]
              .filter((el) => {
                const box = el.getBoundingClientRect()
                return (
                  box.width > 0 &&
                  (box.left < -2 || box.right > innerWidth + 2 || el.scrollWidth > el.clientWidth + 3)
                )
              })
              .map((el) => el.className || el.tagName)
            return overflow || bad.length ? { overflow, bad } : null
          })
          count++
          if (result) problems.push([engine.name(), locale, path, width, result])
          if (
            engine === chromium &&
            locale === 'az' &&
            [
              '',
              'solutions',
              'solutions/facade-works',
              'projects',
              'projects/sea-breeze-marina-village',
              'interactive-lab',
              'interactive-lab/building-explorer',
              'contact',
              'about',
            ].includes(path) &&
            [1440, 390].includes(width)
          ) {
            await p.waitForTimeout(100)
            await p.screenshot({
              path:
                'reports/redesign/screens/' + (path.split('/').at(-1) || 'home') + '-' + width + '.jpg',
              quality: 90,
            })
          }
        }
      }
    log.push({ engine: engine.name(), version: b.version(), count })
    console.log(log.at(-1), problems.length, JSON.stringify(problems.slice(0, 5)))
  } finally {
    await b.close()
  }
}
fs.writeFileSync('reports/redesign/responsive.json', JSON.stringify({ matrix, log, problems }, null, 2))
assert.equal(problems.length, 0)
