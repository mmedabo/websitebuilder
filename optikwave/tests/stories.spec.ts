import { test, expect, type Page } from '@playwright/test'

// Scroll to a fraction of a story's scroll length.
async function at(page: Page, id: string, k: number) {
  await page.evaluate(
    ([id, k]) => {
      const el = document.getElementById(id as string)!
      const top = el.getBoundingClientRect().top + scrollY
      scrollTo({ top: top + (el.offsetHeight - innerHeight) * (k as number), behavior: 'instant' })
    },
    [id, k],
  )
}

test.describe('scroll stories', () => {
  test('the page loads three pinned stories without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto('scroll-stories/')
    await expect(page.locator('section.story')).toHaveCount(3)
    await expect(page.locator('.story-pin')).toHaveCount(3)
    expect(errors).toEqual([])
  })

  test('scrolling drives Build the node, forwards and backwards', async ({ page }) => {
    await page.goto('scroll-stories/')
    const story = page.locator('#build-the-node')
    await at(page, 'build-the-node', 0.02)
    await expect(story).toHaveAttribute('data-step', '0')
    await at(page, 'build-the-node', 0.62)
    await expect(story).toHaveAttribute('data-step', '4')
    await expect(story.locator('.story-step.is-on')).toContainText('OLP')
    await expect.poll(() => story.locator('.node-board').last().evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.9)
    await at(page, 'build-the-node', 0.05)
    await expect(story).toHaveAttribute('data-step', '0')
    await expect.poll(() => story.locator('.node-board').last().evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThan(0.05)
  })

  test('Five chassis grows the rack slot from 1U to 5U', async ({ page }) => {
    await page.goto('scroll-stories/')
    const slot = page.locator('#five-chassis .rack-slot')
    await at(page, 'five-chassis', 0)
    await expect(page.locator('#five-chassis .rack-name')).toHaveText('UTP1800-1U')
    const small = await slot.evaluate((el) => el.getBoundingClientRect().height)
    await at(page, 'five-chassis', 1)
    await expect(page.locator('#five-chassis .rack-name')).toHaveText('UTP1200-5U')
    const big = await slot.evaluate((el) => el.getBoundingClientRect().height)
    expect(big / small).toBeGreaterThan(4.5)
    expect(big / small).toBeLessThan(5.5)
  })

  test('with reduced motion the stories become stills', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('scroll-stories/')
    await expect(page.locator('.story-pin')).toHaveCount(0)
    await expect(page.locator('#strip-the-fibre .story-stills li')).toHaveCount(5)
  })
})
