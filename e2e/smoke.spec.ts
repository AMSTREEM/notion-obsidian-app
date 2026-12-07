import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('KNIGHTFALL loads on desktop and mobile', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/KNIGHTFALL/i)
  await expect(page.locator('#root')).toBeVisible()
  await expect(page.locator('#root')).not.toBeEmpty()
})

test('KNIGHTFALL has no critical accessibility violations on initial load', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#root')).not.toBeEmpty()
  const results = await new AxeBuilder({ page }).analyze()
  const critical = results.violations.filter(item => item.impact === 'critical')
  expect(critical, critical.map(item => `${item.id}: ${item.help}`).join('\n')).toHaveLength(0)
})


test('new users can understand and switch between sign-in and account creation', async ({ page }) => {
  await page.goto('/')
  if (await page.getByLabel('Email address').count() === 0) {
    await expect(page.getByText(/cloud setup/i)).toBeVisible()
    test.skip(true, 'Authentication form requires Supabase environment variables, which are not configured in CI.')
  }
  await expect(page.getByLabel('Email address')).toBeVisible()
  await expect(page.getByLabel('Password')).toBeVisible()
  await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()

  await page.getByRole('button', { name: 'Create an account' }).click()
  await expect(page.getByRole('heading').first()).toContainText('your own space')
  await expect(page.getByLabel('Password')).toHaveAttribute('minlength', '8')
  await expect(page.getByRole('button', { name: /create account/i })).toBeVisible()

  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading').first()).toContainText('you back')
})

test('mobile account access has no horizontal page overflow', async ({ page }) => {
  await page.goto('/')
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflows).toBe(false)
})
