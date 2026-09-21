'use client'

import React, { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { PageWrap } from '@/components/shared-components'
import { useAuth } from '@/lib/context/auth-context'
import {
  User as UserIcon,
  Briefcase,
  Clock,
  Sparkles,
  Loader2,
  Building2,
} from 'lucide-react'

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isLoading: isAuthLoading } = useAuth()

  const role = user?.role?.toUpperCase()
  const isProvider = role === 'PROVIDER'
  const isAdmin = role === 'ADMIN'

  // Redirect Guest (not logged in) to /login
  // Redirect ADMIN to /admin
  // Redirect PROVIDER to /provider/dashboard
  useEffect(() => {
    if (!isAuthLoading) {
      if (!user) {
        router.replace('/login')
      } else if (isAdmin) {
        router.replace('/admin')
      } else if (isProvider) {
        router.replace('/provider/dashboard')
      }
    }
  }, [user, isAuthLoading, router, isAdmin, isProvider])

  if (isAuthLoading) {
    return (
      <PageWrap eyebrow="التحويل" title="إعادة التوجيه">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            جاري التحقق من الحساب...
          </p>
        </div>
      </PageWrap>
    )
  }

  if (!user) {
    return (
      <PageWrap eyebrow="التحويل" title="إعادة التوجيه">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            جاري تحويل الزائر إلى صفحة تسجيل الدخول...
          </p>
        </div>
      </PageWrap>
    )
  }

  if (isAdmin) {
    return (
      <PageWrap eyebrow="التحويل" title="إعادة التوجيه">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            جاري تحويل مدير المنصة إلى لوحة الإدارة...
          </p>
        </div>
      </PageWrap>
    )
  }

  if (isProvider) {
    return (
      <PageWrap eyebrow="التحويل" title="إعادة التوجيه">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            جاري تحويل مقدمة الخدمة إلى لوحة التحكم...
          </p>
        </div>
      </PageWrap>
    )
  }

  if (
    !isAuthLoading &&
    !isProvider &&
    (
      pathname === '/profile/provider' ||
      pathname === '/profile/services' ||
      pathname === '/profile/working-hours'
    )
  ) {
    return (
      <PageWrap eyebrow="التحويل" title="إعادة التوجيه">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            جاري تحويل العميل إلى المعلومات الشخصية...
          </p>
        </div>
      </PageWrap>
    )
  }

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'PROVIDER':
        return 'مقدمة خدمة معتمدة'
      case 'ADMIN':
        return 'مدير المنصة'
      case 'CUSTOMER':
      default:
        return 'عميل'
    }
  }

  const allNavTabs = [
    {
      href: '/profile/personal',
      icon: UserIcon,
      label: 'المعلومات الشخصية',
      providerOnly: false,
    },
    {
      href: '/profile/provider',
      icon: Building2,
      label: 'معلومات الخبيرة والموقع',
      providerOnly: true,
    },
    {
      href: '/profile/services',
      icon: Briefcase,
      label: 'خدمات الخبيرة',
      providerOnly: true,
    },
    {
      href: '/profile/working-hours',
      icon: Clock,
      label: 'أوقات العمل',
      providerOnly: true,
    },
  ]

  const navTabs = allNavTabs.filter(
    (tab) => !tab.providerOnly || isProvider
  )

  return (
    <PageWrap eyebrow="حسابي" title="الملف الشخصي">
      <div className="grid gap-8 md:grid-cols-3">
        {/* Sidebar Header & Navigation Links */}
        <div className="col-span-1 flex flex-col gap-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-16 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent" />

            <div className="relative mx-auto size-24 overflow-hidden rounded-full border-4 border-background shadow-md bg-primary/10 flex items-center justify-center text-primary text-3xl font-bold">
              {user?.profileImage ? (
                <Image
                  src={user.profileImage}
                  alt={user.name || 'صورة المستخدم'}
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              ) : user?.name ? (
                user.name.charAt(0).toUpperCase()
              ) : (
                <UserIcon className="size-10 text-primary" />
              )}
            </div>

            <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">
              {user?.name || 'زائر المنصة'}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground dir-ltr">
              {user?.email || 'لم يتم تسجيل الدخول'}
            </p>

            {user?.phone && (
              <p className="mt-0.5 text-xs text-muted-foreground dir-ltr">
                {user.phone}
              </p>
            )}

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" />
              {getRoleLabel(user?.role)}
            </div>
          </div>

          {/* Mobile horizontal tab strip — visible below md only */}
          <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none md:hidden">
            {navTabs.map((tab) => {
              const Icon = tab.icon
              const isActive =
                pathname === tab.href ||
                (pathname === '/profile' && tab.href === '/profile/personal')
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex shrink-0 items-center gap-1.5 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  {tab.label}
                </Link>
              )
            })}
          </div>

          {/* Desktop vertical nav — visible from md up */}
          <div className="hidden md:flex rounded-3xl border border-border bg-card shadow-sm overflow-hidden flex-col">
            {navTabs.map((tab) => {
              const Icon = tab.icon

              const isActive =
                pathname === tab.href ||
                (pathname === '/profile' &&
                  tab.href === '/profile/personal')

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex w-full items-center gap-3 px-6 py-4 text-start text-sm font-medium transition-all ${isActive
                      ? 'bg-primary/10 text-primary border-r-4 border-primary font-semibold'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    }`}
                >
                  <Icon
                    className={`size-4 ${isActive
                        ? 'text-primary'
                        : 'text-muted-foreground'
                      }`}
                  />

                  {tab.label}
                </Link>
              )
            })}
          </div>
        </div>

        {/* Main Nested Content Area */}
        <div className="md:col-span-2">
          {children}
        </div>
      </div>
    </PageWrap>
  )
}
