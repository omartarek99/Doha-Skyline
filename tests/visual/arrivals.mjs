import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import sharp from 'sharp'
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args:
    process.env.TEST_D3D11 === '1'
      ? ['--use-angle=d3d11']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const dir = '.generated/arrival'
mkdirSync(dir, { recursive: true })
const errors = []
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message.slice(0, 330))
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.log(m.text().slice(0, 840))
  }
})
try {
  for (const id of ['doha-tower', 'katara-towers']) {
    const link = id === 'doha-tower' ? '/b/doha-tower?t=golden' : '/b/katara-towers?t=night'
    await page.goto(origin + link, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('main[data-ready=webgl]')
    await page.waitForTimeout(960)
    await page.locator('.arrival-action').click({ timeout: 12000 })
    const start = performance.now()
    for (const n of [3.6, 6.9, 8.8, 10.35, 11.75, 12.95, 14, 16]) {
      const delay = n * 1000 - (performance.now() - start)
      if (delay > 0) await page.waitForTimeout(delay)
      const snap = await page.screenshot()
      await sharp(snap)
        .resize(560)
        .png()
        .toFile(dir + '/' + id + '-' + n + '.png')
      await sharp(snap)
        .webp({ quality: 95 })
        .toFile(dir + '/' + id + '-' + n + '.webp')
    }
    await page.locator('.arrival-controls button').click()
    await page.locator('.building-info h1').waitFor()
    console.log('Checked', id)
  }
  if (errors.length) throw Error('Browser errors: ' + errors.length)
} finally {
  await browser.close()
}
