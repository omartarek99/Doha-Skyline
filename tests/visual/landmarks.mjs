// Capture the real WebGL canvas on each route and check an alternate view.
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import sharp from 'sharp'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const out = '.generated/landmarks'
mkdirSync(out, { recursive: true })
const sites = {
  torch: 'golden',
  kempinski: 'day',
  'burj-al-mana': 'day',
  'palm-towers': 'day',
  wtc: 'golden',
  'doha-tower': 'night',
  'katara-towers': 'night',
}
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args:
    process.env.TEST_D3D11 === '1'
      ? ['--use-angle=d3d11']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const errors = []
const scale = Number(process.env.RENDER_SCALE || 1)
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: scale })
await page.addInitScript(() =>
  localStorage.setItem('doha:prefs', JSON.stringify({ quality: 'high', reduce: true, labels: false })),
)
page.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.log(m.text().slice(0, 1000))
  }
})
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message.slice(0, 500))
})
async function render(id, suffix = '') {
  const name = out + '/' + id + suffix
  const shot = await page.screenshot()
  await sharp(shot)
    .webp({ quality: 97 })
    .toFile(name + '.webp')
  const w =
    id === 'katara-towers' ? 1080 : id === 'palm-towers' ? 710 : id === 'burj-al-mana' ? 585 : 430
  await sharp(shot)
    .extract({
      left: Math.round(
        ((id === 'katara-towers' ? 1056 : id === 'palm-towers' ? 1024 : 971) - w / 2) * scale,
      ),
      top: 0,
      width: Math.round(w * scale),
      height: Math.round(1000 * scale),
    })
    .resize({ height: 675 })
    .png()
    .toFile(name + '.png')
  console.log('Rendered', id, suffix)
}
try {
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(sites)) {
    await page.goto(origin + '/b/' + id + '?t=' + (process.env.LIGHT || sites[id]), {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    })
    await page.waitForSelector('main[data-ready=webgl]', { timeout: 45000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1100)
    const ui = await page.screenshot()
    await sharp(ui)
      .resize({ width: 1030 })
      .png()
      .toFile(out + '/' + id + '-ui.png')
    await page.addStyleTag({
      content: 'main>*:not(.viewport){display:none!important} nextjs-portal{display:none!important}',
    })
    await page.waitForTimeout(250)
    await render(id)
    if (process.env.CHECK_ORBIT) {
      await page.mouse.move(920, 489)
      await page.mouse.down()
      await page.mouse.move(738, 568, { steps: 12 })
      await page.mouse.up()
      await page.waitForTimeout(820)
      await render(id, '-orbit')
    }
  }
  if (errors.length) throw Error('Browser errors: ' + errors.length)
} finally {
  await browser.close()
}
