'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { X, Download, Smartphone } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    // PWAがすでにインストールされているかチェック
    const checkIfInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                          (window.navigator as any).standalone ||
                          document.referrer.includes('android-app://')
      
      setIsInstalled(isStandalone)
    }

    checkIfInstalled()

    // インストール可能になったときのハンドラー
    const handleBeforeInstallPrompt = (e: Event) => {
      // デフォルトの表示を防ぐ
      e.preventDefault()
      
      const beforeInstallPromptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(beforeInstallPromptEvent)
      
      // ユーザーがまだプロンプトを却下していない場合のみ表示
      const hasPromptBeenDismissed = localStorage.getItem('pwa-install-dismissed')
      if (!hasPromptBeenDismissed && !isInstalled) {
        setIsVisible(true)
      }
    }

    // PWAがインストールされたときのハンドラー
    const handleAppInstalled = () => {
      console.log('PWA was installed')
      setIsVisible(false)
      setDeferredPrompt(null)
      setIsInstalled(true)
      localStorage.removeItem('pwa-install-dismissed')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [isInstalled])

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      return
    }

    try {
      // インストールプロンプトを表示
      await deferredPrompt.prompt()
      
      // ユーザーの選択を待つ
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        console.log('User accepted the PWA install prompt')
      } else {
        console.log('User dismissed the PWA install prompt')
        localStorage.setItem('pwa-install-dismissed', 'true')
      }
      
      setDeferredPrompt(null)
      setIsVisible(false)
    } catch (error) {
      console.error('Error installing PWA:', error)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    localStorage.setItem('pwa-install-dismissed', 'true')
  }

  const handleShowAgain = () => {
    localStorage.removeItem('pwa-install-dismissed')
    setIsVisible(true)
  }

  // インストール済みの場合は何も表示しない
  if (isInstalled) {
    return null
  }

  // 却下された場合のミニボタン
  if (!isVisible && localStorage.getItem('pwa-install-dismissed')) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleShowAgain}
        className="fixed bottom-4 right-4 z-50 shadow-lg"
      >
        <Download className="mr-2 h-4 w-4" />
        アプリをインストール
      </Button>
    )
  }

  // インストールプロンプトが利用できない場合は表示しない
  if (!isVisible || !deferredPrompt) {
    return null
  }

  return (
    <Card className="fixed bottom-4 left-4 right-4 z-50 shadow-lg border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50 max-w-sm mx-auto md:left-auto md:right-4 md:mx-0">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <Smartphone className="h-6 w-6 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 mb-1">
              アプリをインストール
            </h3>
            <p className="text-xs text-gray-600 mb-3">
              ホーム画面に追加して、より快適にご利用いただけます
            </p>
            <div className="flex space-x-2">
              <Button
                size="sm"
                onClick={handleInstallClick}
                className="flex-1 text-xs h-8"
              >
                <Download className="mr-1 h-3 w-3" />
                インストール
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDismiss}
                className="flex-1 text-xs h-8"
              >
                後で
              </Button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 hover:bg-gray-200 rounded"
          >
            <X className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      </CardContent>
    </Card>
  )
}