import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const ready = async (page: Page, path = '/') => {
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
  await expect(page.locator('.carousel')).toBeVisible()
  await page.locator('.cards button').filter({ hasText: 'Tornado Tower' }).first().click()
  await expect(page).toHaveURL(/b\/tornado/)
  await page.goBack()
  await expect(page.locator('.carousel')).toBeVisible()
  await page.locator('.lang').click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('canvas')).toHaveAttribute('data-persistent', 'yes')
  expect(errors).toEqual([])
})
test('opening button, directory, portal and height comparison', async ({ page }) => {
  await ready(page)
  await page.locator('.hero .primary').click()
  await expect(page.locator('.cards')).toBeVisible()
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
test('room search, window, elevator, floor plan and back', async ({ page }) => {
  await ready(page)
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('revolving restaurant')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/torch\/47\?room=revolving/)
  await page.keyboard.press('v')
  await expect(page.locator('.room-panel .primary')).toHaveText('Back inside')
  await page.keyboard.press('e')
  await page.locator('.elevator button').filter({ hasText: '22' }).first().click()
  await expect(page.locator('.room-panel h1')).toHaveText('Executive suite')
  await page.locator('.room-nav .secondary').click()
  await expect(page.getByRole('dialog').locator('svg.plan g')).toHaveCount(6)
  await page.keyboard.press('Escape')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/torch\/22\?room=suite/)
})
test('Palm elevator labels and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ready(page, '/b/palm-towers/2')
  await page.keyboard.press('e')
  await page.locator('.elevator button').filter({ hasText: '40' }).first().click()
  await expect(page.locator('[aria-live=polite]')).toContainText('Floor 40')
  await expect(page.locator('main')).toHaveClass(/steady/)
  await expect(page.locator('.lift-doors')).toHaveCount(0)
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
  await page.locator('.building-info .primary').click()
  await page.locator('.room-nav button.secondary').click()
  await expect(page.locator('dialog svg.plan')).toBeVisible()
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
