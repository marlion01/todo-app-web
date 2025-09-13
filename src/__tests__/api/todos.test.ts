import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'

describe('/api/workspaces/:workspaceId/todos', () => {
  describe('GET /api/workspaces/:workspaceId/todos', () => {
    it('returns list of todos for workspace', async () => {
      const response = await fetch('http://localhost/api/workspaces/1/todos')
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
      expect(data).toHaveLength(2)
      
      const todo = data[0]
      expect(todo).toHaveProperty('id')
      expect(todo).toHaveProperty('title')
      expect(todo).toHaveProperty('description')
      expect(todo).toHaveProperty('status')
      expect(todo).toHaveProperty('priority')
      expect(todo).toHaveProperty('assignees')
      expect(todo).toHaveProperty('tags')
      expect(Array.isArray(todo.assignees)).toBe(true)
      expect(Array.isArray(todo.tags)).toBe(true)
    })

    it('filters todos by status', async () => {
      const response = await fetch('http://localhost/api/workspaces/1/todos?status=active')
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(Array.isArray(data)).toBe(true)
    })

    it('handles empty todo list', async () => {
      server.use(
        http.get('/api/workspaces/:workspaceId/todos', () => {
          return HttpResponse.json([])
        })
      )

      const response = await fetch('http://localhost/api/workspaces/1/todos')
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual([])
    })
  })

  describe('POST /api/workspaces/:workspaceId/todos', () => {
    it('creates new todo', async () => {
      const newTodo = {
        title: 'テストタスク',
        description: 'テスト用のタスクです',
        priority: 'medium',
        dueDate: '2023-12-31T23:59:59Z'
      }

      const response = await fetch('http://localhost/api/workspaces/1/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTodo),
      })

      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveProperty('id')
      expect(data.title).toBe('新しいタスク') // Mock response
      expect(data.status).toBe('active')
      expect(data.priority).toBe('medium')
    })

    it('handles validation errors', async () => {
      server.use(
        http.post('/api/workspaces/:workspaceId/todos', () => {
          return HttpResponse.json(
            { error: 'Validation failed', details: 'Title is required' },
            { status: 400 }
          )
        })
      )

      const response = await fetch('http://localhost/api/workspaces/1/todos', {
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

describe('/api/todos/:id', () => {
  describe('PATCH /api/todos/:id', () => {
    it('updates todo', async () => {
      const updates = {
        title: '更新されたタスク',
        status: 'completed'
      }

      const response = await fetch('http://localhost/api/todos/1', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.id).toBe('1')
      expect(data.title).toBe('更新されたタスク')
      expect(data.status).toBe('completed')
      expect(data).toHaveProperty('completedAt')
    })

    it('handles todo not found', async () => {
      server.use(
        http.patch('/api/todos/:id', () => {
          return HttpResponse.json(
            { error: 'Todo not found' },
            { status: 404 }
          )
        })
      )

      const response = await fetch('http://localhost/api/todos/999', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: 'Updated' }),
      })

      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Todo not found')
    })
  })

  describe('DELETE /api/todos/:id', () => {
    it('deletes todo', async () => {
      const response = await fetch('http://localhost/api/todos/1', {
        method: 'DELETE',
      })

      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('handles todo not found', async () => {
      server.use(
        http.delete('/api/todos/:id', () => {
          return HttpResponse.json(
            { error: 'Todo not found' },
            { status: 404 }
          )
        })
      )

      const response = await fetch('http://localhost/api/todos/999', {
        method: 'DELETE',
      })

      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Todo not found')
    })
  })
})