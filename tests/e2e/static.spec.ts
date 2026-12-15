import { expect, test } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import type { Site } from '../../lib/data/schemas'

const sites: Site[] = readdirSync('data/buildings')
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync('data/buildings/' + file, 'utf8')))

test('English and Arabic static site content and social cards resolve for every site', async ({
  request,
}) => {
  expect(sites).toHaveLength(13)
  for (const site of sites) {
    for (const lang of ['en', 'ar'] as const) {
      const res = await request.get((lang === 'ar' ? '/ar' : '') + '/b/' + site.id)
      expect(res.status()).toBe(200)
      const html = await res.text()
      const required = [
        'lang="' + lang + '"',
        'dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"',
        '<h1>' + site.name[lang].replaceAll('&', '&amp;') + '</h1>',
        'LandmarksOrHistoricalBuildings',
      ]
      for (const part of required) {
        expect(html.includes(part), site.id + ' ' + lang + ' is missing ' + part).toBe(true)
      }
    }
    const image = await request.get('/api/og/' + site.id)
    expect(image.headers()['content-type']).toMatch(/image\/png/)
    expect((await image.body()).subarray(1, 4).toString()).toBe('PNG')
    const still = await request.get('/img/fallback/' + site.id + '.avif')
    expect(still.status()).toBe(200)
  }
  expect((await request.get('/b/missing-site')).status()).toBe(404)
  expect((await request.get('/b/tornado/9999')).status()).toBe(404)
})
test('a legacy room URL retains the selected tower without entering the building', async ({ page }) => {
  await page.goto('/b/palm-towers/40?tower=b&room=sky')
  await expect(page).toHaveURL(/b\/palm-towers\?tower=b$/)
  await expect(page.locator('.room-panel')).toHaveCount(0)
  await expect(page.locator('.building-info .tabs .selected')).toHaveText('Tower B')
  await page.getByRole('button', { name: 'العربية' }).click()
  await expect(page).toHaveURL(/\/ar\/b\/palm-towers\?tower=b/)
  await expect(page.locator('main h1')).toHaveText('برجا النخيل')
})
