import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const ready = async (page: Page, path = '/en') => {
  await page.goto(path)
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'webgl')
  await expect(page.locator('canvas')).toHaveCount(1)
}
test('scroll, pick a tower, history and language preserve the WebGL canvas', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await ready(page)
  await page.locator('canvas').evaluate((el) => (el.dataset.persistent = 'yes'))
  await page.mouse.move(890, 360)
  await page.mouse.wheel(0, 4800)
  await expect(page.locator('.hero h1')).toHaveText('The skyline')
  await expect(page.locator('.carousel, .cards, .hero p')).toHaveCount(0)
  await expect(page.locator('.timeline')).toHaveCount(0)
  await expect(page.locator('.hero')).not.toContainText('Chapter')
  await page.locator('header nav button').nth(1).click()
  await expect(page.locator('.facts, .building-info, .site-row small')).toHaveCount(0)
  await page.getByRole('dialog').getByText('Tornado Tower', { exact: true }).click()
  await expect(page.locator('.building-info .facts')).toBeVisible()
  await expect(page).toHaveURL(/b\/tornado/)
  await page.goBack()
  await expect(page.locator('.building-info, .facts')).toHaveCount(0)
  await expect(page.locator('.hero h1')).toHaveText('The skyline')
  await expect(page.locator('.carousel, .cards, .hero p')).toHaveCount(0)
  await page.locator('.lang').click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('canvas')).toHaveAttribute('data-persistent', 'yes')
  expect(errors).toEqual([])
})
test('opening button, directory, portal and height comparison', async ({ page }) => {
  await page.route('**/api/tributes?all=1&offset=0', (route) =>
    route.fulfill({ json: { messages: [], nextOffset: null } }),
  )
  await ready(page)
  await page.getByRole('button', { name: 'Watch the finale' }).click()
  await expect(page.locator('.hero h1')).toHaveText('The skyline')
  await page.locator('header nav button').nth(1).click()
  await page.getByRole('dialog').getByText('The Torch Doha', { exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('The Torch Doha')
  await page.locator('header nav button').nth(1).click()
  await page.getByRole('dialog').getByText('Katara Towers', { exact: true }).click()
  await expect(page.locator('.cloud')).toBeVisible()
  await expect(page.locator('main h1')).toHaveText('Katara Towers')
  await page.keyboard.press('c')
  await page.locator('.plot button').nth(0).click()
  await page.locator('.plot button').nth(4).click()
  await expect(page.locator('.picks strong')).toContainText('43 m')
  await page.waitForTimeout(1650)
  const ratios = await page.locator('.plot button').evaluateAll((nodes) =>
    nodes.map((node) => {
      const height = parseFloat(node.querySelector('span')!.textContent!)
      const paths = Array.from(node.querySelectorAll('.silhouette > g > path'))
      return Math.max(...paths.map((path) => path.getBoundingClientRect().height)) / height
    }),
  )
  expect(Math.max(...ratios) - Math.min(...ratios)).toBeLessThan(0.002)
})

test('the skyline has no sound control', async ({ page }) => {
  await ready(page)
  await expect(page.locator('.audio')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /sound|audio|mute/i })).toHaveCount(0)
})

