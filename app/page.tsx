'use client'

import { useRef, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowUpLeft,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Star,
  MapPin,
  Scissors,
  Heart,
  Loader2,
  ShieldCheck,
  LayoutGrid,
} from 'lucide-react'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import type { Category } from '@/lib/api/services/categories/categories.type'
import { getProviders } from '@/lib/api/services/providers/providers.service'
import type { ProviderListItem, ServiceMode } from '@/lib/api/services/providers/providers.type'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type { ProviderRatingSummary } from '@/lib/api/services/ratings-review/ratings-reviews.type'
import { statsService } from '@/lib/api/services/stats/stats.service'
import type { PublicStats } from '@/lib/api/services/stats/stats.type'


function getCategoryImage(category: Category): string {
  return '/serv-def.jpg'
}

function getServiceModeBadge(mode?: ServiceMode | null): string {
  switch (mode) {
    case 'HOME':
      return 'خدمة منزلية'
    case 'CLIENT_HOME':
      return 'زيارات منزلية'
    case 'SALON':
      return 'في الصالون'
    case 'HOME_AND_CLIENT_HOME':
      return 'منزلي وزيارات'
    default:
      return 'خبيرات تجميل'
  }
}

export default function HomeView() {
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  const [categoriesList, setCategoriesList] = useState<Category[]>([])
  const [providersList, setProvidersList] = useState<ProviderListItem[]>([])
  const [ratingsSummaries, setRatingsSummaries] = useState<Record<string, ProviderRatingSummary>>({})
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingProviders, setLoadingProviders] = useState(true)
  const [publicStats, setPublicStats] = useState<PublicStats | null>(null)
  const [loadingPublicStats, setLoadingPublicStats] = useState(true)

  useEffect(() => {
    async function fetchHomeData() {
      // Public stats — independent, non-blocking
      statsService.getPublicStats()
        .then((data) => setPublicStats(data))
        .catch((err) => console.error('Error fetching public stats:', err))
        .finally(() => setLoadingPublicStats(false))

      try {
        setLoadingCategories(true)
        const data = await getCategories()
        setCategoriesList(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Error fetching home categories:', err)
      } finally {
        setLoadingCategories(false)
      }

      try {
        setLoadingProviders(true)
        const res: any = await getProviders({ limit: 6 })
        const items: ProviderListItem[] = Array.isArray(res)
          ? res
          : res?.data || res?.items || []
        setProvidersList(items || [])

        if (items && items.length > 0) {
          const summariesMap: Record<string, ProviderRatingSummary> = {}
          await Promise.allSettled(
            items.map(async (p) => {
              try {
                const s = await ratingsReviewsService.getProviderRatingSummary(p.id)
                if (s) summariesMap[p.id] = s
              } catch {}
            })
          )
          setRatingsSummaries(summariesMap)
        }
      } catch (err) {
        console.error('Error fetching home providers:', err)
      } finally {
        setLoadingProviders(false)
      }
    }

    fetchHomeData()
  }, [])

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

        {/* ── Mobile: CTA buttons & stats ── */}
        <div className="relative z-10 flex min-h-[560px] flex-col justify-end px-5 pb-8 sm:hidden">
          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={() => router.push('/services')}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95"
            >
              اكتشفي الخدمات
              <ArrowLeft className="size-4" />
            </button>
            <button
              onClick={() => router.push('/services')}
              className="flex w-full items-center justify-center rounded-full border border-primary/25 bg-background/80 px-6 py-4 text-sm font-semibold text-primary backdrop-blur-sm active:scale-95"
            >
              احجزي الآن
            </button>

            {/* Mobile Stats Bar */}
            {loadingPublicStats ? (
              <div className="mt-2 grid grid-cols-3 divide-x divide-x-reverse divide-primary/15 rounded-2xl border border-primary/15 bg-background/85 p-2.5 backdrop-blur-md shadow-sm">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-1 px-1">
                    <div className="h-4 w-10 animate-pulse rounded bg-muted" />
                    <div className="h-2.5 w-14 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            ) : publicStats ? (
              <div className="mt-2 grid grid-cols-3 divide-x divide-x-reverse divide-primary/15 rounded-2xl border border-primary/15 bg-background/85 p-2.5 backdrop-blur-md shadow-sm">
                <div className="flex flex-col items-center text-center px-1">
                  <div className="mb-1 flex size-6 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ShieldCheck className="size-3.5" />
                  </div>
                  <span className="font-serif text-base font-bold text-foreground">
                    +{publicStats.providers.toLocaleString('en-US')}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground">خبيرة موثوقة</span>
                </div>

                <div className="flex flex-col items-center text-center px-1">
                  <div className="mb-1 flex size-6 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Heart className="size-3.5" />
                  </div>
                  <span className="font-serif text-base font-bold text-foreground">
                    +{publicStats.customers.toLocaleString('en-US')}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground">عميلة راضية</span>
                </div>

                <div className="flex flex-col items-center text-center px-1">
                  <div className="mb-1 flex size-6 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <LayoutGrid className="size-3.5" />
                  </div>
                  <span className="font-serif text-base font-bold text-foreground">
                    {publicStats.categories.toLocaleString('en-US')}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground">تصنيفات متنوعة</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* ── Desktop: full hero content ── */}
        <div className="relative z-10 mx-auto hidden min-h-[560px] max-w-[1440px] sm:flex flex-row items-center gap-6 px-5 py-16 lg:px-10">
          <div className="relative z-10 max-w-xl">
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

              <button
                onClick={() => router.push('/services')}
                className="rounded-full border border-primary/25 bg-background/80 px-6 py-3.5 text-sm font-semibold text-primary backdrop-blur-sm hover:bg-background"
              >
                احجزي الآن
              </button>
            </div>

            {/* ── Desktop Stats Bar ── */}
            <div className="mt-12 w-full max-w-xl rounded-2xl border border-primary/15 bg-background/70 p-3 sm:p-4 backdrop-blur-md shadow-[0_4px_24px_rgba(73,51,31,0.05)]">
              {loadingPublicStats ? (
                <div className="grid grid-cols-3 divide-x divide-x-reverse divide-primary/15">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 px-3 py-1">
                      <div className="size-10 shrink-0 animate-pulse rounded-xl bg-primary/10" />
                      <div className="flex flex-col gap-1.5">
                        <div className="h-6 w-12 animate-pulse rounded bg-muted" />
                        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : publicStats ? (
                <div className="grid grid-cols-3 divide-x divide-x-reverse divide-primary/15">
                  {/* Provider Stat */}
                  <div className="group flex items-center gap-3 px-2 sm:px-3 py-1 transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-sm">
                      <ShieldCheck className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                        +{publicStats.providers.toLocaleString('en-US')}
                      </p>
                      <p className="truncate text-xs font-medium text-muted-foreground">
                        خبيرة موثوقة
                      </p>
                    </div>
                  </div>

                  {/* Customer Stat */}
                  <div className="group flex items-center gap-3 px-2 sm:px-3 py-1 transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-sm">
                      <Heart className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                        +{publicStats.customers.toLocaleString('en-US')}
                      </p>
                      <p className="truncate text-xs font-medium text-muted-foreground">
                        عميلة راضية
                      </p>
                    </div>
                  </div>

                  {/* Categories Stat */}
                  <div className="group flex items-center gap-3 px-2 sm:px-3 py-1 transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-sm">
                      <LayoutGrid className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                        {publicStats.categories.toLocaleString('en-US')}
                      </p>
                      <p className="truncate text-xs font-medium text-muted-foreground">
                        تصنيفات متنوعة
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ── Services Section: كل ما تحتاجينه، في مكان واحد ───────────────────────── */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-eyebrow">تجربة مصممة لك</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
              كل ما تحتاجينه، في مكان واحد
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Scroll arrows — hidden on mobile (carousel is touch-scrollable natively) */}
            <button
              onClick={() => scroll('right')}
              className="hidden sm:flex size-10 items-center justify-center rounded-full border border-primary/20 bg-background text-primary transition-colors hover:bg-primary/10"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              onClick={() => scroll('left')}
              className="hidden sm:flex size-10 items-center justify-center rounded-full border border-primary/20 bg-background text-primary transition-colors hover:bg-primary/10"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={() => router.push('/categories')}
              className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline sm:ms-4"
            >
              عرض كل الفئات
              <ArrowLeft className="size-4" />
            </button>
          </div>
        </div>

        <div className="relative mt-10">
          {loadingCategories ? (
            <div className="flex gap-4 overflow-hidden py-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-[320px] w-[260px] md:w-[300px] shrink-0 animate-pulse rounded-[28px] bg-muted border border-border/50"
                />
              ))}
            </div>
          ) : categoriesList.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center">
              <Sparkles className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">لا تتوفر فئات حالياً.</p>
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-6 scrollbar-none"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {categoriesList.map((category) => {
                const img = getCategoryImage(category)

                return (
                  <button
                    key={category.id}
                    onClick={() => router.push(`/services?categoryId=${encodeURIComponent(category.id)}&category=${encodeURIComponent(category.name)}`)}
                    className="group relative h-[320px] w-[260px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-border/50 text-start shadow-[0_8px_22px_rgba(73,51,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(73,51,31,0.10)] md:w-[300px]"
                  >
                    <div className="absolute inset-0">
                      <img
                        src={img}
                        alt={category.name}
                        onError={(e) => {
                          const t = e.currentTarget as HTMLImageElement
                          if (!t.src.endsWith('/serv-def.jpg')) t.src = '/serv-def.jpg'
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent transition-colors duration-500 group-hover:from-black/80 group-hover:via-black/35" />
                    </div>

                    <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end">
                      <span className="block font-serif text-2xl font-semibold text-white drop-shadow-md">
                        {category.name}
                      </span>

                      <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4">
                        <span className="block text-xs font-medium text-white/90">استكشاف الخبيرات</span>
                        <ArrowUpLeft className="size-5 text-white transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1" />
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Providers Section: خبيرات يثق بهن أهل العلا ───────────────────────────── */}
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
              className="hidden items-center gap-2 text-sm font-semibold text-primary hover:underline sm:flex"
            >
              اكتشفي الخبيرات
              <ArrowLeft className="size-4" />
            </button>
          </div>

          {loadingProviders ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse overflow-hidden rounded-[26px] border border-border bg-card p-5">
                  <div className="h-56 w-full rounded-2xl bg-muted" />
                  <div className="mt-4 h-5 w-1/2 rounded bg-muted" />
                  <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
                  <div className="mt-6 flex justify-between border-t border-border pt-4">
                    <div className="h-4 w-1/4 rounded bg-muted" />
                    <div className="h-8 w-24 rounded-full bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : providersList.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center">
              <p className="text-sm text-muted-foreground">لا تتوفر خبيرات حالياً.</p>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {providersList.slice(0, 3).map((provider) => {
                const cityName = provider.providerProfile?.serviceCity?.name || 'العلا'
                const modeLabel = getServiceModeBadge(provider.providerProfile?.serviceMode)
                const prices =
                  provider.providerServices
                    ?.map((s) => Number(s.price))
                    .filter((p) => !isNaN(p) && p > 0) || []
                const minPrice = prices.length > 0 ? Math.min(...prices) : null

                return (
                  <article
                    key={provider.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-[26px] border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                  >
                    <div>
                      {/* Image */}
                      <div className="relative h-56 w-full overflow-hidden bg-muted">
                        <img
                          src={
                            provider.profileImage && provider.profileImage.startsWith('/')
                              ? provider.profileImage
                              : provider.profileImage
                                ? provider.profileImage
                                : '/def.png'
                          }
                          alt={provider.name}
                          onError={(e) => {
                            const t = e.currentTarget as HTMLImageElement
                            if (!t.src.endsWith('/def.png')) t.src = '/def.png'
                          }}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute right-3 top-3 rounded-full bg-background/80 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-md">
                          {modeLabel}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-serif text-xl font-semibold">{provider.name}</h3>
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                              {provider.providerProfile?.bio || 'خبيرة تجميل معتمدة'}
                            </p>
                          </div>
                        {ratingsSummaries[provider.id] && ratingsSummaries[provider.id].totalReviews > 0 ? (
                          <span className="flex items-center gap-1 text-xs font-semibold text-amber-500 shrink-0">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            <span>{Number(ratingsSummaries[provider.id].averageRating).toFixed(1)}</span>
                            <span className="text-[10px] text-muted-foreground font-normal">
                              ({ratingsSummaries[provider.id].totalReviews})
                            </span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-semibold text-amber-500 shrink-0">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            جديدة
                          </span>
                        )}
                        </div>

                        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="size-3.5 text-primary" />
                          <span>{cityName}</span>
                          {provider.providerServices && provider.providerServices.length > 0 && (
                            <>
                              <span className="mx-0.5">•</span>
                              <Scissors className="size-3.5 text-muted-foreground" />
                              <span>{provider.providerServices.length} خدمة</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="p-5 pt-0">
                      <div className="flex items-center justify-between border-t border-border pt-4">
                        <span className="text-sm font-semibold text-primary">
                          {minPrice !== null ? `من ${minPrice} ر.س` : 'حسب الخدمة'}
                        </span>
                        <button
                          onClick={() => router.push(`/providers/${provider.id}`)}
                          className="rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                          عرض الملف
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

