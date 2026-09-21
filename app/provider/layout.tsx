'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/context/auth-context'
import { ProviderProvider, useProviderStore } from '@/lib/providers/provider-context'
import { ProviderHeader } from '@/components/provider/ProviderHeader'
import { ProviderSidebar } from '@/components/provider/ProviderSidebar'
import { ToastNotification } from '@/components/provider/UIStateWrapper'

function DashboardInnerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const { toast, clearToast } = useProviderStore()

  const role = user?.role?.toUpperCase()

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace('/login')
      } else if (role === 'ADMIN') {
        router.replace('/admin')
      } else if (role !== 'PROVIDER') {
        router.replace('/profile/personal')
      }
    }
  }, [user, role, isLoading, router])

  if (isLoading || !user || role !== 'PROVIDER') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground">
            {isLoading
              ? 'جارٍ التحقق من الصلاحيات...'
              : !user
              ? 'جاري تحويل الزائر إلى صفحة تسجيل الدخول...'
              : 'جاري إعادة التوجيه...'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <ProviderHeader onToggleMobileSidebar={() => setMobileSidebarOpen(true)} />

      <div className="flex flex-1">
        <ProviderSidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full overflow-hidden">
          {children}
        </main>
      </div>

      {toast && <ToastNotification message={toast} onClose={clearToast} />}
    </div>
  )
}

export default function ProviderDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProviderProvider>
      <DashboardInnerLayout>{children}</DashboardInnerLayout>
    </ProviderProvider>
  )
}
