import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8791'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          // バックエンドのOAuthエンドポイントと連携
          const response = await fetch(`${BACKEND_URL}/auth/google/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              access_token: account.access_token,
              id_token: account.id_token,
              user: {
                id: user.id,
                email: user.email,
                name: user.name,
                image: user.image,
              },
            }),
          })

          if (response.ok) {
            const backendUser = await response.json()
            // ユーザー情報をセッションに保存
            user.backendToken = backendUser.token
            user.backendId = backendUser.user.id
            return true
          }
        } catch (error) {
          console.error('Backend authentication error:', error)
        }
      }
      return false
    },
    async jwt({ token, user, account }) {
      if (user && account) {
        token.backendToken = user.backendToken
        token.backendId = user.backendId
        token.accessToken = account.access_token
      }
      return token
    },
    async session({ session, token }) {
      session.backendToken = token.backendToken as string
      session.user.id = token.backendId as string
      return session
    },
  },
  pages: {
    signIn: '/',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
}