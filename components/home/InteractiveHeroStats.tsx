'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Heart, LayoutGrid, Star, ArrowLeft } from 'lucide-react'
import type { PublicStats } from '@/lib/api/services/stats/stats.type'

interface InteractiveHeroStatsProps {
  stats: PublicStats | null
  loading: boolean
}

function AnimatedNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (!value || value <= 0) {
      setDisplayValue(value || 0)
      return
    }

    let frameId: number
    const duration = 1000
    const startTime = performance.now()

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      setDisplayValue(Math.floor(ease * value))

      if (progress < 1) {
        frameId = requestAnimationFrame(step)
      } else {
        setDisplayValue(value)
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [value])

  return (
    <span>
      {prefix}
      {displayValue.toLocaleString('en-US')}
    </span>
  )
}

export function InteractiveHeroStats({ stats, loading }: InteractiveHeroStatsProps) {
  const router = useRouter()

  const handleScrollTo = (targetId: string, fallbackUrl: string) => {
    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      router.push(fallbackUrl)
    }
  }

  // Loading skeleton state
  if (loading) {
    return (
      <div className="mt-8 hidden sm:inline-flex items-center gap-3 rounded-full border border-primary/15 bg-background/60 px-5 py-2.5 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-2">
          <div className="size-6 animate-pulse rounded-full bg-primary/15" />
          <div className="h-4 w-12 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-4 w-px bg-primary/15" />
        <div className="flex items-center gap-2">
          <div className="size-6 animate-pulse rounded-full bg-primary/15" />
          <div className="h-4 w-14 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-4 w-px bg-primary/15" />
        <div className="flex items-center gap-2">
          <div className="size-6 animate-pulse rounded-full bg-primary/15" />
          <div className="h-4 w-12 animate-pulse rounded bg-muted" />
        </div>
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="mt-8 hidden sm:inline-flex items-center">
      {/* ── Modern, Simple & Interactive Luxury Floating Pill ── */}
      <div className="group/pill inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-primary/20 bg-background/70 px-2.5 py-1.5 backdrop-blur-md shadow-[0_4px_24px_rgba(73,51,31,0.05)] transition-all duration-300 hover:border-primary/40 hover:bg-background/85 hover:shadow-[0_8px_30px_rgba(73,51,31,0.09)]">
        
        {/* Item 1: خبيرات موثوقات */}
        <button
          onClick={() => handleScrollTo('providers', '/providers')}
          className="group/item flex items-center gap-2 rounded-full px-3 py-1.5 text-start transition-all duration-200 hover:bg-primary/10 active:scale-95 cursor-pointer focus:outline-none"
          title="انتقلي إلى قسم الخبيرات المعتمدات"
        >
          <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover/item:bg-primary group-hover/item:text-primary-foreground">
            <ShieldCheck className="size-3.5" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-lg font-bold text-foreground group-hover/item:text-primary transition-colors">
              <AnimatedNumber value={stats.providers} prefix="+" />
            </span>
            <span className="text-xs font-medium text-muted-foreground group-hover/item:text-foreground transition-colors">
              خبيرة موثوقة
            </span>
          </div>
          <ArrowLeft className="size-3 text-primary opacity-0 -translate-x-1 transition-all duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0" />
        </button>

        {/* Separator */}
        <div className="h-4 w-px bg-primary/20" />

        {/* Item 2: عميلات راضيات */}
        <button
          onClick={() => handleScrollTo('providers', '/providers')}
          className="group/item flex items-center gap-2 rounded-full px-3 py-1.5 text-start transition-all duration-200 hover:bg-primary/10 active:scale-95 cursor-pointer focus:outline-none"
          title="تجارب وتقييمات العملاء"
        >
          <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover/item:bg-primary group-hover/item:text-primary-foreground">
            <Heart className="size-3.5" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-lg font-bold text-foreground group-hover/item:text-primary transition-colors">
              <AnimatedNumber value={stats.customers} prefix="+" />
            </span>
            <span className="text-xs font-medium text-muted-foreground group-hover/item:text-foreground transition-colors">
              عميلة راضية
            </span>
          </div>
          <div className="flex items-center text-[10px] text-amber-500 font-semibold opacity-0 scale-90 transition-all duration-200 group-hover/item:opacity-100 group-hover/item:scale-100">
            <Star className="size-2.5 fill-amber-500 inline me-0.5" />
            <span>4.9</span>
          </div>
        </button>

        {/* Separator */}
        <div className="h-4 w-px bg-primary/20" />

        {/* Item 3: تصنيفات متنوعة */}
        <button
          onClick={() => handleScrollTo('categories', '/categories')}
          className="group/item flex items-center gap-2 rounded-full px-3 py-1.5 text-start transition-all duration-200 hover:bg-primary/10 active:scale-95 cursor-pointer focus:outline-none"
          title="استكشفي تصنيفات الجمال"
        >
          <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover/item:bg-primary group-hover/item:text-primary-foreground">
            <LayoutGrid className="size-3.5" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-lg font-bold text-foreground group-hover/item:text-primary transition-colors">
              <AnimatedNumber value={stats.categories} />
            </span>
            <span className="text-xs font-medium text-muted-foreground group-hover/item:text-foreground transition-colors">
              تصنيفات متنوعة
            </span>
          </div>
          <ArrowLeft className="size-3 text-primary opacity-0 -translate-x-1 transition-all duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0" />
        </button>

      </div>
    </div>
  )
}
