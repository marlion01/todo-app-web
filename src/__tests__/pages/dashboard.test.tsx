import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import DashboardPage from '@/app/(dashboard)/dashboard/page'

// Test wrapper with providers
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}

describe('Dashboard Page', () => {
  it('renders dashboard components correctly', async () => {
    render(
      <TestWrapper>
        <DashboardPage />
      </TestWrapper>
    )

    // Check for main dashboard elements
    expect(screen.getByText('ダッシュボード')).toBeInTheDocument()
    
    // Check for stat cards
    await waitFor(() => {
      expect(screen.getByText('ワークスペース')).toBeInTheDocument()
      expect(screen.getByText('アクティブなTodo')).toBeInTheDocument()
      expect(screen.getByText('完了率')).toBeInTheDocument()
    })

    // Check for recent activity section
    expect(screen.getByText('最近のアクティビティ')).toBeInTheDocument()
  })

  it('displays stats from API', async () => {
    render(
      <TestWrapper>
        <DashboardPage />
      </TestWrapper>
    )

    // Wait for API call to complete and data to be displayed
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument() // Workspace count
      expect(screen.getByText('12')).toBeInTheDocument() // Active todos
      expect(screen.getByText('66.7%')).toBeInTheDocument() // Completion rate
    })
  })

  it('displays recent activities', async () => {
    render(
      <TestWrapper>
        <DashboardPage />
      </TestWrapper>
    )

    await waitFor(() => {
      expect(screen.getByText('タスク「新機能の設計」が作成されました')).toBeInTheDocument()
      expect(screen.getByText('タスク「バグ修正」が完了しました')).toBeInTheDocument()
      expect(screen.getByText('プロジェクトA')).toBeInTheDocument()
      expect(screen.getByText('プロジェクトB')).toBeInTheDocument()
    })
  })
})