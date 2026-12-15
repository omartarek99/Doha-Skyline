import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import sharp from 'sharp'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args:
    process.env.TEST_D3D11 === '1'
      ? ['--use-angle=d3d11']
      : [
          '--enable-unsafe-swiftshader',
          '--use-angle=swiftshader',
          '--ignore-gpu-blocklist',
          '--use-gl=angle',
        ],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 1800))
})
page.on('pageerror', (e) => console.log(e.message.slice(0, 1000)))
mkdirSync('docs/frames', { recursive: true })
mkdirSync('test-results', { recursive: true })
const shots = process.argv.slice(2)
try {
  for (const spec of shots.length ? shots : ['hero', 'mobile']) {
    const [name, path, w, h, action] = spec.split(',')
    await page.setViewportSize({
      width: +w || (name === 'mobile' ? 390 : 1440),
      height: +h || (name === 'mobile' ? 844 : 900),
    })
    if (name !== 'mobile' || !page.url().startsWith(origin))
      await page.goto(origin + (path || '/'), { waitUntil: 'domcontentloaded', timeout: 100000 })
    await page.waitForSelector('main[data-ready]', { timeout: 20000 })
    await page.evaluate(() => document.fonts.ready)
    if (action) {
      await page.waitForSelector('body.live')
      await page.waitForTimeout(600)
      await page.locator(action).first().click({ timeout: 8000 })
    }
    if (path)
      await page.waitForSelector('main:not([data-ready=boot])', { timeout: 13000 }).catch(() => {})
    await page.waitForTimeout(action ? 3400 : path ? 1800 : 1200)
    console.log(
      name,
      await page.locator('main').first().getAttribute('data-ready'),
      (await page.locator('body').innerText()).slice(0, 150),
    )
    const shot = await page.screenshot({ timeout: 30000 })
    await sharp(shot)
      .webp({ quality: 90 })
      .toFile('docs/frames/' + name + '.webp')
    await sharp(shot)
      .resize({ width: Math.min(+w || 1200, 1200), withoutEnlargement: true })
      .png()
      .toFile('test-results/' + name + '.png')
  }
} finally {
  await browser.close()
}
