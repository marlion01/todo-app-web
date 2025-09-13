import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signIn } from 'next-auth/react'
import { LoginForm } from '@/components/auth/login-form'

// Mock next-auth
jest.mock('next-auth/react')

const mockSignIn = signIn as jest.MockedFunction<typeof signIn>

describe('LoginForm', () => {
  beforeEach(() => {
    mockSignIn.mockClear()
  })

  it('renders login form correctly', () => {
    render(<LoginForm />)
    
    expect(screen.getByText('Todo Sharing App')).toBeInTheDocument()
    expect(screen.getByText('チームでTodoを共有しよう')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /googleでサインイン/i })).toBeInTheDocument()
  })

  it('calls signIn when Google button is clicked', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)
    
    const googleButton = screen.getByRole('button', { name: /googleでサインイン/i })
    await user.click(googleButton)
    
    expect(mockSignIn).toHaveBeenCalledWith('google')
  })

  it('displays loading state when signing in', async () => {
    mockSignIn.mockImplementation(() => new Promise(() => {})) // Never resolves
    const user = userEvent.setup()
    
    render(<LoginForm />)
    
    const googleButton = screen.getByRole('button', { name: /googleでサインイン/i })
    await user.click(googleButton)
    
    expect(screen.getByText('サインイン中...')).toBeInTheDocument()
  })
})