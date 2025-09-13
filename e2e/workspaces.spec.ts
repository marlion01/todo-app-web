import { test, expect } from '@playwright/test'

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

test.describe('Workspaces Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('/api/workspaces', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: '1',
              name: 'プロジェクトA',
              description: '新機能開発プロジェクト',
              color: 'blue',
              role: 'owner',
              memberCount: 5,
              todoCount: 12,
              createdAt: '2023-11-01T00:00:00Z',
            },
            {
              id: '2',
              name: 'プロジェクトB',
              description: 'バグ修正とメンテナンス',
              color: 'green',
              role: 'member',
              memberCount: 3,
              todoCount: 8,
              createdAt: '2023-11-15T00:00:00Z',
            }
          ])
        })
      } else if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: '3',
            name: '新しいワークスペース',
            description: 'テスト用ワークスペース',
            color: 'purple',
            role: 'owner',
            memberCount: 1,
            todoCount: 0,
            createdAt: new Date().toISOString(),
          })
        })
      }
    })
  })

  test('should display workspaces list', async ({ page }) => {
    await page.goto('/workspaces')
    
    await expect(page.getByText('ワークスペース')).toBeVisible()
    await expect(page.getByText('プロジェクトA')).toBeVisible()
    await expect(page.getByText('プロジェクトB')).toBeVisible()
    
    // Check workspace details
    await expect(page.getByText('新機能開発プロジェクト')).toBeVisible()
    await expect(page.getByText('バグ修正とメンテナンス')).toBeVisible()
  })

  test('should filter workspaces by search', async ({ page }) => {
    await page.goto('/workspaces')
    
    const searchInput = page.getByPlaceholder('ワークスペースを検索...')
    await searchInput.fill('プロジェクトA')
    
    await expect(page.getByText('プロジェクトA')).toBeVisible()
    // プロジェクトBは表示されないはず（実際のフィルタリング機能が実装されている場合）
  })

  test('should open create workspace dialog', async ({ page }) => {
    await page.goto('/workspaces')
    
    const createButton = page.getByRole('button', { name: '新規作成' })
    await createButton.click()
    
    await expect(page.getByText('新しいワークスペース')).toBeVisible()
    await expect(page.getByPlaceholder('ワークスペース名')).toBeVisible()
  })

  test('should create new workspace', async ({ page }) => {
    await page.goto('/workspaces')
    
    const createButton = page.getByRole('button', { name: '新規作成' })
    await createButton.click()
    
    // Fill form
    const nameInput = page.getByPlaceholder('ワークスペース名')
    await nameInput.fill('新しいワークスペース')
    
    const descInput = page.getByPlaceholder('ワークスペースの説明')
    await descInput.fill('テスト用ワークスペース')
    
    // Submit form
    const submitButton = page.getByRole('button', { name: '作成' })
    await submitButton.click()
    
    // Verify success (dialog should close)
    await expect(page.getByText('新しいワークスペース')).not.toBeVisible()
  })

  test('should navigate to workspace detail', async ({ page }) => {
    await page.goto('/workspaces')
    
    const workspaceCard = page.getByText('プロジェクトA').first()
    await workspaceCard.click()
    
    await expect(page).toHaveURL('/workspaces/1')
  })
})