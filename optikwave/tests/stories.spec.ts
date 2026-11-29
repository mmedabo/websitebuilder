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
  test('the page loads six pinned stories without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto('scroll-stories/')
    await expect(page.locator('section.story')).toHaveCount(6)
    await expect(page.locator('.story-pin')).toHaveCount(6)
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

  test('Fill the band counts up to 38.4 Tb/s', async ({ page }) => {
    await page.goto('scroll-stories/')
    await at(page, 'fill-the-band', 0.38)
    await expect(page.locator('#fill-the-band .band-total strong')).toHaveText('19.2 Tb/s')
    await expect(page.locator('#fill-the-band .band-total span')).toContainText('96 × 200G')
    await at(page, 'fill-the-band', 1)
    await expect(page.locator('#fill-the-band .band-total strong')).toHaveText('38.4 Tb/s')
  })

  test('with reduced motion the stories become stills', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('scroll-stories/')
    await expect(page.locator('.story-pin')).toHaveCount(0)
    await expect(page.locator('#strip-the-fibre .story-stills li')).toHaveCount(5)
  })
})

test.describe('story prototypes', () => {
  test('?stories=all puts the three stories in the home page', async ({ page }) => {
    await page.goto('./?stories=all')
    await expect(page.locator('main section.story')).toHaveCount(3)
    await expect(page.locator('#strip-the-fibre + #journey')).toHaveCount(1)
    await expect(page.locator('#platform .explorer')).toHaveCount(0)
  })

  test('?stories=rack swaps only the chassis tabs', async ({ page }) => {
    await page.goto('./?stories=rack')
    await expect(page.locator('main section.story')).toHaveCount(1)
    await expect(page.locator('#platform #five-chassis')).toHaveCount(1)
    await expect(page.locator('#platform .explorer')).toHaveCount(0)
  })

  test('the default home page has no stories', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('main section.story')).toHaveCount(0)
    await expect(page.locator('#platform .explorer')).toHaveCount(1)
  })

  test('the prototypes page previews the four options without saving their choices', async ({ page }) => {
    await page.goto('./?theme=ink')
    await page.goto('prototypes/')
    await expect(page.locator('.proto-card')).toHaveCount(4)
    await expect(page.locator('.proto-frame iframe')).toHaveCount(6)
    await expect(page.locator('#option-4 iframe').first()).toHaveAttribute('src', /theme=dark&embed=1$/)
    // Let the previews load; a preview with ?theme=dark must not change the saved choice.
    await page.locator('#option-4').scrollIntoViewIfNeeded()
    for (const f of page.frames()) await f.waitForLoadState('load')
    await expect.poll(() => page.frames().filter((f) => /theme=dark&embed=1/.test(f.url())).length).toBe(1)
    const dark = page.frames().find((f) => /theme=dark&embed=1/.test(f.url()))!
    await expect.poll(() => dark.evaluate(() => document.documentElement.dataset.theme)).toBe('dark')
    expect(await page.evaluate(() => localStorage.getItem('ow-theme'))).toBe('ink')
  })
})
