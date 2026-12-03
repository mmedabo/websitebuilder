import { test, expect, type Page } from '@playwright/test'

// Bring one card to the reading line: the middle of the screen, or of the part below the drawing on phones.
const show = (page: Page, id: string) =>
  page.evaluate((id) => {
    const r = document.querySelector(`[data-stage="${id}"]`)!.getBoundingClientRect()
    const s = document.querySelector('.pf-stage')!.getBoundingClientRect()
    const v = innerWidth < 900 ? s.bottom + (innerHeight - s.bottom) / 2 : innerHeight / 2
    scrollBy({ top: r.top + r.height / 2 - v, behavior: 'instant' })
  }, id)

test.describe('Photon flow sample', () => {
  test('loads the link drawing and every stage card, without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto('photon-flow/')
    await expect(page.locator('h1')).toContainText('Follow the light')
    await expect(page.locator('.pf-stage svg')).toHaveAttribute('data-active', 'overview')
    await expect(page.locator('.pf-card')).toHaveCount(10)
    expect(errors).toEqual([])
  })

  test('scrolling zooms to each stage and draws a photon line to each board', async ({ page }) => {
    await page.goto('photon-flow/')
    const svg = page.locator('.pf-stage svg')
    const start = await svg.getAttribute('viewBox')
    await show(page, 'transponder')
    await expect(svg).toHaveAttribute('data-active', 'transponder')
    await expect(page.locator('canvas.pf-lines')).toHaveAttribute('data-links', '4')
    expect(await svg.getAttribute('viewBox')).not.toBe(start)
    await show(page, 'roadm')
    await expect(svg).toHaveAttribute('data-active', 'roadm')
    await expect(page.locator('[data-id="roadm"]')).toHaveClass(/is-on/)
    await expect(page.locator('[data-id="mux"]')).not.toHaveClass(/is-on/)
    await expect(page.locator('canvas.pf-lines')).toHaveAttribute('data-links', '2')
  })

  test('reduced motion still shows the stages and lines, without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('photon-flow/')
    await show(page, 'span')
    await expect(page.locator('.pf-stage svg')).toHaveAttribute('data-active', 'span')
    await expect(page.locator('canvas.pf-lines')).toHaveAttribute('data-links', '4')
    expect(errors).toEqual([])
  })
})
