'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Home,
  Sparkles,
  Search,
  ArrowRight,
  Scissors,
  Grid,
  UserCheck,
  HelpCircle,
  Compass,
} from 'lucide-react'

export default function NotFound() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/services?search=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      router.push('/services')
    }
  }

  const quickLinks = [
    {
      icon: Scissors,
      title: 'جميع الخدمات',
      desc: 'مكياج، تسريحات شعر، عناية بالبشرة والأظافر',
      href: '/services',
      color: 'bg-primary/10 text-primary',
    },
    {
      icon: Grid,
      title: 'فئات التجميل',
      desc: 'تصفحي الخدمات المتاحة حسب التصنيفات',
      href: '/categories',
      color: 'bg-secondary text-secondary-foreground',
    },
    {
      icon: UserCheck,
      title: 'خبيرات التجميل',
      desc: 'نخبة من أفضل الخبيرات المعتمدات في العلا',
      href: '/providers',
      color: 'bg-accent/20 text-accent-foreground',
    },
    {
      icon: HelpCircle,
      title: 'الشروط والأحكام',
      desc: 'تعرفي على سياسات الخدمة والخصوصية',
      href: '/terms',
      color: 'bg-muted text-muted-foreground',
    },
  ]

  return (
    <div className="relative min-h-[calc(100vh-100px)] overflow-hidden bg-background text-foreground flex flex-col justify-center py-12 lg:py-20">
      {/* Decorative ambient blurred glowing ORBs background */}
      <div className="pointer-events-none absolute left-1/2 top-1/4 -z-10 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px]" />
      <div className="pointer-events-none absolute right-10 bottom-10 -z-10 h-[280px] w-[280px] rounded-full bg-secondary/60 blur-[80px]" />

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Animated Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary backdrop-blur-md shadow-xs mb-6">
          <Sparkles className="h-3.5 w-3.5 animate-pulse text-primary" />
          <span>خطأ 404 • الصفحة غير موجودة</span>
        </div>

        {/* 404 Hero Display */}
        <div className="relative my-2 flex justify-center items-center">
          <h1 className="font-serif text-8xl font-extrabold tracking-tight text-primary/15 sm:text-[140px] md:text-[180px] select-none leading-none">
            404
          </h1>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="flex items-center gap-2 rounded-2xl border border-border/80 bg-card/90 px-5 py-3 shadow-xl backdrop-blur-xl">
              <Compass className="h-6 w-6 text-primary animate-spin-slow" />
              <span className="font-serif text-xl sm:text-2xl font-bold text-foreground">
                يبدو أنكِ تهتِ في أروقة العلا!
              </span>
            </div>
          </div>
        </div>

        {/* Text Description */}
        <div className="mx-auto max-w-2xl mt-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            الصفحة التي تبحثين عنها غير متوفرة أو تم نقلها
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed">
            لا تقلقي، نحن هنا لمساعدتكِ في الوصول إلى أرقى خدمات التجميل المنزلية وخبيراتنا بكل يسر وسهولة.
          </p>
        </div>

        {/* Interactive Search Bar */}
        <form
          onSubmit={handleSearch}
          className="mx-auto mt-8 max-w-md flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
        >
          <div className="relative flex-1 flex items-center pr-3">
            <Search className="h-5 w-5 text-muted-foreground ml-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي عن خدمة (مكياج، تسريحة، عناية...)"
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              dir="rtl"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 shrink-0"
          >
            <span>بحث</span>
          </button>
        </form>

        {/* Primary Call to Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
          >
            <Home className="h-4 w-4" />
            <span>العودة للرئيسية</span>
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground shadow-xs transition-all hover:bg-muted hover:border-primary/40 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Scissors className="h-4 w-4 text-primary" />
            <span>تصفح جميع الخدمات</span>
          </Link>
        </div>

        {/* Quick Suggestion Cards */}
        <div className="mt-14 border-t border-border/60 pt-10">
          <p className="text-xs font-bold tracking-widest text-primary uppercase mb-6">
            وجهات مقترحة قد تهمكِ
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-right">
            {quickLinks.map((item, idx) => {
              const Icon = item.icon
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/40 hover:shadow-md hover:-translate-y-1"
                >
                  <div>
                    <div className={`inline-flex p-3 rounded-xl ${item.color} mb-3 transition-transform group-hover:scale-110`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors flex items-center justify-between">
                      <span>{item.title}</span>
                      <ArrowRight className="h-4 w-4 rotate-180 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0 text-primary" />
                    </h3>
                    <p className="mt-1.5 text-xs text-muted-foreground leading-normal">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
