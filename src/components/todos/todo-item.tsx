'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Calendar,
  User,
  MoreHorizontal,
  Edit,
  Trash2,
  Flag,
  Clock,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  assignees: Array<{
    id: string
    name: string
    avatar?: string
  }>
  tags: string[]
  createdAt: string
  updatedAt: string
}

interface TodoItemProps {
  todo: Todo
  onUpdate: (todoId: string, updates: Partial<Todo>) => void
}

const priorityColors = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

const priorityLabels = {
  low: '低',
  medium: '中',
  high: '高',
}

export function TodoItem({ todo, onUpdate }: TodoItemProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  const handleCompletedChange = async (completed: boolean) => {
    setIsUpdating(true)
    try {
      await onUpdate(todo.id, { completed })
    } finally {
      setIsUpdating(false)
    }
  }

  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed
  const isDueSoon = todo.dueDate && 
    new Date(todo.dueDate) <= new Date(Date.now() + 24 * 60 * 60 * 1000) && 
    new Date(todo.dueDate) >= new Date() && 
    !todo.completed

  return (
    <Card className={cn(
      'transition-all duration-200',
      todo.completed && 'opacity-75',
      isOverdue && 'border-red-200',
      isDueSoon && 'border-yellow-200'
    )}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          {/* Checkbox */}
          <div className="pt-1">
            <Checkbox
              checked={todo.completed}
              onCheckedChange={handleCompletedChange}
              disabled={isUpdating}
              className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className={cn(
                  'text-sm font-medium',
                  todo.completed && 'line-through text-gray-500'
                )}>
                  {todo.title}
                </h3>
                
                {todo.description && (
                  <p className={cn(
                    'text-sm text-gray-600 mt-1',
                    todo.completed && 'text-gray-400'
                  )}>
                    {todo.description}
                  </p>
                )}

                {/* Meta Information */}
                <div className="flex items-center flex-wrap gap-2 mt-3">
                  {/* Priority */}
                  <Badge
                    variant="secondary"
                    className={cn('text-xs', priorityColors[todo.priority])}
                  >
                    <Flag className="mr-1 h-3 w-3" />
                    {priorityLabels[todo.priority]}優先度
                  </Badge>

                  {/* Due Date */}
                  {todo.dueDate && (
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-xs',
                        isOverdue && 'border-red-500 text-red-700',
                        isDueSoon && 'border-yellow-500 text-yellow-700'
                      )}
                    >
                      <Calendar className="mr-1 h-3 w-3" />
                      {new Date(todo.dueDate).toLocaleDateString('ja-JP')}
                    </Badge>
                  )}

                  {/* Tags */}
                  {todo.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}

                  {/* Created Date */}
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="mr-1 h-3 w-3" />
                    {new Date(todo.createdAt).toLocaleDateString('ja-JP')}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 ml-4">
                {/* Assignees */}
                {todo.assignees.length > 0 && (
                  <div className="flex -space-x-2">
                    {todo.assignees.slice(0, 3).map((assignee) => (
                      <Avatar key={assignee.id} className="h-6 w-6 border-2 border-white">
                        <AvatarImage src={assignee.avatar} alt={assignee.name} />
                        <AvatarFallback className="text-xs">
                          {assignee.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {todo.assignees.length > 3 && (
                      <div className="h-6 w-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                        <span className="text-xs text-gray-600">
                          +{todo.assignees.length - 3}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* More Actions */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      編集
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <User className="mr-2 h-4 w-4" />
                      担当者を変更
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="mr-2 h-4 w-4" />
                      削除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}