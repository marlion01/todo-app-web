import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '@/components/ui/input'

describe('Input', () => {
  it('renders correctly', () => {
    render(<Input placeholder="テスト入力" />)
    
    expect(screen.getByPlaceholderText('テスト入力')).toBeInTheDocument()
  })

  it('handles value changes', async () => {
    const handleChange = jest.fn()
    const user = userEvent.setup()
    
    render(<Input onChange={handleChange} />)
    
    const input = screen.getByRole('textbox')
    await user.type(input, 'テスト文字列')
    
    expect(handleChange).toHaveBeenCalled()
    expect(input).toHaveValue('テスト文字列')
  })

  it('can be disabled', () => {
    render(<Input disabled placeholder="無効な入力" />)
    
    const input = screen.getByRole('textbox')
    expect(input).toBeDisabled()
  })

  it('supports different types', () => {
    render(<Input type="password" />)
    
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('type', 'password')
  })

  it('applies className prop', () => {
    render(<Input className="custom-class" />)
    
    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('custom-class')
  })

  it('forwards ref correctly', () => {
    const ref = jest.fn()
    render(<Input ref={ref} />)
    
    expect(ref).toHaveBeenCalled()
  })
})