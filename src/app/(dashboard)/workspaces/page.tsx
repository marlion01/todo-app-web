'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Users, 
  FolderOpen, 
  MoreHorizontal,
  Settings,
  Trash2
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'
import { CreateWorkspaceDialog } from '@/components/workspaces/create-workspace-dialog'

interface Workspace {
  id: string
  name: string
  description?: string
  memberCount: number
  todoCount: number
  role: 'owner' | 'admin' | 'member'
  lastActivity: string
  color: string
}

export default function WorkspacesPage() {
  const { data: session } = useSession()
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  useEffect(() => {
    if (session?.backendToken) {
      fetchWorkspaces()
    }
  }, [session])

  const fetchWorkspaces = async () => {
    try {
      const response = await fetch('/api/workspaces', {
        headers: {
          'Authorization': `Bearer ${session?.backendToken}`,
        },
      })
      
      if (response.ok) {
        const data = await response.json()
        setWorkspaces(data)
      }
    } catch (error) {
      console.error('Failed to fetch workspaces:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredWorkspaces = workspaces.filter(workspace =>
    workspace.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workspace.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleWorkspaceCreated = (newWorkspace: Workspace) => {
    setWorkspaces(prev => [newWorkspace, ...prev])
    setIsCreateDialogOpen(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ワークスペース</h1>
          <p className="text-gray-600">チームでタスクを共有・管理しましょう</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          新規作成
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="ワークスペースを検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Workspaces Grid */}
      {filteredWorkspaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkspaces.map((workspace) => (
            <Card key={workspace.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className={`w-3 h-3 rounded-full`}
                      style={{ backgroundColor: workspace.color }}
                    />
                    <div>
                      <CardTitle className="text-lg">{workspace.name}</CardTitle>
                      {workspace.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {workspace.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Settings className="mr-2 h-4 w-4" />
                        設定
                      </DropdownMenuItem>
                      {workspace.role === 'owner' && (
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          削除
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <Users className="mr-1 h-4 w-4" />
                      {workspace.memberCount}
                    </div>
                    <div className="flex items-center">
                      <FolderOpen className="mr-1 h-4 w-4" />
                      {workspace.todoCount}
                    </div>
                  </div>
                  <Badge 
                    variant={workspace.role === 'owner' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {workspace.role === 'owner' ? 'オーナー' : 
                     workspace.role === 'admin' ? '管理者' : 'メンバー'}
                  </Badge>
                </div>

                <div className="text-xs text-gray-500 mb-4">
                  最終更新: {new Date(workspace.lastActivity).toLocaleDateString('ja-JP')}
                </div>

                <Link href={`/workspaces/${workspace.id}`}>
                  <Button className="w-full" variant="outline">
                    開く
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <FolderOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchQuery ? 'ワークスペースが見つかりません' : 'ワークスペースがありません'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchQuery 
              ? '検索条件を変更してください' 
              : '新しいワークスペースを作成してタスク管理を始めましょう'
            }
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              最初のワークスペースを作成
            </Button>
          )}
        </div>
      )}

      {/* Create Workspace Dialog */}
      <CreateWorkspaceDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onWorkspaceCreated={handleWorkspaceCreated}
      />
    </div>
  )
}