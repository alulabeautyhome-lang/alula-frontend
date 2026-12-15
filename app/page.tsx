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
  Loader2,
} from 'lucide-react'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import type { Category } from '@/lib/api/services/categories/categories.type'
import { getProviders } from '@/lib/api/services/providers/providers.service'
import type { ProviderListItem, ServiceMode } from '@/lib/api/services/providers/providers.type'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type { ProviderRatingSummary } from '@/lib/api/services/ratings-review/ratings-reviews.type'
import { statsService } from '@/lib/api/services/stats/stats.service'
import type { PublicStats } from '@/lib/api/services/stats/stats.type'
import { InteractiveHeroStats } from '@/components/home/InteractiveHeroStats'
import { getArabicErrorMessage } from '@/lib/utils'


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
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [providersError, setProvidersError] = useState<string | null>(null)
  const [statsError, setStatsError] = useState<string | null>(null)

  const fetchPublicStats = async () => {
    setLoadingPublicStats(true)
    setStatsError(null)
    try { setPublicStats(await statsService.getPublicStats()) }
    catch (error) { setStatsError(getArabicErrorMessage(error, 'تعذر تحميل الإحصائيات الآن.')) }
    finally { setLoadingPublicStats(false) }
  }

  const fetchHomeCategories = async () => {
    setLoadingCategories(true)
    setCategoriesError(null)
    try {
      const data = await getCategories()
      setCategoriesList(Array.isArray(data) ? data : [])
    } catch (error) {
      setCategoriesError(getArabicErrorMessage(error, 'تعذر تحميل فئات الخدمات. يرجى المحاولة مرة أخرى.'))
    } finally { setLoadingCategories(false) }
  }

  const fetchHomeProviders = async () => {
    setLoadingProviders(true)
    setProvidersError(null)
    try {
      const res: any = await getProviders({ limit: 6 })
      const items: ProviderListItem[] = Array.isArray(res) ? res : res?.data || res?.items || []
      setProvidersList(items || [])
      if (items.length > 0) {
        const summariesMap: Record<string, ProviderRatingSummary> = {}
        void Promise.allSettled(items.map(async (provider) => {
          try {
            const summary = await ratingsReviewsService.getProviderRatingSummary(provider.id)
            if (summary) summariesMap[provider.id] = summary
          } catch { /* Rating summaries are optional; provider cards remain usable without them. */ }
        })).then(() => setRatingsSummaries(summariesMap))
      }
    } catch (error) {
      setProvidersError(getArabicErrorMessage(error, 'تعذر تحميل قائمة الخبيرات. يرجى المحاولة مرة أخرى.'))
    } finally { setLoadingProviders(false) }
  }

  useEffect(() => {
    void fetchPublicStats()
    void fetchHomeCategories()
    void fetchHomeProviders()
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

            {/* ── Desktop Stats: Modern, simple, interactive luxury floating pill ── */}
            <InteractiveHeroStats
              stats={publicStats}
              loading={loadingPublicStats}
            />
            {statsError && <div role="alert" className="mt-3 flex items-center gap-3 text-xs text-destructive"><span>{statsError}</span><button type="button" onClick={() => void fetchPublicStats()} className="font-semibold underline">إعادة المحاولة</button></div>}
          </div>
        </div>
      </section>

      {/* ── Services Section: كل ما تحتاجينه، في مكان واحد ───────────────────────── */}
      <section id="categories" className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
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
                  className="h-[320px] w-[260px] md:w-[300px] shrink-0 animate-pulse rounded-[28px] bg-muted border border-border"
                />
              ))}
            </div>
          ) : categoriesError ? (
            <div role="alert" className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
              <p className="text-sm text-destructive">{categoriesError}</p>
              <button type="button" onClick={() => void fetchHomeCategories()} className="mt-3 rounded-full border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive">إعادة المحاولة</button>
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
                    className="group relative h-[320px] w-[260px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-border text-start shadow-[0_8px_22px_rgba(73,51,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(73,51,31,0.10)] md:w-[300px]"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/25 to-transparent transition-colors duration-500 group-hover:from-foreground/80 group-hover:via-foreground/35" />
                    </div>

                    <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end">
                      <span className="block font-serif text-2xl font-semibold text-primary-foreground drop-shadow-md">
                        {category.name}
                      </span>

                      <div className="mt-4 flex items-center justify-between border-t border-card/20 pt-4">
                        <span className="block text-xs font-medium text-primary-foreground/90">استكشاف الخبيرات</span>
                        <ArrowUpLeft className="size-5 text-primary-foreground transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1" />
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
      <section id="providers" className="soft-surface px-5 py-20 lg:px-10 lg:py-24">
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
          ) : providersError ? (
            <div role="alert" className="mt-10 rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
              <p className="text-sm text-destructive">{providersError}</p>
              <button type="button" onClick={() => void fetchHomeProviders()} className="mt-3 rounded-full border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive">إعادة المحاولة</button>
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
                            <span className="flex items-center gap-1 text-xs font-semibold text-warning shrink-0">
                              <Star className="size-3.5 fill-rating text-rating" />
                              <span>{Number(ratingsSummaries[provider.id].averageRating).toFixed(1)}</span>
                              <span className="text-2xs text-muted-foreground font-normal">
                                ({ratingsSummaries[provider.id].totalReviews})
                              </span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs font-semibold text-warning shrink-0">
                              <Star className="size-3.5 fill-rating text-rating" />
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

