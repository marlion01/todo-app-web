import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('should display login page for unauthenticated users', async ({ page }) => {
    await page.goto('/')
    
    // Check if redirected to login or login form is displayed
    await expect(page.getByText('Todo Sharing App')).toBeVisible()
    await expect(page.getByText('チームでTodoを共有しよう')).toBeVisible()
    await expect(page.getByRole('button', { name: /googleでサインイン/i })).toBeVisible()
  })

  test('should handle Google OAuth login attempt', async ({ page }) => {
    await page.goto('/')
    
    // Mock the OAuth flow
    const googleButton = page.getByRole('button', { name: /googleでサインイン/i })
    
    // Click should trigger OAuth flow (we can't test actual OAuth in E2E)
    await googleButton.click()
    
    // Verify loading state appears
    await expect(page.getByText('サインイン中...')).toBeVisible()
  })
})

test.describe('Protected Routes', () => {
  test('should redirect to login for protected routes', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Should redirect to login page
    await expect(page.getByText('Todo Sharing App')).toBeVisible()
  })

  test('should redirect to login for workspace routes', async ({ page }) => {
    await page.goto('/workspaces')
    
    // Should redirect to login page
    await expect(page.getByText('Todo Sharing App')).toBeVisible()
  })
})