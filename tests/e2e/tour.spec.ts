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
  await ready(page)
  await page.locator('.hero .primary').click()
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

test('the two entry films have accessible exits and no floor controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const id of ['doha-tower', 'katara-towers']) {
    await ready(page, '/b/' + id + '?t=night')
    await page.getByRole('button', { name: 'Enter tower', exact: true }).click()
    await expect(page.locator('.building-info,.room-nav,.lift-doors')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Return outside' })).toBeVisible()
    if (id === 'doha-tower') await page.keyboard.press('Escape')
    else await page.locator('.arrival-controls button').click()
    await expect(page.locator('.building-info .facts')).toBeVisible()
  }
})
