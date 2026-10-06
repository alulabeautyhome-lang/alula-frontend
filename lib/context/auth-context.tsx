'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'
import { getMyProfile } from '@/lib/api/services/users/users.service'

interface AuthContextType {
  user: LoginUser | null
  isLoading: boolean
  login: (user: LoginUser) => Promise<void>
  logout: () => void
  updateUser: (updatedFields: Partial<LoginUser>) => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => { },
  logout: () => { },
  updateUser: () => { },
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let cancelled = false

    fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return null
        const data = await response.json() as { user?: LoginUser }
        return data.user ?? null
      })
      .then((currentUser) => {
        if (!cancelled) setUser(currentUser)
      })
      .catch(() => {
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const handleExpiredSession = () => {
      if (user) {
        setUser(null)
        router.replace('/login')
      }
    }

    window.addEventListener('auth:session-expired', handleExpiredSession)
    return () => window.removeEventListener('auth:session-expired', handleExpiredSession)
  }, [user, router])

  const login = async (newUser: LoginUser) => {
    setUser(newUser)

    try {
      const profile = await getMyProfile()
      setUser(profile as LoginUser)
    } catch {
      // The BFF session is established by the login response; profile refresh is best effort.
    } finally {
      router.refresh()
    }
  }

  const logout = () => {
    setUser(null)

    fetch('/api/auth/session', { method: 'DELETE' })
      .catch(() => { })
      .finally(() => {
        router.push('/login')
        router.refresh()
      })
  }

  const updateUser = (updatedFields: Partial<LoginUser>) => {
    setUser((previous) => previous ? { ...previous, ...updatedFields } : null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
