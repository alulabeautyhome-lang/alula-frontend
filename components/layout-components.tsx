'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  Calendar,
  ChevronLeft,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '@/lib/context/auth-context'
import { platformSettingsService } from '@/lib/api/services/platform-settings/platform-settings.service'
import type { PublicPlatformSettings } from '@/lib/api/services/platform-settings/platform-settings.type'

export function Header() {
  const router = useRouter()
  const [mobileMenu, setMobileMenu] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    const q = searchQuery.trim()
    if (q) {
      router.push(`/providers?search=${encodeURIComponent(q)}`)
      setMobileSearchOpen(false)
      setMobileMenu(false)
    } else {
      router.push('/providers')
    }
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch()
  }
  const dropdownRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const { user, logout, isLoggingOut } = useAuth()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setUserDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)

  }, [])

  if (
    pathname === '/provider' ||
    pathname?.startsWith('/provider/') ||
    pathname === '/admin' ||
    pathname?.startsWith('/admin/')
  ) {
    return null
  }

  const navLinks = [
    { key: '/', label: 'الرئيسية' },
    { key: '/services', label: 'الخدمات' },
    { key: '/categories', label: 'الفئات' },
    { key: '/providers', label: 'الخبيرات' },
  ]

  const isRoleAdmin = user?.role?.toUpperCase() === 'ADMIN'
  const isRoleProvider = user?.role?.toUpperCase() === 'PROVIDER'

  return (<header className="sticky top-0 z-40 border-b border-border bg-background/90 shadow-[0_6px_24px_rgba(73,51,31,0.04)] backdrop-blur-xl"> <div className="mx-auto flex h-[85px] lg:h-[100px] w-full items-center justify-between px-4 sm:px-6 lg:px-8"> <div className="flex items-center gap-10"> <Link
    href="/"
    className="group flex items-center"
    aria-label="الصفحة الرئيسية"
  > <div className="relative flex items-center justify-center rounded-xl py-1 transition-opacity group-hover:opacity-80"> <Image
    src="/logo3.jpg"
    alt="العلا بيوتي هوم"
    width={260}
    height={140}
    priority
    className="h-auto w-[180px] object-contain sm:w-[200px] lg:w-[260px]"
  /> </div> </Link>
    <nav
      className="hidden items-center gap-8 lg:flex"
      aria-label="التنقل الرئيسي"
    >
      {navLinks.map(({ key, label }) => (
        <Link
          key={key}
          href={key}
          className={`relative text-[15px] font-medium transition-all duration-300 ease-in-out hover:-translate-y-[1px] group ${pathname === key
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
            }`}
        >
          {label}

          <span
            className={`absolute -bottom-1.5 left-0 h-[2px] rounded-full bg-primary transition-all duration-300 ease-in-out ${pathname === key
              ? 'w-full opacity-100'
              : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
              }`}
          />
        </Link>
      ))}
    </nav>
  </div>

    <div className="flex items-center gap-3">

      {/* Desktop Search Bar */}
      <form onSubmit={handleSearch} className="hidden md:flex items-center">
        <div className="relative flex h-11 w-[280px] lg:w-[340px] items-center rounded-full border border-border bg-background/60 shadow-sm backdrop-blur-md transition-all duration-300 focus-within:border-primary/50 focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/15 focus-within:w-[320px] lg:focus-within:w-[380px]">
          <Search className="pointer-events-none absolute start-4 size-4 shrink-0 text-muted-foreground/60" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="ابحثي عن خبيرة..."
            className="h-full flex-1 bg-transparent ps-10 pe-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            aria-label="البحث عن خبيرة"
          />
          <button
            type="submit"
            aria-label="بحث"
            className="group relative me-1.5 flex h-8 shrink-0 items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-l from-primary to-primary/85 px-3.5 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-all duration-300 hover:shadow-md hover:shadow-primary/35 hover:from-primary/90 hover:to-primary active:scale-95"
          >
            <Search className="size-3 transition-transform duration-300 group-hover:scale-110" />
            <span>بحث</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-card/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
          </button>
        </div>
      </form>

      {/* Mobile Search Toggle */}
      <button
        className="flex md:hidden rounded-full border border-border bg-background/50 p-2.5 text-muted-foreground shadow-sm backdrop-blur-md transition-all duration-300 hover:border-primary/30 hover:bg-secondary hover:text-primary"
        aria-label="البحث"
        onClick={() => setMobileSearchOpen(v => !v)}
      >
        <Search className="size-[18px]" />
      </button>


      {user ? (
        <div className="relative hidden md:block" ref={dropdownRef}>
          <button
            onClick={() => setUserDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-full border border-primary/20 bg-secondary/80 py-1.5 pe-3 ps-1.5 text-sm font-semibold text-primary shadow-sm transition-all hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-expanded={userDropdownOpen}
            aria-haspopup="true"
          >
            <div className="size-9 shrink-0 overflow-hidden rounded-full border-2 border-background bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/20">
              {user.profileImage ? (
                <Image
                  src={user.profileImage}
                  alt={user.name}
                  width={36}
                  height={36}
                  className="size-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-xs font-bold">
                  {user.name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((name) => name.charAt(0))
                    .join('')}
                </div>
              )}
            </div>

            <span className="max-w-[120px] truncate">
              {user.name.trim().split(/\s+/).slice(0, 2).join(' ')}
            </span>

            <ChevronDown
              className={`size-4 shrink-0 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''
                }`}
            />
          </button>

          {userDropdownOpen && (
            <div className="absolute end-0 top-full z-50 mt-2 w-64 animate-in fade-in slide-in-from-top-2 duration-150 rounded-2xl border border-border bg-card p-2 shadow-xl ring-1 ring-black/5">
              <div className="mb-1 border-b border-border px-3 py-3">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name}
                </p>

                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>

                {isRoleAdmin && (
                  <span className="mt-1.5 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-2xs font-semibold text-primary">
                    مسؤول النظام
                  </span>
                )}

                {isRoleProvider && (
                  <span className="mt-1.5 inline-block rounded-full bg-success/10 px-2.5 py-0.5 text-2xs font-semibold text-success">
                    خبيرة معتمدة
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-0.5">
                <Link
                  href="/profile"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <User className="size-4 text-primary" />
                  <span>حسابي</span>
                </Link>

                {!isRoleProvider && !isRoleAdmin && (
                  <Link
                    href="/bookings"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <Calendar className="size-4 text-primary" />
                    <span>حجوزاتي</span>
                  </Link>
                )}

                {isRoleProvider && (
                  <Link
                    href="/provider/dashboard"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4 text-primary" />
                    <span>لوحة الخبيرة</span>
                  </Link>
                )}

                {isRoleAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                  >
                    <ShieldCheck className="size-4 text-primary" />
                    <span>لوحة الإدارة</span>
                  </Link>
                )}

                <div className="my-1 border-t border-border" />

                <button
                  disabled={isLoggingOut}
                  onClick={() => {
                    setUserDropdownOpen(false)
                    logout()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut className="size-4" />
                  <span>{isLoggingOut ? 'جاري تسجيل الخروج...' : 'تسجيل الخروج'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <Link
          href="/register"
          className="hidden rounded-full bg-gradient-to-r from-primary to-primary/80 px-6 py-2.5 text-[15px] font-semibold text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/20 md:block"
        >
          انضمي / سجّلي
        </Link>
      )}

      <button
        onClick={() => setMobileMenu(!mobileMenu)}
        className="rounded-full border border-border bg-background/50 p-2.5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-secondary hover:text-primary hover:shadow-md lg:hidden"
        aria-label="فتح القائمة"
      >
        {mobileMenu ? (
          <X className="size-[18px]" />
        ) : (
          <Menu className="size-[18px]" />
        )}
      </button>
    </div>
  </div>

    {mobileMenu && (
      <div className="border-t border-border bg-background px-5 py-5 lg:hidden">
        <div className="flex flex-col gap-4">
          {navLinks.map(({ key, label }) => (
            <Link
              key={key}
              href={key}
              onClick={() => setMobileMenu(false)}
              className="text-start text-sm font-medium"
            >
              {label}
            </Link>
          ))}

          {user ? (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              <div className="flex items-center gap-2 pb-1 text-sm font-semibold text-primary">
                <div className="size-6 overflow-hidden rounded-full bg-primary text-primary-foreground">
                  {user.profileImage ? (
                    <Image
                      src={user.profileImage}
                      alt={user.name}
                      width={24}
                      height={24}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="grid size-full place-items-center text-xs font-bold">
                      {user.name.slice(0, 1)}
                    </div>
                  )}
                </div>

                <span>{user.name.split(' ')[0]}</span>
              </div>

              <Link
                href="/profile"
                onClick={() => setMobileMenu(false)}
                className="flex items-center gap-2 text-start text-sm font-medium text-foreground"
              >
                <User className="size-4 text-primary" />
                <span>حسابي</span>
              </Link>


              {!isRoleProvider && !isRoleAdmin && (
                <Link
                  href="/bookings"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-2 text-start text-sm font-medium text-foreground"
                >
                  <Calendar className="size-4 text-primary" />
                  <span>حجوزاتي</span>
                </Link>
              )}

              {isRoleProvider && (
                <Link
                  href="/provider/dashboard"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-2 text-start text-sm font-medium text-foreground"
                >
                  <LayoutDashboard className="size-4 text-primary" />
                  <span>لوحة الخبيرة</span>
                </Link>
              )}

              {isRoleAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-2 text-start text-sm font-semibold text-primary"
                >
                  <ShieldCheck className="size-4 text-primary" />
                  <span>لوحة الإدارة</span>
                </Link>
              )}

              <button
                disabled={isLoggingOut}
                onClick={() => {
                  setMobileMenu(false)
                  logout()
                }}
                className="flex items-center gap-2 pt-1 text-start text-sm font-semibold text-destructive disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="size-4" />
                <span>{isLoggingOut ? 'جاري تسجيل الخروج...' : 'تسجيل الخروج'}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/register"
              onClick={() => setMobileMenu(false)}
              className="border-t border-border pt-2 text-start text-sm font-semibold text-primary"
            >
              تسجيل / انضمام
            </Link>
          )}
        </div>
      </div>
    )}

    {/* Mobile Search Bar (slide-in panel) */}
    {mobileSearchOpen && (
      <div className="border-t border-border bg-gradient-to-b from-background to-background/95 px-4 py-4 md:hidden backdrop-blur-xl animate-in slide-in-from-top-2 duration-200">
        <form onSubmit={handleSearch} className="flex flex-col gap-3">
          <div className="relative flex h-12 w-full items-center rounded-full border border-border bg-background shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15 transition-all duration-300">
            <Search className="pointer-events-none absolute start-4 size-4 shrink-0 text-muted-foreground/60" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="ابحثي عن خبيرة..."
              autoFocus
              className="h-full flex-1 bg-transparent ps-11 pe-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              aria-label="البحث عن خبيرة"
            />
            <button
              type="submit"
              aria-label="بحث"
              className="group relative me-1.5 flex h-9 shrink-0 items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-l from-primary to-primary/85 px-4 text-[13px] font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-all duration-200 hover:shadow-md hover:shadow-primary/35 active:scale-95"
            >
              <Search className="size-3.5 transition-transform duration-300 group-hover:scale-110" />
              <span>بحث</span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-card/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
            </button>
          </div>
        </form>
      </div>
    )}
  </header>
  )
}

export function Footer() {
  const pathname = usePathname()
  const [settings, setSettings] = useState<PublicPlatformSettings | null>(null)

  useEffect(() => {
    void platformSettingsService.getPublic()
      .then(setSettings)
      .catch(() => setSettings(null))
  }, [])

  if (
    pathname === '/provider' ||
    pathname?.startsWith('/provider/') ||
    pathname === '/admin' ||
    pathname?.startsWith('/admin/')
  ) {
    return null
  }

  return (
    <footer
      className="relative mt-auto overflow-hidden border-t border-[#c69b5e]/30 px-5 py-12 text-white sm:px-6 sm:py-14 lg:px-8"
      style={{
        backgroundColor: '#1d0f08',
        backgroundImage: 'linear-gradient(90deg, rgba(29,15,8,.82), rgba(38,20,11,.72)), url("/images/footer-bg.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-3 md:gap-0">
          <div className="grid content-start gap-5 md:border-e md:border-[#c69b5e]/25 md:pe-8 lg:pe-12">
            <h2 className="text-base font-bold text-[#f6e3bd]">التواصل والدعم</h2>
            <div className="grid gap-3 text-sm text-white/70" dir="ltr">
              {settings?.contactEmail ? (
                <a className="flex items-center gap-2.5 transition-colors hover:text-white" href={`mailto:${settings.contactEmail}`}>
                  <Mail className="size-4 shrink-0 text-[#c69b5e]" />
                  <span className="min-w-0 break-all">{settings.contactEmail}</span>
                </a>
              ) : (
                <p className="flex items-center gap-2.5"><Mail className="size-4 shrink-0 text-[#c69b5e]" /><span>البريد الإلكتروني غير متوفر حالياً</span></p>
              )}
              {settings?.contactPhone ? (
                <a className="flex items-center gap-2.5 transition-colors hover:text-white" href={`tel:${settings.contactPhone}`}>
                  <Phone className="size-4 shrink-0 text-[#c69b5e]" />
                  <span dir="ltr">{settings.contactPhone}</span>
                </a>
              ) : (
                <p className="flex items-center gap-2.5"><Phone className="size-4 shrink-0 text-[#c69b5e]" /><span>رقم التواصل غير متوفر حالياً</span></p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="/terms.pdf" download="الشروط_والاحكام_العلا_بيوتي_هوم.pdf" className="rounded-full border border-[#c69b5e]/45 px-4 py-2 text-xs text-[#f3dfb7] transition-colors hover:border-[#c69b5e] hover:bg-[#c69b5e]/10">الشروط والأحكام</a>
              <Link href="/privacy" className="rounded-full border border-[#c69b5e]/45 px-4 py-2 text-xs text-[#f3dfb7] transition-colors hover:border-[#c69b5e] hover:bg-[#c69b5e]/10">سياسة الخصوصية</Link>
            </div>
          </div>

          <nav className="grid content-start gap-5 md:border-e md:border-[#c69b5e]/25 md:px-8 lg:px-12" aria-label="روابط الفوتر">
            <h2 className="text-base font-bold text-[#f6e3bd]">تعرّفي علينا</h2>
            <div className="grid gap-3 text-sm">
              {[
                { href: '/about', label: 'عن المنصة' },
                { href: '/how-it-works', label: 'كيف نعمل؟' },
                { href: '/services', label: 'الخدمات' },
                { href: '/providers', label: 'الخبيرات' },
              ].map((link) => (
                <Link key={link.href} href={link.href} className="group flex items-center justify-between text-white/70 transition-colors hover:text-white">
                  <span>{link.label}</span>
                  <ChevronLeft className="size-4 text-[#c69b5e] transition-transform group-hover:-translate-x-1" />
                </Link>
              ))}
            </div>
          </nav>

          <div className="grid content-start gap-5 md:ps-8 lg:ps-12">
            <Link href="/" className="inline-flex transition-opacity hover:opacity-85" aria-label="الصفحة الرئيسية - العلا بيوتي هوم">
              <Image src="/logo3.jpg" alt="العلا بيوتي هوم" width={260} height={140} className="h-auto w-[210px] object-contain brightness-0 invert lg:w-[230px]" />
            </Link>
            <p className="max-w-sm text-sm leading-7 text-white/65">جمالك، في راحة منزلك. نصل إليك بخبرات موثوقة من قلب العلا.</p>
            <div className="flex items-center gap-2.5" aria-label="وسائل التواصل الاجتماعي">
              {(settings?.socialLinks || [])
                .filter((link) => {
                  if (!link.isVisible || !link.url) return false
                  try {
                    const url = new URL(link.url)
                    return url.protocol === 'https:' && Boolean(url.hostname)
                  } catch {
                    return false
                  }
                })
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((link) => (
                <a
                  key={`${link.platform}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.platform}
                  className="grid size-10 place-items-center rounded-full border border-[#c69b5e]/40 text-[#f3dfb7] transition-colors hover:border-[#c69b5e] hover:bg-[#c69b5e]/10"
                >
                  {link.platform === 'x' && (
                    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="currentColor">
                      <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.47 22H3.36l7.25-8.29L2.98 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.84h1.72L8.43 4.05H6.59L17.8 19.84Z" />
                    </svg>
                  )}
                  {link.platform === 'facebook' && (
                    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="currentColor">
                      <path d="M14 8.5V6.8c0-.82.55-1.01.94-1.01h2.38V2.05L14.05 2C10.7 2 9.98 4.67 9.98 6.61v1.89H7.5V12h2.48v10h4.02v-10h2.68l.35-3.5H14Z" />
                    </svg>
                  )}
                  {link.platform === 'instagram' && (
                    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  )}
                  {!['x', 'facebook', 'instagram'].includes(link.platform) && (
                    <span className="text-[10px] font-bold" aria-hidden="true">
                      {link.platform.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#c69b5e]/35 pt-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} العلا بيوتي هوم — صُنعت لتصل إليك العناية.</p>
          <p className="flex items-center gap-1.5">جمالك مسؤوليتنا، وراحتك أولويتنا <Heart className="size-3.5 fill-[#c69b5e] text-[#c69b5e]" /></p>
        </div>
      </div>
    </footer>
  )
}
