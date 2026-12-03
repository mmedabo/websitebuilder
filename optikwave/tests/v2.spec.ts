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

  // On phones the switch folds into one "Options" button.
  const openOptions = async (page: import('@playwright/test').Page) => {
    const t = page.locator('.ds-toggle')
    if (await t.isVisible()) await t.click()
  }

  test('the header switch moves between Design 1 and Design 2, and stays on screen', async ({ page }) => {
    await page.goto('v2/')
    await expect(page.locator('.v2-head .design-pick a[aria-current=page]')).toHaveAccessibleName('Design 2')
    await page.evaluate(() => scrollTo({ top: innerHeight * 4, behavior: 'instant' }))
    await expect(page.locator('.v2-head')).toBeInViewport()
    await page.getByRole('link', { name: 'Design 1', exact: true }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-design', '2')
    await page.evaluate(() => scrollTo({ top: innerHeight * 4, behavior: 'instant' }))
    await expect(page.locator('.nav .design-pick')).toBeInViewport()
    await page.locator('.nav').getByRole('link', { name: 'Design 2', exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('data-design', '2')
  })

  test('the datasheets link back to the design the visitor came from', async ({ page }) => {
    await page.goto('v2/')
    // The page saves where the visitor came from in an effect, which can run after the load event.
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('ow-home'))).toContain('v2/')
    await page.goto('datasheet/utp1800-2u/')
    await page.evaluate(() => scrollTo({ top: innerHeight * 3, behavior: 'instant' }))
    const home = page.locator('.ds-bar').getByRole('link', { name: 'Home', exact: true })
    await expect(home).toBeInViewport()
    await home.click()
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
  test('the light background and the two globes can be chosen and are kept', async ({ page }) => {
    await page.goto('v2/')
    await expect(page.locator('html')).toHaveAttribute('data-globe', 'photo')
    await expect(page.locator('.globe-photo img')).toHaveJSProperty('complete', true)
    expect(await page.locator('.globe-photo img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
    await openOptions(page)
    await page.getByRole('radio', { name: 'Light' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-look', 'light')
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(238, 244, 249)')
    await page.getByRole('radio', { name: 'Drawn globe' }).click()
    await expect(page.locator('.globe-photo')).toHaveCount(0)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-look', 'light')
    await expect(page.locator('html')).toHaveAttribute('data-globe', 'drawn')
    await page.goto('v2/?look=dark&globe=photo')
    await expect(page.locator('html')).toHaveAttribute('data-look', 'dark')
    await expect(page.locator('.globe-photo')).toHaveCount(1)
  })
})
