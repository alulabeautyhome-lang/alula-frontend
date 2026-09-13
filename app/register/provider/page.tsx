'use client'

import React from 'react'
import { RegistrationWizard } from '@/components/provider/RegistrationWizard'
import { ProviderProvider } from '@/lib/providers/provider-context'

export default function RegisterProviderPage() {
  return (
    <ProviderProvider>
      <div className="min-h-screen bg-background py-6">
        <RegistrationWizard />
      </div>
    </ProviderProvider>
  )
}
