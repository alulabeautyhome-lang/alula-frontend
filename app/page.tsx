'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowUpLeft, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { services, providers } from '@/lib/data'
import { ProviderCard } from '@/components/shared-components'

export default function HomeView() {
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = direction === 'right' ? 350 : -350
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' })
    }
  }

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-secondary/45">
        <div className="absolute inset-0">
          <picture>
            <source media="(max-width: 639px)" srcSet="/hero-mobile.jpg" />
            <img
              src="/hero.jpg"
              alt="العلا بيوتي هوم"
              className="h-full w-full object-cover object-center"
            />
          </picture>
          <div className="absolute inset-0 hidden sm:block bg-gradient-to-l from-background via-background/35 to-transparent" />
          <div className="absolute inset-y-0 right-0 hidden sm:block w-[55%] bg-gradient-to-l from-background/75 via-background/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 hidden sm:block h-24 bg-gradient-to-t from-secondary/45 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-[1440px] flex-col justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center lg:px-10">

          {/* ── Mobile Layout (sm:hidden) ── */}
          <div className="flex w-full flex-col sm:hidden">
            <h1 className="font-serif text-3xl font-semibold leading-snug tracking-tight text-primary">
              دلّلي نفسك،
              <br />
              <span className="text-primary">نحن نصل إليك</span>
            </h1>
          </div>

          {/* Buttons pinned to bottom on mobile — also part of mobile-only group */}
          <div className="flex w-full flex-col gap-2.5 sm:hidden">
            <button
              onClick={() => router.push('/services')}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95"
            >
              اكتشفي الخدمات
              <ArrowLeft className="size-3.5" />
            </button>
            {/* Takes user to the services catalogue to start the correct flow */}
            <button
              onClick={() => router.push('/services')}
              className="w-full rounded-full border border-primary/20 bg-white px-6 py-3 text-xs font-semibold text-primary shadow-sm transition-colors active:bg-white/90"
            >
              احجزي الآن
            </button>
          </div>

          {/* ── Desktop Layout (hidden sm:block) ── */}
          <div className="relative z-10 hidden max-w-xl sm:block">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-4 py-2 text-xs font-medium text-primary backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              جمالك يستحق لحظة استثنائية
            </div>

            <h1 className="font-serif text-5xl font-semibold leading-[1.16] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              دلّلي نفسك،
              <br />
              <span className="text-primary">نحن نصل إليك.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-muted-foreground">
              اكتشفي نخبة من خبيرات الجمال في العلا، واحجزي تجربتك الخاصة في راحة منزلك.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <button
                onClick={() => router.push('/services')}
                className="flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
              >
                اكتشفي الخدمات
                <ArrowLeft className="size-4" />
              </button>

              {/* Takes user to the services catalogue to start the correct flow */}
              <button
                onClick={() => router.push('/services')}
                className="rounded-full border border-primary/25 bg-background/80 px-6 py-3.5 text-sm font-semibold text-primary backdrop-blur-sm hover:bg-background"
              >
                احجزي الآن
              </button>
            </div>

            <div className="mt-14 flex items-center gap-8 border-t border-primary/15 pt-6">
              <div>
                <p className="font-serif text-2xl font-semibold">+١٢٠</p>
                <p className="mt-1 text-xs text-muted-foreground">خبيرة موثوقة</p>
              </div>
              <div className="h-8 w-px bg-primary/20" />
              <div>
                <p className="font-serif text-2xl font-semibold">٤.٩/٥</p>
                <p className="mt-1 text-xs text-muted-foreground">متوسط التقييم</p>
              </div>
              <div className="h-8 w-px bg-primary/20" />
              <div>
                <p className="font-serif text-2xl font-semibold">العلا</p>
                <p className="mt-1 text-xs text-muted-foreground">وجهتنا الأولى</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Services ─────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="section-eyebrow">تجربة مصممة لك</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
              كل ما تحتاجينه، في مكان واحد
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scroll('right')}
              className="flex size-10 items-center justify-center rounded-full border border-primary/20 bg-background text-primary transition-colors hover:bg-primary/10"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              onClick={() => scroll('left')}
              className="flex size-10 items-center justify-center rounded-full border border-primary/20 bg-background text-primary transition-colors hover:bg-primary/10"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={() => router.push('/services')}
              className="ms-4 flex items-center gap-2 text-sm font-semibold text-primary"
            >
              عرض كل الخدمات
              <ArrowLeft className="size-4" />
            </button>
          </div>
        </div>

        <div className="relative mt-10">
          <div
            ref={scrollRef}
            className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-6"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {services.map((service) => (
              // Each card navigates to its dedicated service-detail page
              <button
                key={service.id}
                onClick={() => router.push(`/services/${service.slug}`)}
                className="group relative h-[320px] w-[260px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-border/50 text-start shadow-[0_8px_22px_rgba(73,51,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(73,51,31,0.10)] md:w-[300px]"
              >
                <div className="absolute inset-0">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent transition-colors duration-500 group-hover:from-black/60 group-hover:via-black/20" />
                </div>

                <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end">
                  <span className="block font-serif text-2xl font-semibold text-white drop-shadow-md">
                    {service.name}
                  </span>

                  <div className="mt-2 h-0 overflow-hidden opacity-0 transition-all duration-300 ease-out group-hover:h-auto group-hover:opacity-100">
                    <span className="block text-sm leading-relaxed text-white/90">{service.subtitle}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4">
                    <span className="block text-xs font-medium text-white/80">{service.count}</span>
                    <ArrowUpLeft className="size-5 text-white transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Providers ────────────────────────────────────────────────────── */}
      <section className="soft-surface px-5 py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between">
            <div>
              <p className="section-eyebrow">اختياراتنا لك</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
                خبيرات يثق بهن أهل العلا
              </h2>
            </div>
            <button
              onClick={() => router.push('/providers')}
              className="hidden items-center gap-2 text-sm font-semibold text-primary sm:flex"
            >
              اكتشفي الخبيرات
              <ArrowLeft className="size-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {providers.slice(0, 3).map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                onBook={() => router.push(`/providers/${provider.id}`)}
                onViewProfile={() => router.push(`/providers/${provider.id}`)}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
