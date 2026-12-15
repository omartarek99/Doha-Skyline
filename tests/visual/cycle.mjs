import { chromium } from 'playwright'
import { existsSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args: process.platform === 'win32' ? ['--use-angle=d3d11'] : [],
})
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
try {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(origin + '/?metrics=1')
  await page.waitForSelector('[data-ready=webgl]')
  await page.locator('.hero .primary').click()
  await page.waitForTimeout(1400)
  const times = await page.evaluate(async () => {
    const samples = []
    let last = performance.now()
    for (let i = 0; i < 4; i++) {
      document.querySelectorAll('.timeline button')[[1, 2, 3, 4][i]].click()
      for (let tick = 0; tick < 48; tick++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const now = performance.now()
        samples.push(now - last)
        last = now
      }
    }
    samples.sort((a, b) => a - b)
    return {
      samples: samples.length,
      p95: Math.round(samples[Math.floor(0.95 * samples.length)]),
      max: Math.round(samples.at(-1)),
      over50ms: samples.filter((t) => t > 50).length,
    }
  })
  const memory = []
  for (let pass = 0; pass < 3; pass++) {
    for (const i of [0, 3, 4, 10, 12]) {
      await page.locator('header nav button').nth(1).click()
      await page.locator('.directory .site-row').nth(i).click()
      await page.waitForTimeout(600)
      await page.locator('.building-info .primary').click()
      await page.waitForTimeout(780)
      await page.locator('.crumbs button').first().click()
      await page.waitForTimeout(530)
    }
    await page.waitForTimeout(2300)
    const sample = await page
      .locator('canvas')
      .evaluate((c) => ({
        geometries: Number(c.dataset.geometries),
        textures: Number(c.dataset.textures),
      }))
    memory.push(sample)
    console.log('Completed five visits', pass + 1, sample)
  }
  console.log(times)
  writeFileSync('docs/perf/cycle.json', JSON.stringify({ times, memory, errors }, null, 2) + '\n')
  assert.deepEqual(errors, [])
  assert.ok(memory[2].geometries <= Math.ceil(memory[1].geometries * 1.05))
  assert.equal(memory[2].textures, memory[1].textures)
} finally {
  await browser.close()
}
