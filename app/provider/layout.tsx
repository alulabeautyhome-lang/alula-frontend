'use client'

import React, { useState } from 'react'
import { ProviderProvider, useProviderStore } from '@/lib/provider-context'
import { ProviderHeader } from '@/components/provider/ProviderHeader'
import { ProviderSidebar } from '@/components/provider/ProviderSidebar'
import { ToastNotification } from '@/components/provider/UIStateWrapper'

function DashboardInnerLayout({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const { toast, clearToast } = useProviderStore()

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
