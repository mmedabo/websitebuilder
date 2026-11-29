import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

// WCAG 2.1 A and AA in desktop and mobile Chromium. Reduced motion: no text mid-fade.
test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium only')
test.use({ reducedMotion: 'reduce' })

for (const path of ['./', 'present/', 'present/#3', 'audit/', 'datasheet/', 'datasheet/utp1800-2u/', 'datasheet/mc-x101/', 'datasheet/boards/', 'hero-lab/', 'scroll-stories/', './?theme=screens', './?theme=ink', './?theme=dive', 'present/?theme=screens#5', 'datasheet/mc-x101/?theme=screens', 'audit/?theme=ink']) {
  test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' })
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`)).toEqual([])
  })
}