test('the finale loads saved messages from every page', async ({ page }) => {
  await page.route('**/api/tributes?all=1&offset=*', (route) => {
    const offset = Number(new URL(route.request().url()).searchParams.get('offset'))
    const count = offset === 0 ? 50 : 3
    return route.fulfill({
      json: {
        messages: Array.from({ length: count }, (_, index) => ({
          id: String(offset + index),
          name: 'Guest',
          message: 'Tribute ' + (offset + index),
          createdAt: '2026-12-18T00:00:00.000Z',
        })),
        nextOffset: offset === 0 ? 50 : null,
      },
    })
  })
  await ready(page)
  await expect(page.locator('.recent-tributes')).toHaveCount(0)
  await page.getByRole('button', { name: 'Watch the finale' }).click()
  await expect(page.locator('.tribute-airspace')).toContainText('Tribute 0')
  await expect(page.locator('.tribute-airspace')).toContainText('Tribute 52')
})
test('only landmarks appear in search, controls and shortcuts', async ({ page }) => {
  await ready(page)
  await page.keyboard.press('Control+k')
  const query = page.getByRole('combobox')
  await query.fill('revolving restaurant')
  await expect(page.getByRole('option')).toHaveCount(0)
  await query.fill('torch')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/b\/torch$/)
  await expect(page.locator('.view-modes button')).toHaveCount(2)
  await expect(page.locator('.highlight, .building-info .hero-actions')).toHaveCount(0)
  await page.mouse.click(900, 400)
  for (const key of ['e', 'v', 'ArrowUp', 'ArrowDown', 'Enter']) await page.keyboard.press(key)
  await expect(page).toHaveURL(/b\/torch$/)
  await expect(page.locator('dialog,.interior,.room-nav')).toHaveCount(0)
  await page.locator('.view-modes button').last().click()
  await expect(page.locator('.view-modes .selected')).toHaveText('Signature view')
})
test('old floor URLs lead to exterior views with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ready(page, '/b/palm-towers/2')
  await expect(page).toHaveURL(/b\/palm-towers$/)
  await page.keyboard.press('e')
  await expect(page.locator('main')).toHaveClass(/steady/)
  await expect(page.locator('.lift-doors,dialog,.interior')).toHaveCount(0)
})
test('Arabic deep link and portrait directory', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await ready(page, '/ar/b/doha-tower')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  await expect(page.locator('main h1')).toHaveText('برج الدوحة')
  await page.locator('.hamburger').click()
  await page.locator('dialog .row').nth(1).click()
  await expect(page.locator('dialog .site-row')).toHaveCount(13)
})
test('WebGL fallback remains navigable', async ({ page }) => {
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype
    const original = proto.getContext
    Object.defineProperty(proto, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/b/tornado')
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'fallback')
  await expect(page.locator('.building-info h1')).toHaveText('Tornado Tower')
  await expect(page.locator('.building-info .primary')).toHaveCount(0)
  await page.locator('.building-bar button').first().click()
  await expect(page).not.toHaveURL(/b\/tornado$/)
})
test('axe serious and critical violations on the opening and directory', async ({ page }) => {
  await ready(page)
  for (const popup of [false, true]) {
    if (popup) await page.locator('header nav button').nth(1).click()
    await page.waitForTimeout(800)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(
      violations
        .filter((v) => ['critical', 'serious'].includes(v.impact || ''))
        .map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([])
  }
})

test('landmark selection shows its architecture story and exterior controls', async ({ page }) => {
  await ready(page, '/b/katara-towers?t=night')
  await expect(page.getByRole('button', { name: 'Enter tower', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Landmark story' }).click()
  await expect(page.getByRole('dialog')).toContainText('crossed swords')
  await expect(
    page.getByRole('dialog').getByRole('link', { name: 'Architecture reference' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.building-info .facts')).toBeVisible()
})

test('National Day tribute can fly a preset or custom Arabic text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ready(page)
  await page.getByRole('button', { name: 'About National Day' }).click()
  await expect(page.getByRole('dialog')).toContainText('1878')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Add your message to Qatar' }).click()
  await page.getByLabel('Your name').fill('Mariam')
  await page.getByRole('button', { name: 'Thank you, Qatar', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Show my name and message to other visitors.' }).check()
  await page.getByRole('button', { name: 'Launch tribute' }).click()
  await expect(page.locator('.tribute-airspace')).toContainText('Thank you, Qatar')
  await expect(page.locator('.tribute-airspace')).toContainText('Mariam')
  await page.getByRole('button', { name: 'Fly again' }).click()
  await page.getByRole('button', { name: 'Return to skyline' }).click()
  await expect(page.locator('.tribute-airspace')).toHaveCount(0)
  await ready(page, '/ar')
  await page.getByRole('button', { name: 'أضف رسالتك لقطر' }).click()
  await page.getByLabel('اسمك').fill('مريم')
  await page.getByRole('textbox', { name: 'رسالتك لقطر', exact: true }).fill('قطر في القلب')
  await page.getByRole('checkbox', { name: 'أوافق على عرض اسمي ورسالتي للزوار الآخرين.' }).check()
  await page.getByRole('button', { name: 'أطلق رسالتك' }).click()
  await expect(page.locator('.tribute-airspace')).toContainText('قطر في القلب')
  await expect(page.locator('.tribute-airspace')).toContainText('مريم')
  await expect(page.locator('.tribute-airspace')).toContainText('Mariam')
  const card = await page.locator('.tribute-controls a').getAttribute('href')
  expect(card).toMatch(/^\/ar\/keepsake\//)
  await page.goto(card!)
  await expect(page.getByRole('img', { name: /قطر في القلب/ })).toBeVisible()
  const button = page.getByRole('button', { name: 'احفظ صورة عالية الدقّة' })
  await expect(button).toBeEnabled()
  const downloadPromise = page.waitForEvent('download')
  await button.click()
  const png = await downloadPromise
  expect(png.suggestedFilename()).toBe('qatar-national-day.png')
})

test('mobile language switch and visible bilingual tribute steps', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await ready(page)
  await expect(page.locator('.lang')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Explore the buildings' })).toBeVisible()
  await page.getByRole('button', { name: 'Add your message to Qatar' }).click()
  await expect(page.locator('.tribute-fields .step-number')).toHaveCount(3)
  await expect(page.getByLabel('Your name')).toHaveAttribute('placeholder', 'Enter your name')
  await page.keyboard.press('Escape')
  await page.locator('.lang').click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByRole('button', { name: 'استكشف المعالم' })).toBeVisible()
  await page.getByRole('button', { name: 'أضف رسالتك لقطر' }).click()
  await expect(page.getByLabel('اسمك')).toHaveAttribute('placeholder', 'اكتب اسمك هنا')
})
