import { chromium } from 'playwright'
import { existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const audit = {}
try {
  await page.goto(pathToFileURL('docs/presentation.html').href)
  await page.waitForFunction(() => document.getElementById('calls').textContent.includes('–'))
  mkdirSync('test-results', { recursive: true })
  await page.screenshot({ path: 'test-results/screening.png' })
  for (const job of ['katara-entry', 'doha-entry', 'city', 'torch', 'tornado', 'lift', 'arabic', 'portrait', 'city-4k']) {
    if (job === 'city') await page.locator('details summary').click()
    if (job === 'city-4k')
      await page.evaluate(() => {
        const video = document.querySelector('video')
        video.src = 'film/city-4k.mp4'
        video.muted = true
        return video.play()
      })
    else await page.locator('button[data-src="' + job + '"]').click()
    await page.waitForFunction(
      (job) => {
        const v = document.querySelector('video')
        return v.currentSrc.endsWith('/' + job + '.mp4') && v.readyState >= 2 && v.currentTime > 0
      },
      job,
      { timeout: 15000 },
    )
    const properties = await page.locator('video').evaluate((v) => {
      v.pause()
      return { width: v.videoWidth, height: v.videoHeight, duration: v.duration }
    })
    assert.equal(properties.width, job === 'portrait' ? 390 : job === 'city-4k' ? 3840 : 1920)
    assert.ok(properties.duration > (job.startsWith('city') ? 59 : 12))
    console.log(job, properties)
    audit[job] = properties
  }
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  writeFileSync('docs/perf/video.json', JSON.stringify(audit, null, 2) + '\n')
} finally {
  await browser.close()
}
