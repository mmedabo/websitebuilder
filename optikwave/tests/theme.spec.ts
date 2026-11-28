import { test, expect } from '@playwright/test'

const bg = (page: import('@playwright/test').Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test.describe('background options', () => {
  test('dark is the default', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(await bg(page)).toBe('rgb(5, 7, 13)')
  })

  test('the switch changes the option, the address and later pages', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('radio', { name: /^A · Light, dark screens/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'screens')
    await expect(page).toHaveURL(/[?&]theme=screens/)
    expect(await bg(page)).toBe('rgb(247, 248, 250)')
    // The hero screen stays dark in option A.
    expect(await page.locator('.hero-screen').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(5, 7, 13)')
    // The choice carries to another page.
    await page.goto('datasheet/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'screens')
    await expect(page.getByRole('radio', { name: /^A · / })).toHaveAttribute('aria-checked', 'true')
  })

  test('a link with ?theme= opens that option', async ({ page }) => {
    await page.goto('./?theme=dive')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dive')
    expect(await page.locator('#journey').evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('linear-gradient')
    await page.goto('./?theme=nonsense')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dive') // unknown values fall back to the saved choice
  })

  test('auto follows the device', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('./?theme=auto')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'screens')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.locator('html')).toHaveAttribute('data-theme-choice', 'auto')
  })

  test('option B keeps the 3D scenes on a light page', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'WebGL checked in Chromium')
    await page.goto('./?theme=ink')
    await expect(page.locator('.hero-screen canvas')).toBeVisible()
    expect(await page.locator('.journey-stage').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)')
  })
})
