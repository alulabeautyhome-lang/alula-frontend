'use client'

import React from 'react'
import { useProviderStore } from '@/lib/providers/provider-context'
import { ProviderProfileForm } from '@/components/provider/ProviderProfileForm'

export default function ProviderProfilePage() {
  const { provider, updateProfile } = useProviderStore()

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-border/80 pb-6">
        <h1 className="font-serif text-3xl font-bold text-foreground">الملف الشخصي والمهني</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          تعديل التفاصيل العامة التي تشاهدها العميلات في صفحة الخبيرة بالمنصة
        </p>
      </div>

      <ProviderProfileForm
        provider={provider}
        onSave={data => updateProfile(data)}
      />
    </div>
  )
}
