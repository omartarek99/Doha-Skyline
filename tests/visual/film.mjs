// Capture only this app, using a clean headless context and a local video encoder.
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import encoder from '@ffmpeg-installer/ffmpeg'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3200'
const jobs = process.argv.slice(2)
const browser = await chromium.launch({
  channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
  args: process.platform === 'win32' ? ['--use-angle=d3d11'] : ['--enable-unsafe-swiftshader'],
})
mkdirSync('docs/film', { recursive: true })
try {
  for (const job of jobs.length ? jobs : ['city']) {
    const portrait = job === 'portrait',
      city = job === 'city' || job === 'city-4k'
    const size =
      job === 'city-4k'
        ? { width: 3840, height: 2160 }
        : portrait
          ? { width: 390, height: 844 }
          : { width: 1920, height: 1080 }
    const ctx = await browser.newContext({
      viewport: size,
      recordVideo: { dir: '.generated/video', size },
      isMobile: portrait,
      hasTouch: portrait,
    })
    const page = await ctx.newPage()
    const video = page.video()
    const route =
      job === 'katara-entry'
        ? '/b/katara-towers?t=night'
        : job === 'doha-entry'
          ? '/b/doha-tower?t=golden'
          : city
            ? '/'
            : job === 'arabic'
              ? '/ar/b/doha-tower'
              : job === 'tornado'
                ? '/b/tornado?t=blue'
                : portrait
                  ? '/b/katara-towers'
                  : '/b/torch?t=blue'
    const start = performance.now()
    await page.goto(origin + route, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('main[data-ready="webgl"]', { timeout: 45000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(2000)
    const at = (performance.now() - start) / 1000
    const click = async (sel, ms = 1300) => {
      await page.locator(sel).first().click()
      await page.mouse.move(4, 4)
      await page.waitForTimeout(ms)
    }
    console.log(job, 'begin at', at)
    if (city) {
      await click('.film', 1000)
      await page.locator('.hero .film').filter({ hasText: 'Replay film' }).waitFor({ timeout: 115000 })
      await page.waitForTimeout(1200)
    } else if (job === 'arabic' || portrait || job.endsWith('-entry')) {
      await page.waitForTimeout(1100)
      await click('.arrival-action', 16600)
    } else {
      await click('.view-modes button:nth-child(2)', 12000)
      await click('.view-modes button:first-child', 2700)
    }
    const end = (performance.now() - start) / 1000
    await ctx.close()
    const raw = await video.path()
    const dest = 'docs/film/' + job + '.mp4'
    const duration = city ? 60 : end - at + 0.5
    const task = spawnSync(
      encoder.path,
      [
        '-nostdin',
        '-loglevel',
        'error',
        '-y',
        '-ss',
        String(Math.max(0, at - 0.35)),
        '-i',
        raw,
        '-t',
        String(duration),
        '-an',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-preset',
        'veryfast',
        '-threads',
        '4',
        '-crf',
        city ? '21' : '19',
        '-maxrate',
        job === 'city-4k' ? '11500k' : '7000k',
        '-bufsize',
        '14000k',
        '-movflags',
        '+faststart',
        dest,
      ],
      { stdio: 'inherit', windowsHide: true },
    )
    if (task.status !== 0) throw Error('Encoding failed ' + job)
    console.log('Encoded', dest, duration, size)
  }
} finally {
  await browser.close()
}
