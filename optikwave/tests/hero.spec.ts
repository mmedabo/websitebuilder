import { test, expect } from '@playwright/test'

const active = (page: import('@playwright/test').Page) => page.locator('.concept-tabs button[aria-pressed="true"]')

test.describe('hero concepts', () => {
  test('the three concepts take turns', async ({ page }) => {
    await page.clock.install()
    await page.goto('./')
    await expect(active(page)).toContainText('Fibre')
    await expect(page.locator('.hero-screen canvas')).toBeVisible()
    await page.clock.fastForward(12_500)
    await expect(active(page)).toContainText('Wavelengths')
    await page.clock.fastForward(12_500)
    await expect(active(page)).toContainText('Coherent')
    await page.clock.fastForward(12_500)
    await expect(active(page)).toContainText('Fibre')
  })

  test('a tab pins a concept and Pause stops the turn', async ({ page }) => {
    await page.clock.install()
    await page.goto('./')
    await page.locator('.concept-tabs button', { hasText: 'Coherent' }).click()
    await expect(page).toHaveURL(/[?&]hero=3/)
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
    await page.clock.fastForward(30_000)
    await expect(active(page)).toContainText('Coherent')
    await page.getByRole('button', { name: 'Play' }).click()
    await page.clock.fastForward(12_500)
    await expect(active(page)).toContainText('Fibre')
  })

  test('?hero=2 opens that concept', async ({ page }) => {
    await page.goto('./?hero=2')
    await expect(active(page)).toContainText('Wavelengths')
    await expect(page.locator('.hero')).toHaveClass(/has-concepts/)
  })

  test('the original 3D hero is one click away and back', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the Original 3D button is hidden on phones; ?hero=3d still works')
    await page.goto('./')
    await page.getByRole('button', { name: 'Original 3D' }).click()
    await expect(page).toHaveURL(/[?&]hero=3d/)
    await expect(page.locator('.hero')).not.toHaveClass(/has-concepts/)
    await page.getByRole('button', { name: 'Show the three concepts' }).click()
    await expect(page.locator('.hero')).toHaveClass(/has-concepts/)
    await expect(page).not.toHaveURL(/hero=/)
  })

  test('with reduced motion the concepts do not turn', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await page.goto('./')
    await expect(page.getByRole('button', { name: /^(Pause|Play)$/ })).toHaveCount(0)
    await page.clock.fastForward(30_000)
    await expect(active(page)).toContainText('Fibre')
  })
})

test('the hero ideas page shows the three concepts', async ({ page }) => {
  await page.goto('hero-lab/')
  await expect(page.locator('.concept-grid .lab-tile')).toHaveCount(3)
  await expect(page.locator('#concept-wavelengths')).toContainText('Ideas 03 + 04 + 08 + 05')
})
