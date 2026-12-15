import { chromium } from 'playwright'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
const fallback = 'public/img/fallback'
mkdirSync(fallback, { recursive: true })
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args:
    process.env.TEST_D3D11 === '1'
      ? ['--use-angle=d3d11']
      : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const ids = readdirSync('data/buildings').map((s) => s.replace('.json', ''))
try {
  for (const id of ids) {
    await page.goto(origin + '/b/' + id, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('main[data-ready=webgl]', { timeout: 30000 })
    await page.addStyleTag({ content: 'main>*:not(.viewport){display:none!important}' })
    await page.waitForTimeout(850)
    const shot = await page.locator('canvas').screenshot({ timeout: 30000 })
    const stats = await sharp(shot).stats()
    if (stats.entropy < 2) throw Error('Empty frame ' + id)
    await sharp(shot)
      .avif({ quality: 61, effort: 3 })
      .toFile(fallback + '/' + id + '.avif')
    await sharp(shot)
      .webp({ quality: 79 })
      .toFile(fallback + '/' + id + '.webp')
    console.log('Baked', id)
  }
  writeFileSync(
    'docs/frames/baked.json',
    JSON.stringify({ size: [1280, 800], time: 'golden', sites: ids }, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
