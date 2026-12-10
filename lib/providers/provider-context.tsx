'use client'

import React, { createContext, useContext, useState } from 'react'

interface ProviderContextType {
  registrationData: {
    email: string
    password: string
    confirmPassword: string
    name: string
    phone: string
    bio: string
    serviceCityId: string
    termsAccepted: boolean
  }

  updateRegistrationData: (
    data: Partial<ProviderContextType['registrationData']>,
  ) => void

  toast: string | null
  showToast: (msg: string) => void
  clearToast: () => void
}

const ProviderContext = createContext<ProviderContextType | undefined>(undefined)

export function ProviderProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [registrationData, setRegistrationData] =
    useState<ProviderContextType['registrationData']>({
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
      phone: '',
      bio: '',
      serviceCityId: '',
      termsAccepted: false,
    })

  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast(null)
    }, 3000)
  }

  const clearToast = () => {
    setToast(null)
  }

  const updateRegistrationData = (
    data: Partial<ProviderContextType['registrationData']>,
  ) => {
    setRegistrationData((prev) => ({
      ...prev,
      ...data,
    }))
  }

  return (
    <ProviderContext.Provider
      value={{
        registrationData,
        updateRegistrationData,
        toast,
        showToast,
        clearToast,
      }}
    >
      {children}
    </ProviderContext.Provider>
  )
}

export function useProviderStore() {
  const context = useContext(ProviderContext)

  if (!context) {
    throw new Error(
      'useProviderStore must be used within a ProviderProvider',
    )
  }

  return context
}
