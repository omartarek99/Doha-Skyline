import { chromium } from 'playwright'
import { existsSync, writeFileSync, mkdirSync } from 'node:fs'
const native = process.argv.includes('--native')
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args: native
    ? ['--use-angle=d3d11']
    : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const result = {
  renderer: native ? 'Chrome ANGLE D3D11' : 'Chrome SwiftShader',
  width: 1280,
  height: 800,
  samples: [],
}
try {
  for (const route of [
    '/b/doha-tower',
    '/b/katara-towers?t=blue',
    '/b/burj-al-mana?t=day',
    '/b/torch?t=golden',
    '/?t=night',
  ]) {
    await page.goto(origin + route + (route.includes('?') ? '&' : '?') + 'metrics=1', {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForSelector('[data-ready=webgl]', { timeout: 30000 })
    const elapsed = await page.evaluate(() => performance.now())
    await page.waitForSelector('canvas[data-calls]', { timeout: 15000 })
    await page.waitForTimeout(1600)
    const values = await page.evaluate(async (native) => {
      const times = []
      const gl = document.querySelector('canvas').getContext('webgl2')
      const renderer = gl.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
      )
      let prev = performance.now()
      for (let i = 0; i < (native ? 120 : 24); i++) {
        await new Promise((done) => requestAnimationFrame(done))
        const now = performance.now()
        times.push(now - prev)
        prev = now
      }
      times.sort((a, b) => a - b)
      return {
        renderer,
        ...document.querySelector('canvas').dataset,
        p95RafMs: Math.round(times[Math.floor(0.95 * times.length)]),
      }
    }, native)
    console.log(route, values)
    result.samples.push({ route, webglReadyObservedMs: Math.round(elapsed), ...values })
  }
  mkdirSync('docs/perf', { recursive: true })
  writeFileSync(
    native ? 'docs/perf/native.json' : 'docs/perf/desktop.json',
    JSON.stringify(result, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
