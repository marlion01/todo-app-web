const CACHE_NAME = 'todo-app-v1'
const STATIC_CACHE = 'static-v1'
const DYNAMIC_CACHE = 'dynamic-v1'

// キャッシュするファイル一覧
const STATIC_FILES = [
  '/',
  '/dashboard',
  '/workspaces',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  // 必要に応じて他の静的ファイルを追加
]

// インストール時の処理
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...')
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching static files')
        return cache.addAll(STATIC_FILES)
      })
      .then(() => {
        console.log('Service Worker: Installation complete')
        return self.skipWaiting()
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error)
      })
  )
})

// アクティベート時の処理
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...')
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => {
              return cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE
            })
            .map((cacheName) => {
              console.log('Service Worker: Deleting old cache', cacheName)
              return caches.delete(cacheName)
            })
        )
      })
      .then(() => {
        console.log('Service Worker: Activation complete')
        return self.clients.claim()
      })
  )
})

// フェッチイベントの処理
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // API リクエストは除外（常にネットワークから取得）
  if (url.pathname.startsWith('/api/')) {
    return
  }

  // WebSocketリクエストは除外
  if (request.url.includes('socket.io')) {
    return
  }

  // Chrome拡張のリクエストは除外
  if (url.protocol === 'chrome-extension:') {
    return
  }

  event.respondWith(
    caches.match(request)
      .then((response) => {
        // キャッシュに存在する場合はそれを返す
        if (response) {
          console.log('Service Worker: Cache hit', request.url)
          return response
        }

        // キャッシュに存在しない場合はネットワークから取得
        return fetch(request)
          .then((response) => {
            // レスポンスが有効でない場合はそのまま返す
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response
            }

            // レスポンスをクローンしてキャッシュに保存
            const responseToCache = response.clone()
            
            caches.open(DYNAMIC_CACHE)
              .then((cache) => {
                console.log('Service Worker: Caching new resource', request.url)
                cache.put(request, responseToCache)
              })

            return response
          })
          .catch((error) => {
            console.error('Service Worker: Fetch failed', error)
            
            // オフライン時のフォールバック
            if (request.destination === 'document') {
              return caches.match('/')
            }
            
            throw error
          })
      })
  )
})

// バックグラウンド同期
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync', event.tag)
  
  if (event.tag === 'background-sync-todos') {
    event.waitUntil(syncTodos())
  }
})

// プッシュ通知の処理
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received')
  
  let notificationData = {}
  
  if (event.data) {
    try {
      notificationData = event.data.json()
    } catch (e) {
      notificationData = {
        title: 'Todo 共有アプリ',
        body: event.data.text() || '新しい通知があります'
      }
    }
  }

  const options = {
    body: notificationData.body || '新しい通知があります',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    tag: notificationData.tag || 'general',
    data: notificationData.data || {},
    actions: [
      {
        action: 'open',
        title: '開く',
        icon: '/icon-72x72.png'
      },
      {
        action: 'close',
        title: '閉じる',
        icon: '/icon-72x72.png'
      }
    ],
    requireInteraction: notificationData.requireInteraction || false,
    silent: false,
    vibrate: [200, 100, 200],
    timestamp: Date.now()
  }

  event.waitUntil(
    self.registration.showNotification(
      notificationData.title || 'Todo 共有アプリ',
      options
    )
  )
})

// 通知クリック時の処理
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked', event)
  
  event.notification.close()

  const action = event.action
  const notificationData = event.notification.data || {}

  if (action === 'close') {
    return
  }

  // 通知クリック時にアプリを開く
  const urlToOpen = action === 'open' 
    ? notificationData.url || '/dashboard'
    : '/dashboard'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // 既にアプリが開かれているタブがあるか確認
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus()
          }
        }

        // 開いているタブがない場合は新しいタブを開く
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen)
        }
      })
  )
})

// Todoの同期処理
async function syncTodos() {
  try {
    console.log('Service Worker: Syncing todos...')
    
    // IndexedDBから未同期のデータを取得
    const unsynced = await getUnsyncedTodos()
    
    for (const todo of unsynced) {
      try {
        const response = await fetch('/api/todos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(todo)
        })

        if (response.ok) {
          await markTodoAsSynced(todo.id)
          console.log('Service Worker: Todo synced', todo.id)
        }
      } catch (error) {
        console.error('Service Worker: Failed to sync todo', todo.id, error)
      }
    }
  } catch (error) {
    console.error('Service Worker: Sync failed', error)
  }
}

// IndexedDBから未同期のTodoを取得（簡略化）
async function getUnsyncedTodos() {
  // 実際の実装ではIndexedDBを使用
  return []
}

// Todoを同期済みとしてマーク（簡略化）
async function markTodoAsSynced(todoId) {
  // 実際の実装ではIndexedDBを使用
  console.log('Marking todo as synced:', todoId)
}