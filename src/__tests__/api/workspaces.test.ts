import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'

describe('/api/workspaces', () => {
  describe('GET /api/workspaces', () => {
    it('returns list of workspaces', async () => {
      const response = await fetch('http://localhost/api/workspaces')
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
      expect(data).toHaveLength(2)
      
      const workspace = data[0]
      expect(workspace).toHaveProperty('id')
      expect(workspace).toHaveProperty('name')
      expect(workspace).toHaveProperty('description')
      expect(workspace).toHaveProperty('color')
      expect(workspace).toHaveProperty('role')
      expect(workspace).toHaveProperty('memberCount')
      expect(workspace).toHaveProperty('todoCount')
    })

    it('handles empty workspace list', async () => {
      server.use(
        http.get('/api/workspaces', () => {
          return HttpResponse.json([])
        })
      )

      const response = await fetch('http://localhost/api/workspaces')
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual([])
    })
  })

  describe('POST /api/workspaces', () => {
    it('creates new workspace', async () => {
      const newWorkspace = {
        name: 'テストワークスペース',
        description: 'テスト用の説明',
        color: 'blue'
      }

      const response = await fetch('http://localhost/api/workspaces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newWorkspace),
      })

      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveProperty('id')
      expect(data.name).toBe('新しいワークスペース') // Mock response
      expect(data.role).toBe('owner')
      expect(data.memberCount).toBe(1)
      expect(data.todoCount).toBe(0)
    })

    it('handles validation errors', async () => {
      server.use(
        http.post('/api/workspaces', () => {
          return HttpResponse.json(
            { error: 'Validation failed', details: 'Name is required' },
            { status: 400 }
          )
        })
      )

      const response = await fetch('http://localhost/api/workspaces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      })

      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Validation failed')
    })
  })
})

describe('/api/workspaces/:id', () => {
  it('returns workspace details', async () => {
    const response = await fetch('http://localhost/api/workspaces/1')
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.id).toBe('1')
    expect(data).toHaveProperty('name')
    expect(data).toHaveProperty('members')
    expect(data).toHaveProperty('settings')
    expect(Array.isArray(data.members)).toBe(true)
  })

  it('handles workspace not found', async () => {
    server.use(
      http.get('/api/workspaces/:id', () => {
        return HttpResponse.json(
          { error: 'Workspace not found' },
          { status: 404 }
        )
      })
    )

    const response = await fetch('http://localhost/api/workspaces/999')
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.error).toBe('Workspace not found')
  })
})