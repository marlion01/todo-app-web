'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Home,
  FolderOpen,
  CheckSquare,
  Users,
  Settings,
  BarChart3,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface SidebarProps {
  className?: string
}

const navigation = [
  {
    name: 'ダッシュボード',
    href: '/dashboard',
    icon: Home,
  },
  {
    name: 'ワークスペース',
    href: '/workspaces',
    icon: FolderOpen,
  },
  {
    name: 'マイTodo',
    href: '/todos',
    icon: CheckSquare,
  },
  {
    name: 'チーム',
    href: '/teams',
    icon: Users,
  },
  {
    name: '統計',
    href: '/analytics',
    icon: BarChart3,
  },
  {
    name: '設定',
    href: '/settings',
    icon: Settings,
  },
]

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div
      className={cn(
        'flex h-full flex-col bg-white border-r border-gray-200 transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-64',
        className
      )}
    >
      {/* Collapse Toggle */}
      <div className="flex justify-end p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="h-8 w-8"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Quick Actions */}
      {!isCollapsed && (
        <div className="px-3 py-2">
          <Link href="/workspaces/new">
            <Button className="w-full justify-start" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              新規作成
            </Button>
          </Link>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3">
        <nav className="space-y-1 py-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <item.icon className={cn('h-5 w-5', isCollapsed ? '' : 'mr-3')} />
                {!isCollapsed && (
                  <span className="truncate">{item.name}</span>
                )}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      {/* Recent Workspaces */}
      {!isCollapsed && (
        <div className="border-t border-gray-200 p-3">
          <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            最近のワークスペース
          </h3>
          <div className="mt-2 space-y-1">
            <Link
              href="/workspaces/work-project"
              className="flex items-center rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            >
              <div className="h-2 w-2 bg-green-500 rounded-full mr-3" />
              <span className="truncate">Work Project</span>
            </Link>
            <Link
              href="/workspaces/personal"
              className="flex items-center rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            >
              <div className="h-2 w-2 bg-blue-500 rounded-full mr-3" />
              <span className="truncate">Personal</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}