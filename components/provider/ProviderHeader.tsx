'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, usePathname } from 'next/navigation'
import { useProviderStore } from '@/lib/providers/provider-context'
import { ProviderStatus } from '@/lib/mock/types'
import {
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  ShieldAlert,
  CheckCircle2,
  Clock,
  XCircle,
  Menu,
  X,
  Sparkles,
} from 'lucide-react'

interface ProviderHeaderProps {
  onToggleMobileSidebar: () => void
}

export function ProviderHeader({ onToggleMobileSidebar }: ProviderHeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { provider, setProviderStatus } = useProviderStore()

  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [statusMenuOpen, setStatusMenuOpen] = useState(false)

  const handleLogout = () => {
    router.push('/')
  }

  const statusConfig: Record<
    ProviderStatus,
    { label: string; bg: string; text: string; icon: React.FC<{ className?: string }> }
  > = {
    approved: { label: 'حساب مفعل (معتمد)', bg: 'bg-emerald-500/10 border-emerald-500/30', text: 'text-emerald-700 dark:text-emerald-400', icon: CheckCircle2 },
    pending: { label: 'قيد المراجعة', bg: 'bg-amber-500/10 border-amber-500/30', text: 'text-amber-700 dark:text-amber-400', icon: Clock },
    rejected: { label: 'مرفوض', bg: 'bg-rose-500/10 border-rose-500/30', text: 'text-rose-700 dark:text-rose-400', icon: XCircle },
    suspended: { label: 'معلق موقتاً', bg: 'bg-slate-500/10 border-slate-500/30', text: 'text-slate-700 dark:text-slate-400', icon: ShieldAlert },
  }

  const currentStatus = statusConfig[provider.status] || statusConfig.approved
  const StatusIcon = currentStatus.icon

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left Side (Desktop/Mobile Toggle & Brand) */}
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

        {/* Right Side Tools & Account Menu */}
        <div className="flex items-center gap-3">

          {/* Demo Status Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setStatusMenuOpen(!statusMenuOpen)}
              className={`hidden md:flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90 ${currentStatus.bg} ${currentStatus.text}`}
              title="تغيير الحالة تجريبياً"
            >
              <StatusIcon className="size-3.5" />
              <span>{currentStatus.label}</span>
              <ChevronDown className="size-3 opacity-60" />
            </button>

            {statusMenuOpen && (
              <div className="absolute end-0 mt-2 w-56 rounded-2xl border border-border bg-card p-2 shadow-xl z-50 text-xs animate-in fade-in">
                <p className="px-3 py-1.5 font-bold text-muted-foreground text-[10px] uppercase">
                  تبديل الحالة للنموذج التجريبي:
                </p>
                {(['approved', 'pending', 'rejected', 'suspended'] as ProviderStatus[]).map(st => (
                  <button
                    key={st}
                    onClick={() => {
                      setProviderStatus(st)
                      setStatusMenuOpen(false)
                      if (st === 'pending') router.push('/provider/pending')
                      else router.push('/provider/dashboard')
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-start font-medium transition-colors ${
                      provider.status === st ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-foreground'
                    }`}
                  >
                    <span>{statusConfig[st].label}</span>
                    {provider.status === st && <CheckCircle2 className="size-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Placeholder Icon */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative rounded-full border border-border/80 p-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="الإشعارات"
            >
              <Bell className="size-4" />
              <span className="absolute top-1.5 end-1.5 size-2 rounded-full bg-primary" />
            </button>

            {notificationsOpen && (
              <div className="absolute end-0 mt-2 w-72 sm:w-80 rounded-2xl border border-border bg-card p-4 shadow-xl z-50 text-xs">
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="font-bold text-foreground">الإشعارات</span>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary font-semibold">٢ جديدة</span>
                </div>
                <div className="mt-3 space-y-2.5 max-h-60 overflow-y-auto">
                  <div className="rounded-xl bg-secondary/50 p-2.5 space-y-1">
                    <p className="font-semibold text-foreground">طلب حجز جديد #ALU-8921</p>
                    <p className="text-muted-foreground text-[11px]">أمل العلي طلبت مكياج عروس ملكي غداً الساعة ٠٥:٠٠ مساءً</p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-2.5 space-y-1">
                    <p className="font-semibold text-foreground">تم قبول تقييمك الجديد ⭐ ٥.٠</p>
                    <p className="text-muted-foreground text-[11px]">مكتمل من نورة الشمري: "شغل رائع جداً وثابت"</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Account Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2.5 rounded-full border border-border/80 p-1.5 pe-3 transition-colors hover:bg-secondary"
            >
              <div className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-secondary">
                {provider.image ? (
                  <img src={provider.image} alt={provider.name} className="h-full w-full object-cover" />
                ) : (
                  <User className="size-4 text-primary" />
                )}
              </div>
              <div className="hidden text-start lg:block">
                <p className="text-xs font-bold text-foreground leading-tight">{provider.name}</p>
                <p className="text-[10px] text-muted-foreground">{provider.cityName}</p>
              </div>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>

            {menuOpen && (
              <div className="absolute end-0 mt-2 w-56 rounded-2xl border border-border bg-card p-2 shadow-xl z-50 text-xs">
                <div className="border-b border-border px-3 py-2 text-start">
                  <p className="font-bold text-foreground">{provider.name}</p>
                  <p className="text-muted-foreground text-[11px] truncate">{provider.email}</p>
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
                    onClick={handleLogout}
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
