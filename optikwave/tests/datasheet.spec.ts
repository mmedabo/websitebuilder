import { test, expect } from '@playwright/test'

const IDS = ['utp1800-1u', 'utp1800-2u', 'utp1200-1u', 'utp1200-2u', 'utp1200-5u', 'boards', 'mc-b101', 'mc-x101', 'mc-g101', 'mc-c101']

test.describe('datasheets', () => {
  for (const id of IDS) {
    test(`${id} has its own address, title and specs`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(String(e)))
      await page.goto(`datasheet/${id}/`)
      const name = (await page.locator('#sheet-title').textContent())!
      await expect(page).toHaveTitle(new RegExp(`^${name} datasheet`))
      await expect(page.locator('.sheet-figures dd')).toHaveCount(4)
      await expect(page.locator('.sd svg')).toBeVisible()
      await expect(page.locator('.sheet-foot')).toContainText('Source:')
      expect(await page.locator('.spec-table tr, .grid-table tbody tr').count()).toBeGreaterThan(4)
      expect(errors).toEqual([])
    })
  }

  test('values stay as the source writes them, with a review flag', async ({ page }) => {
    await page.goto('datasheet/mc-x101/')
    const row = page.locator('.spec-table tr', { hasText: 'Power consumption' })
    await expect(row.locator('td')).toHaveText('Low power consumption 5 Walt')
    await expect(row.locator('.flag')).toBeVisible()
    await expect(page.locator('.sheet-notes li')).toHaveCount(4)
    await page.getByRole('button', { name: /Review notes/ }).click()
    await expect(row.locator('.flag')).toBeHidden()
    await expect(page.locator('.sheet-notes')).toBeHidden()
  })

  test('the reach chart follows the optics table', async ({ page }) => {
    await page.goto('datasheet/mc-x101/')
    await expect(page.locator('.reach li')).toHaveCount(4)
    await expect(page.locator('.reach li').last()).toContainText('80Km')
  })

  test('the chassis diagram shows the slots and airflow', async ({ page }) => {
    await page.goto('datasheet/utp1200-5u/')
    await expect(page.locator('.sd-slot')).toHaveCount(19)
    await expect(page.locator('.sd-slot.is-opt')).toHaveCount(3)
    await expect(page.locator('.sd figcaption')).toContainText('Left-right ventilation')
  })

  test('print shows only the sheet, on white', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'print emulation checked in Chromium')
    await page.goto('datasheet/utp1800-2u/')
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.ds-actions')).toBeHidden()
    await expect(page.locator('.ds-bar')).toBeHidden()
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)')
    const pdf = await page.pdf({ format: 'A4', printBackground: true })
    // Count pages in the PDF: a datasheet stays short.
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
    expect(pages).toBeGreaterThan(0)
    expect(pages).toBeLessThanOrEqual(3)
  })

  test('copy link puts the address on the clipboard', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permission is Chromium only')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('datasheet/mc-b101/')
    await page.getByRole('button', { name: 'Copy link' }).click()
    await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/datasheet\/mc-b101\/$/)
  })
})

test.describe('datasheet library', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('datasheet/')
  })

  test('lists every datasheet', async ({ page }) => {
    await expect(page.locator('.sheet-cards a')).toHaveCount(IDS.length)
  })

  test('the finder narrows the chassis', async ({ page }) => {
    await expect(page.locator('.fit-list li')).toHaveCount(5)
    await page.locator('.finder label', { hasText: 'Coherent transport' }).click()
    await expect(page.locator('.fit-list strong')).toHaveText(['UTP1800-1U', 'UTP1800-2U'])
    await page.locator('.finder label', { hasText: /^8$/ }).click()
    await expect(page.locator('.fit-list strong')).toHaveText(['UTP1800-2U'])
    await page.locator('.finder label', { hasText: 'More than 8' }).click()
    await expect(page.locator('.finder-out')).toContainText('No chassis matches')
    await page.getByRole('button', { name: 'Start again' }).click()
    await expect(page.locator('.fit-list li')).toHaveCount(5)
  })

  test('Differences only hides the shared rows', async ({ page }) => {
    const table = page.locator('table.compare')
    await expect(table.locator('thead a')).toHaveText(['UTP1800-1U', 'UTP1800-2U'])
    const before = await table.locator('tbody tr').count()
    await page.locator('label.check input').check()
    await expect(table.locator('tr.is-same')).toHaveCount(0)
    await expect.poll(() => table.locator('tbody tr').count()).toBeLessThan(before)
    // Same cooling in both UTP1800 chassis: hidden. Different weight: shown.
    await expect(table.locator('tbody tr', { hasText: 'Cooling' })).toHaveCount(0)
    await expect(table.locator('tbody tr', { hasText: 'Weight' })).toBeVisible()
    await expect(page.locator('.lib-count', { hasText: 'shared rows hidden' })).toBeVisible()
  })

  test('values that only differ in wording count as the same', async ({ page }) => {
    // "8" (UTP1800-2U) and "8 Slots" (UTP1200-2U) mean the same.
    await page.locator('.filter button', { hasText: 'UTP1800-1U' }).click()
    await page.locator('.filter button', { hasText: 'UTP1200-2U' }).click()
    await expect(page.locator('table.compare tbody tr', { hasText: 'Number of slots' })).toHaveClass(/is-same/)
  })

  test('the status line says when every row differs', async ({ page }) => {
    await page.locator('.filter button', { hasText: 'UTP1800-1U' }).click()
    await page.locator('.filter button', { hasText: 'UTP1200-5U' }).click()
    await expect(page.locator('.lib-count', { hasText: 'nothing to hide' })).toBeVisible()
  })

  test('search finds specs across sheets, whatever the dash', async ({ page }) => {
    const box = page.getByPlaceholder('Search specs')
    await box.fill('QSFP-DD')
    await expect(page.locator('.hits li').first()).toBeVisible()
    await box.fill('-72 vdc')
    await expect(page.locator('.hits strong').first()).toHaveText(/UTP1[28]00/)
    await box.fill('80km')
    await expect(page.locator('.hits strong')).toContainText(['MC-X101'])
  })
})

test('site links reach the datasheets', async ({ page }) => {
  await page.goto('./')
  // The end of the rack story shows the UTP1200-5U and its datasheet link.
  await page.evaluate(() => {
    const el = document.getElementById('five-chassis')!
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight, behavior: 'instant' })
  })
  await page.getByRole('link', { name: 'UTP1200-5U datasheet' }).click()
  await expect(page).toHaveURL(/datasheet\/utp1200-5u\/$/)
  await expect(page.locator('#sheet-title')).toHaveText('UTP1200-5U')
})
