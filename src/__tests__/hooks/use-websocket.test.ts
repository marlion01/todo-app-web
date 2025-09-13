import { renderHook, act } from '@testing-library/react'
import { useWebSocket } from '@/hooks/use-websocket'
import { io } from 'socket.io-client'

// Mock socket.io-client
jest.mock('socket.io-client')

const mockIo = io as jest.MockedFunction<typeof io>
const mockSocket = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  on: jest.fn(),
  off: jest.fn(),
  emit: jest.fn(),
  connected: false,
}

describe('useWebSocket', () => {
  beforeEach(() => {
    mockIo.mockReturnValue(mockSocket as any)
    mockSocket.connect.mockClear()
    mockSocket.disconnect.mockClear()
    mockSocket.on.mockClear()
    mockSocket.off.mockClear()
    mockSocket.emit.mockClear()
  })

  it('initializes socket connection', () => {
    renderHook(() => useWebSocket())
    
    expect(mockIo).toHaveBeenCalledWith(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001', {
      autoConnect: false,
    })
  })

  it('connects to socket when enabled', () => {
    const { result } = renderHook(() => useWebSocket())
    
    act(() => {
      result.current.connect()
    })
    
    expect(mockSocket.connect).toHaveBeenCalled()
  })

  it('disconnects from socket', () => {
    const { result } = renderHook(() => useWebSocket())
    
    act(() => {
      result.current.disconnect()
    })
    
    expect(mockSocket.disconnect).toHaveBeenCalled()
  })

  it('emits events to socket', () => {
    const { result } = renderHook(() => useWebSocket())
    
    act(() => {
      result.current.emit('test-event', { data: 'test' })
    })
    
    expect(mockSocket.emit).toHaveBeenCalledWith('test-event', { data: 'test' })
  })

  it('subscribes to socket events', () => {
    const { result } = renderHook(() => useWebSocket())
    const callback = jest.fn()
    
    act(() => {
      result.current.on('test-event', callback)
    })
    
    expect(mockSocket.on).toHaveBeenCalledWith('test-event', callback)
  })

  it('unsubscribes from socket events', () => {
    const { result } = renderHook(() => useWebSocket())
    const callback = jest.fn()
    
    act(() => {
      result.current.off('test-event', callback)
    })
    
    expect(mockSocket.off).toHaveBeenCalledWith('test-event', callback)
  })

  it('cleans up on unmount', () => {
    const { unmount } = renderHook(() => useWebSocket())
    
    unmount()
    
    expect(mockSocket.disconnect).toHaveBeenCalled()
  })
})