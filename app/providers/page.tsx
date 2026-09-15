'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Star,
  RefreshCw,
  User,
  Scissors,
  X,
} from 'lucide-react'
import { getProviders } from '@/lib/api/services/providers/providers.service'
import type { ProviderListItem, ServiceMode, ProvidersResponse } from '@/lib/api/services/providers/providers.type'
import { PageWrap } from '@/components/shared-components'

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

export default function ProvidersPage() {
  const router = useRouter()
  const [providersList, setProvidersList] = useState<ProviderListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const limit = 9
  const [paginationMeta, setPaginationMeta] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  })

  const loadProviders = useCallback(async (query: string, targetPage: number) => {
    try {
      setLoading(true)
      setError(null)
      const res: any = await getProviders(query.trim(), targetPage, limit)
      
      const items: ProviderListItem[] = Array.isArray(res)
        ? res
        : res.data || res.items || []
      
      const meta = res.meta || {
        total: res.total ?? items.length,
        page: res.page ?? targetPage,
        limit: res.limit ?? limit,
        totalPages: res.totalPages ?? Math.ceil((res.total ?? items.length) / limit),
      }

      setProvidersList(items)
      setPaginationMeta({
        total: meta.total ?? items.length,
        page: meta.page ?? targetPage,
        limit: meta.limit ?? limit,
        totalPages: meta.totalPages ?? 1,
      })
    } catch (err: any) {
      console.error('Error fetching providers:', err)
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'تعذر جلب قائمة الخبيرات. يرجى التثبت من الاتصال بالشبكة.'
      )
    } finally {
      setLoading(false)
    }
  }, [limit])

  // Debounced effect when searchQuery or page changes
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProviders(searchQuery, page)
    }, 350)

    return () => clearTimeout(timer)
  }, [searchQuery, page, loadProviders])

  // Reset page to 1 when search query changes
  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setPage(1)
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= paginationMeta.totalPages) {
      setPage(newPage)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <PageWrap eyebrow="خبرات قريبة منك" title="اختاري خبيرة جمالك">
      {/* Search / Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row">
        <div className="relative flex flex-1 items-center gap-3 rounded-xl bg-muted px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            placeholder="ابحثي باسم الخبيرة، الخدمة، أو الحي..."
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange('')}
              className="rounded-full p-1 text-muted-foreground hover:bg-background hover:text-foreground"
              title="مسح البحث"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => loadProviders(searchQuery, page)}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          title="تحديث البيانات"
        >
          <RefreshCw className={`size-4 text-primary ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
      )}

      {/* Error Alert */}
      {!loading && error && (
        <div className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive">
          <p className="text-sm font-medium">{error}</p>
          <button
            onClick={() => loadProviders(searchQuery, page)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RefreshCw className="size-3.5" /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && providersList.length === 0 && (
        <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="size-7" />
          </div>
          <h3 className="mt-4 font-serif text-lg font-semibold">لم يتم العثور على خبيرات</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery ? 'جربي البحث بكلمات أخرى أو مسح البحث.' : 'لا تتوفر خبيرات في النظام حالياً.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => handleSearchChange('')}
              className="mt-5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              مسح البحث
            </button>
          )}
        </div>
      )}

      {/* Provider Grid */}
      {!loading && !error && providersList.length > 0 && (
        <>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {providersList.map((provider) => {
              const cityName = provider.providerProfile?.serviceCity?.name || 'العلا'
              const modeLabel = getServiceModeBadge(provider.providerProfile?.serviceMode)
              const prices =
                provider.providerServices
                  ?.map((s) => Number(s.price))
                  .filter((p) => !isNaN(p) && p > 0) || []
              const minPrice = prices.length > 0 ? Math.min(...prices) : null
              const servicesCount = provider.providerServices?.length || 0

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
                        <span className="flex items-center gap-1 text-xs font-semibold text-amber-500">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          جديدة
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="size-3.5 text-primary" />
                        <span>{cityName}</span>
                        {servicesCount > 0 && (
                          <>
                            <span className="mx-0.5">•</span>
                            <Scissors className="size-3.5 text-muted-foreground" />
                            <span>{servicesCount} خدمة</span>
                          </>
                        )}
                      </div>

                      {/* Services Tags */}
                      {provider.providerServices && provider.providerServices.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {provider.providerServices.slice(0, 3).map((ps) => (
                            <span
                              key={ps.id}
                              className="rounded-lg bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                            >
                              {ps.service?.name}
                            </span>
                          ))}
                          {provider.providerServices.length > 3 && (
                            <span className="rounded-lg bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                              +{provider.providerServices.length - 3}
                            </span>
                          )}
                        </div>
                      )}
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

          {/* Pagination Controls */}
          {paginationMeta.totalPages > 1 && (
            <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
              <p className="text-xs text-muted-foreground">
                عرض الصفـحة <span className="font-semibold text-foreground">{paginationMeta.page}</span> من أصل{' '}
                <span className="font-semibold text-foreground">{paginationMeta.totalPages}</span> (إجمالي{' '}
                {paginationMeta.total} خبيرة)
              </p>

              <div className="flex items-center gap-2">
                {/* Previous (RTL: ChevronRight goes back) */}
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || loading}
                  className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-all hover:bg-muted disabled:opacity-40"
                  title="الصفحة السابقة"
                >
                  <ChevronRight className="size-4" />
                </button>

                {/* Page Number Buttons */}
                {Array.from({ length: paginationMeta.totalPages }, (_, i) => i + 1).map((pNum) => {
                  const isActive = pNum === page
                  return (
                    <button
                      key={pNum}
                      onClick={() => handlePageChange(pNum)}
                      disabled={loading}
                      className={`flex size-9 items-center justify-center rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'border border-border bg-card text-foreground hover:bg-muted'
                      }`}
                    >
                      {pNum}
                    </button>
                  )
                })}

                {/* Next (RTL: ChevronLeft goes forward) */}
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= paginationMeta.totalPages || loading}
                  className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-all hover:bg-muted disabled:opacity-40"
                  title="الصفحة التالية"
                >
                  <ChevronLeft className="size-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </PageWrap>
  )
}


