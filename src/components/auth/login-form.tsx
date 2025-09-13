'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { GoogleIcon } from './google-icon'

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    try {
      await signIn('google', { callbackUrl: '/dashboard' })
    } catch (error) {
      console.error('Sign in error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle>ログイン</CardTitle>
        <p className="text-sm text-gray-600">
          Googleアカウントでログインしてください
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full"
          variant="outline"
        >
          <GoogleIcon className="mr-2 h-4 w-4" />
          {isLoading ? 'ログイン中...' : 'Googleでログイン'}
        </Button>
        
        <div className="text-center text-sm text-gray-500">
          <p>
            ログインすることで、
            <br />
            利用規約とプライバシーポリシーに同意したものとみなされます
          </p>
        </div>
      </CardContent>
    </Card>
  )
}