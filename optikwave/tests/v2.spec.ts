import { test, expect } from '@playwright/test'

test.describe('Design 2', () => {
  // CI's WebKit has no GPU: the frosted-glass blur over a moving canvas starves its frames
  // (the same reason the II tests turn blur off there). The live site keeps the blur.
  test.beforeEach(async ({ page, browserName }) => {
    if (browserName !== 'webkit') return
    await page.addInitScript(() =>
      addEventListener('DOMContentLoaded', () => {
        const st = document.createElement('style')
        st.textContent = '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'
        document.head.append(st)
      }),
    )
  })

  test('loads with its background, rail and all sections, without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto('v2/')
    await expect(page.locator('html')).toHaveAttribute('data-design', '2')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.locator('canvas#flow')).toBeVisible()
    await expect(page.locator('h1')).toContainText('Global optical networking vendor')
    for (const id of ['promise', 'journey', 'platform', 'boards', 'planner', 'converters', 'solutions', 'why', 'partners', 'insights', 'contact'])
      await expect(page.locator(`#${id}`)).toHaveCount(1)
    await expect(page.locator('.rail-node')).toHaveCount(12)
    expect(errors).toEqual([])
  })

  test('the rail follows the scroll', async ({ page }) => {
    await page.goto('v2/')
    await expect(page.locator('.rail-node.is-on')).toContainText('Light')
    await page.evaluate(() => document.getElementById('contact')!.scrollIntoView({ behavior: 'instant' }))
    await expect(page.locator('.rail-node.is-on')).toContainText('Connect')
  })

  test('Design 1 and Design 2 link to each other', async ({ page }) => {
    await page.goto('v2/')
    await expect(page.locator('.design-switch a[aria-current=page]')).toHaveText('Design 2')
    await page.locator('.design-switch a', { hasText: 'Design 1' }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-design', '2')
    await page.locator('.footer a', { hasText: 'Design 2' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-design', '2')
  })

  test('the saved background option does not change Design 2', async ({ page }) => {
    await page.goto('./?theme=screens')
    await page.goto('v2/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(1, 5, 10)')
  })

  test('reduced motion still draws the background, without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('v2/')
    await page.evaluate(() => scrollTo({ top: innerHeight * 2, behavior: 'instant' }))
    await expect(page.locator('canvas#flow')).toBeVisible()
    expect(errors).toEqual([])
  })
})
