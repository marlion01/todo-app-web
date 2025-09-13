import { test, expect } from '@playwright/test'

// Mock authentication for dashboard tests
test.use({
  storageState: {
    cookies: [],
    origins: [
      {
        origin: 'http://localhost:3000',
        localStorage: [
          {
            name: 'next-auth.session-token',
            value: 'mock-session-token'
          }
        ]
      }
    ]
  }
})

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    // Mock API endpoints
    await page.route('/api/dashboard/stats', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          workspaces: 3,
          activeTodos: 12,
          completedTodos: 24,
          completionRate: 66.7,
        })
      })
    })

    await page.route('/api/dashboard/recent-activity', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: '1',
            type: 'todo_created',
            message: 'タスク「新機能の設計」が作成されました',
            workspace: 'プロジェクトA',
            timestamp: '2023-12-01T10:00:00Z',
          }
        ])
      })
    })
  })

  test('should display dashboard with stats', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Check page title
    await expect(page.getByText('ダッシュボード')).toBeVisible()
    
    // Check stat cards
    await expect(page.getByText('ワークスペース')).toBeVisible()
    await expect(page.getByText('3')).toBeVisible()
    
    await expect(page.getByText('アクティブなTodo')).toBeVisible()
    await expect(page.getByText('12')).toBeVisible()
    
    await expect(page.getByText('完了率')).toBeVisible()
    await expect(page.getByText('66.7%')).toBeVisible()
  })

  test('should display recent activity', async ({ page }) => {
    await page.goto('/dashboard')
    
    await expect(page.getByText('最近のアクティビティ')).toBeVisible()
    await expect(page.getByText('タスク「新機能の設計」が作成されました')).toBeVisible()
    await expect(page.getByText('プロジェクトA')).toBeVisible()
  })

  test('should navigate to workspaces', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Click on workspace navigation
    const workspacesLink = page.getByRole('link', { name: 'ワークスペース' })
    await workspacesLink.click()
    
    await expect(page).toHaveURL('/workspaces')
  })
})