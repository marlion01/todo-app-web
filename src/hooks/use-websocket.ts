'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { io, Socket } from 'socket.io-client'

interface WebSocketMessage {
  type: string
  payload: any
  timestamp: string
}

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void
  onConnect?: () => void
  onDisconnect?: () => void
  onError?: (error: any) => void
}

export function useWebSocket(workspaceId?: string, options: UseWebSocketOptions = {}) {
  const { data: session } = useSession()
  const [isConnected, setIsConnected] = useState(false)
  const [reconnectAttempts, setReconnectAttempts] = useState(0)
  const socketRef = useRef<Socket | null>(null)
  const { onMessage, onConnect, onDisconnect, onError } = options

  useEffect(() => {
    if (!session?.backendToken || !workspaceId) {
      return
    }

    const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8791'

    // Socket.io接続を作成
    const socket = io(WEBSOCKET_URL, {
      auth: {
        token: session.backendToken,
        workspaceId,
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    })

    socketRef.current = socket

    // 接続イベントハンドラー
    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id)
      setIsConnected(true)
      setReconnectAttempts(0)
      onConnect?.()

      // ワークスペースに参加
      socket.emit('join_workspace', { workspaceId })
    })

    socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason)
      setIsConnected(false)
      onDisconnect?.()
    })

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error)
      setReconnectAttempts(prev => prev + 1)
      onError?.(error)
    })

    socket.on('reconnect', (attemptNumber) => {
      console.log('WebSocket reconnected after', attemptNumber, 'attempts')
      setReconnectAttempts(0)
    })

    socket.on('reconnect_error', (error) => {
      console.error('WebSocket reconnection error:', error)
      setReconnectAttempts(prev => prev + 1)
    })

    socket.on('reconnect_failed', () => {
      console.error('WebSocket reconnection failed')
      onError?.(new Error('Reconnection failed'))
    })

    // メッセージハンドラー
    socket.on('message', (message: WebSocketMessage) => {
      console.log('WebSocket message received:', message)
      onMessage?.(message)
    })

    // Todo関連イベント
    socket.on('todo_created', (payload) => {
      onMessage?.({
        type: 'todo_created',
        payload,
        timestamp: new Date().toISOString(),
      })
    })

    socket.on('todo_updated', (payload) => {
      onMessage?.({
        type: 'todo_updated',
        payload,
        timestamp: new Date().toISOString(),
      })
    })

    socket.on('todo_deleted', (payload) => {
      onMessage?.({
        type: 'todo_deleted',
        payload,
        timestamp: new Date().toISOString(),
      })
    })

    // ユーザーアクティビティイベント
    socket.on('user_typing', (payload) => {
      onMessage?.({
        type: 'user_typing',
        payload,
        timestamp: new Date().toISOString(),
      })
    })

    socket.on('user_joined', (payload) => {
      onMessage?.({
        type: 'user_joined',
        payload,
        timestamp: new Date().toISOString(),
      })
    })

    socket.on('user_left', (payload) => {
      onMessage?.({
        type: 'user_left',
        payload,
        timestamp: new Date().toISOString(),
      })
    })

    return () => {
      console.log('Cleaning up WebSocket connection')
      socket.disconnect()
      socketRef.current = null
      setIsConnected(false)
    }
  }, [session?.backendToken, workspaceId, onMessage, onConnect, onDisconnect, onError])

  const sendMessage = (type: string, payload: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(type, payload)
    } else {
      console.warn('WebSocket not connected, cannot send message:', { type, payload })
    }
  }

  const joinWorkspace = (newWorkspaceId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('join_workspace', { workspaceId: newWorkspaceId })
    }
  }

  const leaveWorkspace = (oldWorkspaceId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('leave_workspace', { workspaceId: oldWorkspaceId })
    }
  }

  const emitUserTyping = (todoId: string, isTyping: boolean) => {
    sendMessage('user_typing', {
      todoId,
      isTyping,
      userId: session?.user?.id,
    })
  }

  return {
    isConnected,
    reconnectAttempts,
    sendMessage,
    joinWorkspace,
    leaveWorkspace,
    emitUserTyping,
    socket: socketRef.current,
  }
}