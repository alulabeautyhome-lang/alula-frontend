'use client'

import React from 'react'
import { ProviderProvider } from '@/lib/provider-context'
import { RegistrationWizard } from '@/components/provider/RegistrationWizard'

export default function RegisterProviderPage() {
  return (
    <ProviderProvider>
      <div className="min-h-screen bg-background py-6">
        <RegistrationWizard />
      </div>
    </ProviderProvider>
  )
}
