'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'
import { getMyProfile } from '@/lib/api/services/users/users.service'

interface AuthContextType {
  user: LoginUser | null
  token: string | null
  isLoading: boolean
  login: (user: LoginUser, token: string) => void
  logout: () => void
  updateUser: (updatedFields: Partial<LoginUser>) => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: () => { },
  logout: () => { },
  updateUser: () => { },
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedToken = localStorage.getItem('accessToken')

        if (!storedToken) {
          setIsLoading(false)
          return
        }

        setToken(storedToken)

        const currentUser = await getMyProfile()

        setUser(currentUser as LoginUser)
        localStorage.setItem('user', JSON.stringify(currentUser))
      } catch (error) {
        console.error('Failed to load current user:', error)

        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        setUser(null)
        setToken(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()
  }, [])

  const login = (newUser: LoginUser, newToken: string) => {
    localStorage.setItem('accessToken', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))

    setUser(newUser)
    setToken(newToken)
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')

    setUser(null)
    setToken(null)

    router.push('/login')
  }

  const updateUser = (updatedFields: Partial<LoginUser>) => {
    setUser((prev) => {
      if (!prev) return null

      const updated = { ...prev, ...updatedFields }

      localStorage.setItem('user', JSON.stringify(updated))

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
