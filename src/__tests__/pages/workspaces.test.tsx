import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import WorkspacesPage from '@/app/(dashboard)/workspaces/page'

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

describe('Workspaces Page', () => {
  it('renders workspaces list correctly', async () => {
    render(
      <TestWrapper>
        <WorkspacesPage />
      </TestWrapper>
    )

    expect(screen.getByText('ワークスペース')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('ワークスペースを検索...')).toBeInTheDocument()
    expect(screen.getByText('新規作成')).toBeInTheDocument()

    // Wait for workspaces to load
    await waitFor(() => {
      expect(screen.getByText('プロジェクトA')).toBeInTheDocument()
      expect(screen.getByText('プロジェクトB')).toBeInTheDocument()
    })
  })

  it('displays workspace details correctly', async () => {
    render(
      <TestWrapper>
        <WorkspacesPage />
      </TestWrapper>
    )

    await waitFor(() => {
      // Check workspace details
      expect(screen.getByText('新機能開発プロジェクト')).toBeInTheDocument()
      expect(screen.getByText('バグ修正とメンテナンス')).toBeInTheDocument()
      expect(screen.getByText('Owner')).toBeInTheDocument()
      expect(screen.getByText('Member')).toBeInTheDocument()
    })
  })

  it('handles search functionality', async () => {
    const user = userEvent.setup()
    render(
      <TestWrapper>
        <WorkspacesPage />
      </TestWrapper>
    )

    const searchInput = screen.getByPlaceholderText('ワークスペースを検索...')
    
    await user.type(searchInput, 'プロジェクトA')
    expect(searchInput).toHaveValue('プロジェクトA')
  })

  it('opens create workspace dialog', async () => {
    const user = userEvent.setup()
    render(
      <TestWrapper>
        <WorkspacesPage />
      </TestWrapper>
    )

    const createButton = screen.getByText('新規作成')
    await user.click(createButton)

    await waitFor(() => {
      expect(screen.getByText('新しいワークスペース')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('ワークスペース名')).toBeInTheDocument()
    })
  })
})