import { test, expect, type Page } from '@playwright/test'

function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  return errors
}

test.describe('pages load', () => {
  for (const [path, heading] of [
    ['./', 'Global optical networking vendor'],
    ['present/', 'Show the light'],
    ['audit/', 'What a visitor sees on optikwave.com today'],
    ['datasheet/', 'Every spec, on one page per product'],
    ['hero-lab/', 'Ten ideas for the hero, side by side'],
    ['scroll-stories/', 'Scroll, and the hardware tells its own story'],
    ['prototypes/', 'Four ways to use the scroll stories'],
  ]) {
    test(`${path} renders without errors`, async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(path)
      await expect(page.locator('h1')).toContainText(heading)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
      // The prototypes page embeds six previews; wait for each frame to load (see a11y.spec).
      if (path.startsWith('prototypes')) for (const f of page.frames()) await f.waitForLoadState('load')
      else await page.waitForLoadState('networkidle')
      expect(errors).toEqual([])
    })
  }

  test('every image loads', async ({ page }) => {
    await page.goto('./')
    // Lazy images load once scrolled into view.
    for (const img of await page.locator('img').all()) await img.scrollIntoViewIfNeeded()
    await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src))).toEqual([])
  })

  test('no sideways scroll', async ({ page }) => {
    for (const path of ['./', 'present/', 'audit/', 'datasheet/', 'datasheet/mc-x101/', 'hero-lab/']) {
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
    }
  })
})

test.describe('home page', () => {
  test('nav links reach their sections', async ({ page, isMobile }) => {
    await page.goto('./')
    for (const id of ['journey', 'platform', 'planner', 'solutions', 'partners', 'contact']) {
      if (isMobile) await page.locator('.nav-toggle').click()
      await page.locator(`.nav-links a[href="#${id}"]`).click()
      await expect(page).toHaveURL(new RegExp(`#${id}$`))
      await expect(page.locator(`#${id} h2`).first()).toBeInViewport()
      if (isMobile) await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'false')
    }
  })

  test('the journey follows the step on screen', async ({ page }) => {
    await page.goto('./')
    for (const [id, n] of [['transponder', 1], ['roadm', 5], ['receive', 7]] as const) {
      // The step in the middle band of the screen is the active one.
      await page.locator(`#step-${id}`).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await expect(page.locator(`#step-${id}`)).toHaveClass(/is-active/)
      await expect(page.locator('.journey-dots li').nth(n)).toHaveClass(/is-on/)
    }
  })

  test('cutting the fibre moves traffic to the standby fibre', async ({ page }) => {
    await page.goto('./#step-span')
    const btn = page.locator('#step-span button')
    await btn.click()
    await expect(btn).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#step-span .demo-status')).toContainText('standby fibre')
    await btn.click()
    await expect(page.locator('#step-span .demo-status')).toContainText('working fibre')
  })

  test('a weak channel shows in the spectrum', async ({ page }) => {
    await page.goto('./#step-monitor')
    await page.locator('#step-monitor button').click()
    await expect(page.locator('#step-monitor .demo-status')).toContainText('Channel 6 is low')
    await expect(page.locator('#step-monitor .spectrum-bar').nth(5)).toHaveAttribute('height', '18')
  })

  test('chassis tabs switch the specs', async ({ page, isMobile }) => {
    await page.goto('./#platform')
    await page.locator('#tab-utp1800-2u').click()
    await expect(page.locator('#chassis-panel h3')).toHaveText('UTP1800-2U')
    await expect(page.locator('#chassis-panel')).toContainText('12.8T')
    if (!isMobile) {
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('#chassis-panel h3')).toHaveText('UTP1200-1U')
      await expect(page.locator('#tab-utp1200-1u')).toBeFocused()
    }
  })

  test('board filter shows the right boards', async ({ page }) => {
    await page.goto('./#boards')
    await expect(page.locator('.board')).toHaveCount(17)
    await page.locator('.filter button', { hasText: 'Optical layer' }).click()
    await expect(page.locator('.board')).toHaveCount(8)
    await expect(page.locator('.board h3').first()).toHaveText('OA · EDFA')
  })
})

test.describe('capacity planner', () => {
  // [rate, mux, capacity, reason]
  const CASES: [string, string, string, RegExp][] = [
    ['800G', 'OMD96', '38.4 Tb/s', /Limited by the band.*48 channels/],
    ['400G', 'OMD40', '16 Tb/s', /Limited by the MUX: OMD40/],
    ['200G', 'OMD96', '19.2 Tb/s', /Limited by the MUX: OMD96/],
    ['200G', 'OMD48', '9.6 Tb/s', /Limited by the MUX: OMD48/],
  ]
  for (const [rate, mux, total, why] of CASES) {
    test(`${rate} with ${mux} gives ${total}`, async ({ page }) => {
      await page.goto('./#planner')
      await page.locator('.seg label', { hasText: rate }).click()
      await page.locator('.seg label', { hasText: mux }).click()
      await expect(page.getByTestId('capacity')).toHaveText(total)
      await expect(page.locator('.limit')).toContainText(why)
      await expect(page.locator('.planner-out a.btn')).toHaveAttribute('href', new RegExp(encodeURIComponent(mux)))
    })
  }
})

test.describe('presentation', () => {
  test('keys and buttons move between slides', async ({ page, isMobile }) => {
    await page.goto('present/')
    await expect(page.locator('.deck-count')).toHaveText('1 / 9')
    if (!isMobile) {
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('.deck-count')).toHaveText('2 / 9')
      await expect(page).toHaveURL(/#2$/)
      await page.keyboard.press('End')
      await expect(page.locator('.deck-count')).toHaveText('9 / 9')
      await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
    }
    await page.goto('present/#4')
    await expect(page.locator('h1')).toHaveText('A vendor, not a parts broker')
    await page.getByRole('button', { name: 'Previous' }).click()
    await expect(page.locator('h1')).toHaveText('Follow one wavelength')
  })
})

test.describe('fallbacks', () => {
  test.use({ reducedMotion: 'reduce' })
  test('reduced motion shows the flat diagram instead of 3D', async ({ page }) => {
    await page.goto('./#journey')
    await expect(page.locator('.journey-stage .link-diagram')).toBeVisible()
    await expect(page.locator('.journey-canvas')).toHaveCount(0)
  })
})

test.describe('hero ideas', () => {
  test('ten live samples, each opens large', async ({ page }) => {
    await page.goto('hero-lab/')
    await expect(page.locator('.lab-grid .lab-tile canvas')).toHaveCount(10)
    // A sample draws something: the centre pixel area is not all background.
    const tile = page.locator('#idea-prism canvas')
    await tile.scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        tile.evaluate((cv: HTMLCanvasElement) => {
          const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data
          let lit = 0
          for (let i = 0; i < d.length; i += 4 * 37) if (d[i] + d[i + 1] + d[i + 2] > 120) lit++
          return lit
        }),
      )
      .toBeGreaterThan(20)
    await page.locator('#idea-dive button').click()
    await expect(page.locator('dialog.lab-dialog')).toBeVisible()
    await expect(page.locator('dialog .lab-title')).toHaveText('Dive into the fibre')
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(page.locator('dialog.lab-dialog')).toBeHidden()
  })
})
