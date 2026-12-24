'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  BriefcaseBusiness,
  ChevronLeft,
  FileText,
  FileCheck,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Scissors,
  Settings,
  ShieldCheck,
  Tag,
  User,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/context/auth-context'

const items = [
  { label: 'الرئيسية', href: '/admin', icon: LayoutDashboard },
  { label: 'الخبيرات', href: '/admin/providers', icon: Users },
  { label: 'العملاء', href: '/admin/customers', icon: Users },
  { label: 'التصنيفات', href: '/admin/categories', icon: Tag },
  { label: 'الخدمات', href: '/admin/services', icon: Scissors },
  { label: 'المدن', href: '/admin/cities', icon: MapPin },
  { label: 'العقود والاتفاقيات', href: '/admin/contracts', icon: FileCheck },
  { label: 'الشروط والأحكام', href: '/admin/terms', icon: FileText },
  { label: 'سياسة الخصوصية', href: '/admin/privacy', icon: ShieldCheck },
  { label: 'إعدادات المنصة والدفع', href: '/admin/settings', icon: Settings },
  { label: 'الملف الشخصي', href: '/admin/profile', icon: User },
]


export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { user, isLoading, logout, isLoggingOut } = useAuth()

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace('/login')
      } else if (user.role?.toUpperCase() !== 'ADMIN') {
        router.replace('/')
      }
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground">
            {!user ? 'جاري تحويل الزائر إلى صفحة تسجيل الدخول...' : 'جارٍ التحقق من الصلاحيات...'}
          </p>
        </div>
      </div>
    )
  }

  if (!user || user.role?.toUpperCase() !== 'ADMIN') {
    return null
  }

  const nav = (
    <nav className="flex flex-col gap-1 p-4">
      {items.map((item) => {
        const Icon = item.icon
        const active = item.href === '/admin'
          ? pathname === '/admin'
          : pathname === item.href || pathname.startsWith(item.href + '/')
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors',
              active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon className="size-5" />
            {item.label}
            <ChevronLeft className="ms-auto size-4 opacity-60" />
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
        <div className="flex items-center gap-3">
          <button
            className="rounded-xl p-2 hover:bg-muted lg:hidden"
            aria-label="فتح القائمة"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <div>
            <p className="font-serif text-xl font-bold text-primary">العلا بيوتي هوم</p>
            <p className="hidden text-2xs text-muted-foreground sm:block">لوحة إدارة المنصة</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 border-s border-border ps-3">
            <span className="relative grid size-9 overflow-hidden place-items-center rounded-full bg-secondary text-sm font-bold text-primary">
              {user.profileImage ? (
                <Image
                  src={user.profileImage} alt={user.name}
                  fill
                  className="object-cover"
                />
              ) : (
                user.name.slice(0, 1)
              )}
            </span>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-2xs text-muted-foreground">مسؤول النظام (أدمن)</p>
            </div>
            <button
              disabled={isLoggingOut}
              onClick={logout}
              className="ms-2 flex items-center gap-1 rounded-xl p-2 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60"
              title="تسجيل خروج"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">
                {isLoggingOut ? 'جاري تسجيل الخروج...' : 'تسجيل خروج'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden min-h-[calc(100vh-4rem)] w-64 shrink-0 border-e border-border bg-card lg:block">
          <div className="border-b border-border p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="font-semibold">الإدارة</p>
                <p className="text-xs text-muted-foreground">تحكم كامل بالمنصة</p>
              </div>
            </div>
          </div>
          {nav}
          <div className="mt-auto border-t border-border p-4">
            <Link href="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted">
              <BriefcaseBusiness className="size-5" />الواجهة الرئيسية
            </Link>
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button className="absolute inset-0 bg-foreground/30" aria-label="إغلاق القائمة" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 start-0 w-72 bg-card shadow-2xl">
              <div className="flex items-center justify-between border-b border-border p-5">
                <p className="font-serif text-xl font-bold text-primary">قائمة الإدارة</p>
                <button onClick={() => setOpen(false)} aria-label="إغلاق">
                  <X className="size-5" />
                </button>
              </div>
              {nav}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

