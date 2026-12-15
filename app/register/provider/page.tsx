'use client'

import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { RegistrationWizard } from '@/components/provider/RegistrationWizard'
import { ProviderProvider } from '@/lib/providers/provider-context'
import { useAuth } from '@/lib/context/auth-context'
import { getAuthenticatedHomePath } from '@/lib/auth/auth-redirect'

export default function RegisterProviderPage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && user) router.replace(getAuthenticatedHomePath(user))
  }, [isLoading, router, user])

  if (isLoading || user) {
    return <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">{isLoading ? 'جارٍ التحقق من الجلسة…' : 'جارٍ تحويلك إلى الصفحة المناسبة…'}</div>
  }

  return (
    <ProviderProvider>
      <div className="min-h-screen bg-background py-6">
        <RegistrationWizard />
      </div>
    </ProviderProvider>
  )
}
