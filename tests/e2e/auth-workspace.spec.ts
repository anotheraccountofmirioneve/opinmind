import { expect, test } from '@playwright/test'

const password = 'StrongTestPassword123!'

test('protects workspace routes from signed-out visitors', async ({ page }) => {
  await page.goto('/campaigns')
  await expect(page).toHaveURL(/\/sign-in$/)
  await expect(page.getByRole('heading', { name: 'Sign in to your workspace.' })).toBeVisible()
})

test('registers, bootstraps one workspace, restores session, signs out and resets password', async ({ page }) => {
  const email = `opinmind-${Date.now()}@example.test`
  const workspaceName = `Studio ${Date.now()}`

  await page.goto('/sign-up')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Confirm password').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()

  await expect(page.getByRole('heading', { name: 'Give your workspace a name.' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Give your workspace a name.' })).toBeVisible()
  await page.getByLabel('Workspace name').fill(workspaceName)
  await page.getByRole('button', { name: 'Create workspace' }).click()
  await expect(page).toHaveURL('http://127.0.0.1:4173/')
  await expect(page.getByRole('heading', { name: 'Your workspace.' })).toBeVisible()
  await expect(page.getByText(workspaceName)).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Your workspace.' })).toBeVisible()
  await page.getByRole('button', { name: /Sign out/ }).click()
  await expect(page).toHaveURL(/\/sign-in$/)

  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Your workspace.' })).toBeVisible()
  await expect(page.getByText(workspaceName)).toBeVisible()

  await page.getByRole('button', { name: /Sign out/ }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await page.getByLabel('Email address').fill(email)
  await page.getByRole('button', { name: 'Send reset link' }).click()
  await expect(page.getByRole('status')).toContainText('If an account exists for that email')
})
