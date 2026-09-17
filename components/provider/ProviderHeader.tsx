'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/lib/context/auth-context'
import {
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Menu,
} from 'lucide-react'

interface ProviderHeaderProps {
  onToggleMobileSidebar: () => void
}

function getRoleLabel(role?: string) {
  if (!role) return ''
  switch (role.toUpperCase()) {
    case 'PROVIDER':
      return 'مزودة خدمة'
    case 'ADMIN':
      return 'مسؤول النظام'
    case 'CLIENT':
    case 'CUSTOMER':
      return 'عميلة'
    default:
      return role
  }
}

export function ProviderHeader({ onToggleMobileSidebar }: ProviderHeaderProps) {
  const { user, logout } = useAuth()

  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Left: Mobile toggle + Brand */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleMobileSidebar}
            className="rounded-xl border border-border p-2 text-muted-foreground lg:hidden hover:bg-muted"
            aria-label="القائمة"
          >
            <Menu className="size-5" />
          </button>

          <Link href="/provider/dashboard" className="flex items-center gap-2.5">
            <Image
              src="/logo3.jpg"
              alt="العلا بيوتي هوم"
              width={160}
              height={55}
              priority
              className="h-auto w-32 sm:w-36 object-contain"
            />
            <span className="hidden sm:inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              لوحة الخبيرة
            </span>
          </Link>
        </div>

        {/* Right: Notifications + Account */}
        <div className="flex items-center gap-3">

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setNotificationsOpen(o => !o); setMenuOpen(false) }}
              className="relative rounded-full border border-border/80 p-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="الإشعارات"
            >
              <Bell className="size-4" />
            </button>

            {notificationsOpen && (
              <div className="absolute end-0 mt-2 w-72 sm:w-80 rounded-2xl border border-border bg-card p-4 shadow-xl z-50 text-xs">
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="font-bold text-foreground">الإشعارات</span>
                </div>
                <p className="mt-4 text-center text-muted-foreground">لا توجد إشعارات جديدة</p>
              </div>
            )}
          </div>

          {/* Account Dropdown */}
          <div className="relative">
            <button
              onClick={() => { setMenuOpen(o => !o); setNotificationsOpen(false) }}
              className="flex items-center gap-2.5 rounded-full border border-border/80 p-1.5 pe-3 transition-colors hover:bg-secondary"
            >
              <div className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-secondary">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <User className="size-4 text-primary" />
                )}
              </div>
              <div className="hidden text-start lg:block">
                <p className="text-xs font-bold text-foreground leading-tight">{user?.name ?? '—'}</p>
                <p className="text-[10px] text-muted-foreground">{getRoleLabel(user?.role)}</p>
              </div>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>

            {menuOpen && (
              <div className="absolute end-0 mt-2 w-56 rounded-2xl border border-border bg-card p-2 shadow-xl z-50 text-xs">
                <div className="border-b border-border px-3 py-2 text-start">
                  <p className="font-bold text-foreground">{user?.name}</p>
                  <p className="text-muted-foreground text-[11px] truncate">{user?.email}</p>
                </div>
                <div className="mt-1 space-y-0.5">
                  <Link
                    href="/provider/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    <User className="size-4 text-primary" />
                    الملف الشخصي
                  </Link>
                  <Link
                    href="/provider/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    <Settings className="size-4 text-primary" />
                    إعدادات الحساب
                  </Link>
                  <button
                    onClick={() => { setMenuOpen(false); logout() }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-rose-600 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <LogOut className="size-4" />
                    تسجيل الخروج
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  )
}
