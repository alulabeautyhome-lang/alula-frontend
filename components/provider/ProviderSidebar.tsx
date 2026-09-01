'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  Sparkles,
  MapPin,
  UserCheck,
  Settings,
  LogOut,
  X,
} from 'lucide-react'

interface ProviderSidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function ProviderSidebar({ mobileOpen, onCloseMobile }: ProviderSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const navItems = [
    { label: 'الرئيسية', href: '/provider/dashboard', icon: LayoutDashboard },
    { label: 'الحجوزات', href: '/provider/bookings', icon: CalendarDays },
    { label: 'التقويم', href: '/provider/calendar', icon: Calendar },
    { label: 'خدماتي وأسعاري', href: '/provider/services', icon: Sparkles },
    { label: 'المناطق التغطية', href: '/provider/areas', icon: MapPin },
    { label: 'ملفي الشخصي', href: '/provider/profile', icon: UserCheck },
    { label: 'الإعدادات', href: '/provider/settings', icon: Settings },
  ]

  const isActive = (href: string) => {
    if (href === '/provider/dashboard' && (pathname === '/provider' || pathname === '/provider/dashboard')) {
      return true
    }
    return pathname === href
  }

  const renderNav = (onClick?: () => void) => (
    <nav className="flex flex-col gap-1.5 p-4">
      {navItems.map(item => {
        const Icon = item.icon
        const active = isActive(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={`flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all ${
              active
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
            }`}
          >
            <Icon className={`size-5 ${active ? 'text-primary-foreground' : 'text-primary'}`} />
            <span>{item.label}</span>
          </Link>
        )
      })}

      <div className="my-4 border-t border-border/60" />

      <button
        onClick={() => {
          onClick?.()
          router.push('/')
        }}
        className="flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/30"
      >
        <LogOut className="size-5" />
        <span>تسجيل الخروج</span>
      </button>
    </nav>
  )

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-border/80 bg-card lg:block">
        <div className="sticky top-20 flex h-[calc(100vh-5rem)] flex-col justify-between overflow-y-auto">
          {renderNav()}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 start-0 z-50 w-72 max-w-[80vw] bg-card border-e border-border shadow-2xl flex flex-col justify-between animate-in slide-in-from-start">
            <div>
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <span className="font-serif text-lg font-bold text-foreground">قائمة الخبيرة</span>
                <button
                  onClick={onCloseMobile}
                  className="rounded-full p-2 text-muted-foreground hover:bg-muted"
                >
                  <X className="size-5" />
                </button>
              </div>
              {renderNav(onCloseMobile)}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
