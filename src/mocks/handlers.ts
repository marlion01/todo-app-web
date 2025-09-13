import { http, HttpResponse } from 'msw'

// Mock API responses
export const handlers = [
  // Auth endpoints
  http.post('/api/auth/login', () => {
    return HttpResponse.json({
      user: {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
      },
      token: 'mock-jwt-token',
    })
  }),

  http.post('/api/auth/logout', () => {
    return HttpResponse.json({ success: true })
  }),

  http.get('/api/auth/me', () => {
    return HttpResponse.json({
      id: '1',
      email: 'test@example.com',
      name: 'Test User',
    })
  }),

  // Dashboard endpoints
  http.get('/api/dashboard/stats', () => {
    return HttpResponse.json({
      workspaces: 3,
      activeTodos: 12,
      completedTodos: 24,
      completionRate: 66.7,
    })
  }),

  http.get('/api/dashboard/recent-activity', () => {
    return HttpResponse.json([
      {
        id: '1',
        type: 'todo_created',
        message: 'タスク「新機能の設計」が作成されました',
        workspace: 'プロジェクトA',
        timestamp: '2023-12-01T10:00:00Z',
      },
      {
        id: '2',
        type: 'todo_completed',
        message: 'タスク「バグ修正」が完了しました',
        workspace: 'プロジェクトB',
        timestamp: '2023-12-01T09:30:00Z',
      },
    ])
  }),

  // Workspace endpoints
  http.get('/api/workspaces', () => {
    return HttpResponse.json([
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
      },
    ])
  }),

  http.post('/api/workspaces', () => {
    return HttpResponse.json({
      id: '3',
      name: '新しいワークスペース',
      description: 'テスト用ワークスペース',
      color: 'purple',
      role: 'owner',
      memberCount: 1,
      todoCount: 0,
      createdAt: new Date().toISOString(),
    })
  }),

  http.get('/api/workspaces/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      name: 'プロジェクトA',
      description: '新機能開発プロジェクト',
      color: 'blue',
      role: 'owner',
      members: [
        { id: '1', name: 'Test User', email: 'test@example.com', role: 'owner' },
        { id: '2', name: 'Member User', email: 'member@example.com', role: 'member' },
      ],
      settings: {
        allowMemberInvite: true,
        requireApproval: false,
      },
    })
  }),

  // Todo endpoints
  http.get('/api/workspaces/:workspaceId/todos', () => {
    return HttpResponse.json([
      {
        id: '1',
        title: 'UIの実装',
        description: 'ダッシュボードのUIを実装する',
        status: 'active',
        priority: 'high',
        dueDate: '2023-12-15T23:59:59Z',
        assignees: [
          { id: '1', name: 'Test User', email: 'test@example.com' },
        ],
        tags: ['フロントエンド', 'UI/UX'],
        createdAt: '2023-12-01T00:00:00Z',
      },
      {
        id: '2',
        title: 'APIの設計',
        description: 'RESTful APIの設計を行う',
        status: 'completed',
        priority: 'medium',
        dueDate: '2023-12-10T23:59:59Z',
        assignees: [
          { id: '2', name: 'Member User', email: 'member@example.com' },
        ],
        tags: ['バックエンド', 'API'],
        createdAt: '2023-11-28T00:00:00Z',
        completedAt: '2023-12-01T10:00:00Z',
      },
    ])
  }),

  http.post('/api/workspaces/:workspaceId/todos', () => {
    return HttpResponse.json({
      id: '3',
      title: '新しいタスク',
      description: 'テスト用のタスク',
      status: 'active',
      priority: 'medium',
      assignees: [],
      tags: [],
      createdAt: new Date().toISOString(),
    })
  }),

  http.patch('/api/todos/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      title: '更新されたタスク',
      status: 'completed',
      completedAt: new Date().toISOString(),
    })
  }),

  http.delete('/api/todos/:id', () => {
    return HttpResponse.json({ success: true })
  }),
]