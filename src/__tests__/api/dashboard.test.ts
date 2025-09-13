import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'

describe('/api/dashboard/stats', () => {
  it('returns dashboard statistics', async () => {
    const response = await fetch('http://localhost/api/dashboard/stats')
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({
      workspaces: 3,
      activeTodos: 12,
      completedTodos: 24,
      completionRate: 66.7,
    })
  })

  it('handles server errors gracefully', async () => {
    // Override the handler to return an error
    server.use(
      http.get('/api/dashboard/stats', () => {
        return HttpResponse.json(
          { error: 'Internal Server Error' },
          { status: 500 }
        )
      })
    )

    const response = await fetch('http://localhost/api/dashboard/stats')
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Internal Server Error' })
  })
})

describe('/api/dashboard/recent-activity', () => {
  it('returns recent activities', async () => {
    const response = await fetch('http://localhost/api/dashboard/recent-activity')
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(Array.isArray(data)).toBe(true)
    expect(data).toHaveLength(2)
    expect(data[0]).toHaveProperty('id')
    expect(data[0]).toHaveProperty('type')
    expect(data[0]).toHaveProperty('message')
    expect(data[0]).toHaveProperty('workspace')
    expect(data[0]).toHaveProperty('timestamp')
  })

  it('returns empty array when no activities', async () => {
    server.use(
      http.get('/api/dashboard/recent-activity', () => {
        return HttpResponse.json([])
      })
    )

    const response = await fetch('http://localhost/api/dashboard/recent-activity')
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual([])
  })
})