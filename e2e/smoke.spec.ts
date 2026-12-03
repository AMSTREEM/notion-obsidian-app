import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('FORMA loads on desktop and mobile', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/FORMA/i)
  await expect(page.locator('#root')).toBeVisible()
  await expect(page.locator('#root')).not.toBeEmpty()
})

test('FORMA has no critical accessibility violations on initial load', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#root')).not.toBeEmpty()
  const results = await new AxeBuilder({ page }).analyze()
  const critical = results.violations.filter(item => item.impact === 'critical')
  expect(critical, critical.map(item => `${item.id}: ${item.help}`).join('\n')).toHaveLength(0)
})
