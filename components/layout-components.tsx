'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { ArrowLeft, Bell, CircleUserRound, Menu, Search, X } from 'lucide-react'

export function Header() {
  const [mobileMenu, setMobileMenu] = useState(false)
  const pathname = usePathname()

  // Hide customer Header/Footer on Provider & Admin Dashboard pages
  if (pathname?.startsWith('/provider') || pathname?.startsWith('/admin')) {
    return null
  }

  const navLinks = [
    { key: '/', label: 'الرئيسية' },
    { key: '/services', label: 'الخدمات' },
    { key: '/providers', label: 'الخبيرات' },
    { key: '/bookings', label: 'حجوزاتي' },
    { key: '/profile', label: 'حسابي' },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 shadow-[0_6px_24px_rgba(73,51,31,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 lg:px-10">
        <div className="flex items-center gap-10">
          <Link
            href="/"
            className="group flex items-center"
            aria-label="الصفحة الرئيسية"
          >
            <div className="relative flex items-center justify-center rounded-xl py-1 transition-opacity group-hover:opacity-80">
              <Image
                src="/logo3.jpg"
                alt="العلا بيوتي هوم"
                width={180}
                height={100}
                priority
                className="h-auto w-[152px] object-contain sm:w-[166px]"
              />
            </div>
          </Link>

          <nav
            className="hidden items-center gap-8 lg:flex"
            aria-label="التنقل الرئيسي"
          >
            {navLinks.map(({ key, label }) => (
              <Link
                key={key}
                href={key}
                className={`text-sm transition-colors ${pathname === key
                  ? 'font-semibold text-primary'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="hidden rounded-full border border-border/80 p-2.5 text-muted-foreground transition-colors hover:bg-secondary sm:block"
            aria-label="البحث"
          >
            <Search className="size-4" />
          </button>

          <button
            className="hidden rounded-full border border-border/80 p-2.5 text-muted-foreground transition-colors hover:bg-secondary sm:block"
            aria-label="الإشعارات"
          >
            <Bell className="size-4" />
          </button>

          <Link
            href="/register"
            className="hidden rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md md:block"
          >
            انضمي / سجّلي
          </Link>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="rounded-full border border-border p-2.5 lg:hidden"
            aria-label="فتح القائمة"
          >
            {mobileMenu ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>

          <Link
            href="/profile"
            className="hidden size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-secondary/80 md:flex"
            aria-label="تسجيل الدخول"
          >
            <CircleUserRound className="size-5" />
          </Link>
        </div>
      </div>

      {mobileMenu && (
        <div className="border-t border-border/60 bg-background px-5 py-5 lg:hidden">
          <div className="flex flex-col gap-4">
            {[...navLinks, { key: '/register', label: 'تسجيل / انضمام' }].map(
              ({ key, label }) => (
                <Link
                  key={key}
                  href={key}
                  onClick={() => setMobileMenu(false)}
                  className="text-start text-sm font-medium"
                >
                  {label}
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export function Footer() {
  const pathname = usePathname()

  // Hide customer Footer on Provider & Admin Dashboard pages
  if (pathname?.startsWith('/provider') || pathname?.startsWith('/admin')) {
    return null
  }

  return (
    <footer className="mt-auto bg-foreground px-5 py-12 text-background sm:py-14">
      <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <div className="flex items-center">
            <Image
              src="/logo3.jpg"
              alt="العلا بيوتي هوم"
              width={180}
              height={100}
              className="h-auto w-[170px] object-contain brightness-0 invert"
            />
          </div>

          <p className="mt-4 max-w-sm text-sm leading-7 text-background/70">
            جمالك، في راحة منزلك. نصل إليك بخبرات موثوقة من قلب العلا.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-background/70 sm:flex sm:flex-wrap sm:justify-end sm:gap-x-10">
          <button className="text-start transition-colors hover:text-background">عن المنصة</button>
          <button className="text-start transition-colors hover:text-background">كيف تعمل؟</button>
          <Link href="/terms" className="text-start transition-colors hover:text-background">الشروط والأحكام</Link>
        </div>
        <p className="border-t border-background/15 pt-5 text-xs text-background/45 md:col-span-2">© {new Date().getFullYear()} العلا بيوتي هوم — صُنعت لتصل إليك العناية.</p>
      </div>
    </footer>
  )
}
