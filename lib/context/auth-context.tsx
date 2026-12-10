'use client'

import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'
import {
  subscribeToAuthCookieMutations,
  withAuthCookieMutation,
  withAuthSessionCheck,
} from '@/lib/auth/auth-cookie-mutation'
import { requestSessionLogout } from '@/lib/auth/logout-session'
import { AuthOperationGuard } from '@/lib/auth/auth-operation'
import { getMyProfile } from '@/lib/api/services/users/users.service'

interface AuthContextType {
  user: LoginUser | null
  isLoading: boolean
  isLoggingOut: boolean
  login: (user: LoginUser) => Promise<void>
  logout: () => Promise<void>
  updateUser: (updatedFields: Partial<LoginUser>) => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isLoggingOut: false,
  login: async () => { },
  logout: async () => { },
  updateUser: () => { },
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const authGuardRef = useRef<AuthOperationGuard>(new AuthOperationGuard())
  const authMutationInProgressRef = useRef(false)
  const userRef = useRef<LoginUser | null>(null)
  const router = useRouter()

  const setCurrentUser = (nextUser: LoginUser | null) => {
    userRef.current = nextUser
    setUser(nextUser)
  }

  const requestSession = () => withAuthSessionCheck(() =>
    fetch('/api/auth/session', { cache: 'no-store' }),
  )

  const refreshSession = async () => {
    const operation = authGuardRef.current.beginLogin()
    try {
      const response = await requestSession()
      if (!authGuardRef.current.isCurrent(operation)) return

      if (response.ok) {
        const data = await response.json() as { user?: LoginUser }
        if (authGuardRef.current.isCurrent(operation)) {
          setCurrentUser(data.user ?? null)
        }
      } else if (response.status === 401) {
        const hadUser = userRef.current !== null
        setCurrentUser(null)
        if (hadUser) router.replace('/login')
      }
    } catch {
      console.error('Session verification failed; preserving current auth state')
    }
  }

  useEffect(() => subscribeToAuthCookieMutations((event) => {
    if (event.phase === 'start') {
      authMutationInProgressRef.current = true
      if (!event.local) authGuardRef.current.beginLogin()
      return
    }

    authMutationInProgressRef.current = false
    if (!event.local || !event.succeeded) {
      void refreshSession()
    }
  }), [])

  useEffect(() => {
    let cancelled = false
    const operation = authGuardRef.current.beginLogin()

    requestSession()
      .then(async (response) => {
        if (response.status === 401) return null
        if (!response.ok) throw new Error('Session verification unavailable')
        const data = await response.json() as { user?: LoginUser }
        return data.user ?? null
      })
      .then((currentUser) => {
        if (!cancelled && authGuardRef.current.isCurrent(operation)) {
          setCurrentUser(currentUser)
        }
      })
      .catch(() => {
        if (!cancelled) console.error('Session verification failed')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const handleExpiredSession = () => {
      if (authMutationInProgressRef.current) return
      void refreshSession()
    }

    window.addEventListener('auth:session-expired', handleExpiredSession)
    return () => window.removeEventListener('auth:session-expired', handleExpiredSession)
  }, [])

  const login = async (newUser: LoginUser) => {
    const operation = authGuardRef.current.beginLogin()
    setCurrentUser(newUser)

    try {
      const profile = await getMyProfile()
      if (authGuardRef.current.isCurrent(operation)) {
        setCurrentUser(profile as LoginUser)
      }
    } catch {
      // The BFF session is established by the login response; profile refresh is best effort.
    } finally {
      router.refresh()
    }
  }

  const logout = async () => {
    const operation = authGuardRef.current.beginLogout()
    if (operation === null) return

    setIsLoggingOut(true)

    try {
      await withAuthCookieMutation('logout', requestSessionLogout)
    } catch {
      console.error('Logout failed; backend confirmation was unavailable')
      toast.error('تعذر تأكيد تسجيل الخروج. قد تبقى الجلسة نشطة؛ يرجى المحاولة مرة أخرى.')
      return
    } finally {
      authGuardRef.current.finishLogout(operation)
      setIsLoggingOut(false)
    }

    if (!authGuardRef.current.isCurrent(operation)) return

    setUser(null)
    router.push('/login')
    router.refresh()
  }

  const updateUser = (updatedFields: Partial<LoginUser>) => {
    setUser((previous) => {
      const nextUser = previous ? { ...previous, ...updatedFields } : null
      userRef.current = nextUser
      return nextUser
    })
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, isLoggingOut, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
