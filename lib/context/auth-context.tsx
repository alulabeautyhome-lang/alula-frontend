'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'
import { getMyProfile } from '@/lib/api/services/users/users.service'
import { HttpError } from '@/lib/api/http/http.error'

interface AuthContextType {
  user: LoginUser | null
  token: string | null
  /** True while the initial auth check has not yet completed. */
  isLoading: boolean
  login: (user: LoginUser, token: string) => Promise<void>
  logout: () => void
  updateUser: (updatedFields: Partial<LoginUser>) => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: async () => { },
  logout: () => { },
  updateUser: () => { },
})

export function AuthProvider({
  children,
  initialUser = null,
  initialToken = null,
}: {
  children: React.ReactNode
  initialUser?: LoginUser | null
  initialToken?: string | null
}) {
  const [user, setUser] = useState<LoginUser | null>(initialUser)
  const [token, setToken] = useState<string | null>(initialToken)
  // If initialUser was pre-rendered on the server, we are not loading.
  const [isLoading, setIsLoading] = useState(!initialUser)
  const router = useRouter()

  useEffect(() => {
    const syncSession = async () => {
      const storedToken = localStorage.getItem('accessToken') || initialToken

      if (!storedToken && !initialUser) {
        setIsLoading(false)
        return
      }

      const effectiveToken = storedToken || initialToken
      if (effectiveToken) {
        setToken(effectiveToken)
        localStorage.setItem('accessToken', effectiveToken)
      }

      // Seeding cached user if not already set from server
      if (!user) {
        const cachedUserJson = localStorage.getItem('user')
        if (cachedUserJson) {
          try {
            const cachedUser = JSON.parse(cachedUserJson) as LoginUser
            setUser(cachedUser)
          } catch {
            // Ignore corrupted cache
          }
        }
      }

      // Sync session cookies to server if needed
      const currentUser = user || (initialUser ?? null)
      if (effectiveToken && currentUser) {
        try {
          await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: currentUser, token: effectiveToken }),
          })
        } catch {
          // Non-critical session sync error
        }
      }

      // Background refresh user profile
      try {
        const refreshedUser = await getMyProfile()
        setUser(refreshedUser as LoginUser)
        localStorage.setItem('user', JSON.stringify(refreshedUser))

        // Update server session cookie with refreshed profile
        if (effectiveToken) {
          fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: refreshedUser, token: effectiveToken }),
          }).catch(() => { })
        }
      } catch (error) {
        console.error('Failed to refresh user profile:', error)

        if (error instanceof HttpError && error.status === 401) {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('user')
          setUser(null)
          setToken(null)

          fetch('/api/auth/session', { method: 'DELETE' }).catch(() => { })
        }
      } finally {
        setIsLoading(false)
      }
    }

    syncSession()
  }, [])

  const login = async (newUser: LoginUser, newToken: string) => {
    localStorage.setItem('accessToken', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))

    setUser(newUser)
    setToken(newToken)

    // Sync initial user & token to session cookie
    fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: newUser, token: newToken }),
    }).catch(() => { })

    // Instantly fetch full user profile (which includes profileImage) right after login
    try {
      const fullProfile = await getMyProfile()
      const mergedUser = { ...newUser, ...(fullProfile as LoginUser) }
      setUser(mergedUser)
      localStorage.setItem('user', JSON.stringify(mergedUser))

      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: mergedUser, token: newToken }),
      })
    } catch (err) {
      console.error('Failed to fetch full user profile on login:', err)
    } finally {
      router.refresh()
    }
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')

    setUser(null)
    setToken(null)

    fetch('/api/auth/session', { method: 'DELETE' })
      .then(() => {
        router.push('/login')
        router.refresh()
      })
      .catch(() => {
        router.push('/login')
        router.refresh()
      })
  }

  const updateUser = (updatedFields: Partial<LoginUser>) => {
    setUser((prev) => {
      if (!prev) return null

      const updated = { ...prev, ...updatedFields }

      localStorage.setItem('user', JSON.stringify(updated))

      if (token) {
        fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user: updated, token }),
        }).catch(() => { })
      }

      return updated
    })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
