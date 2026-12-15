'use client'

import { useState, useEffect, useCallback, useMemo, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getArabicErrorMessage } from '@/lib/utils'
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
  SlidersHorizontal,
  Home,
  Building2,
  Car,
  RotateCcw,
  Sparkles,
  DollarSign,
  ChevronDown,
  Layers,
  CheckCircle2,
} from 'lucide-react'
import { getProviders } from '@/lib/api/services/providers/providers.service'
import type {
  ProviderListItem,
  ServiceMode,
  GetProvidersParams,
} from '@/lib/api/services/providers/providers.type'
import { getCities } from '@/lib/api/services/cities/cities.service'
import type { City } from '@/lib/api/services/cities/cities.type'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import type { Category } from '@/lib/api/services/categories/categories.type'
import { getServices } from '@/lib/api/services/services/services.service'
import type { Service } from '@/lib/api/services/services/services.type'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type { ProviderRatingSummary } from '@/lib/api/services/ratings-review/ratings-reviews.type'
import { PageWrap } from '@/components/shared-components'


const SERVICE_MODES: { value: ServiceMode; label: string; icon: typeof Home }[] = [
  { value: 'HOME', label: 'خدمة منزلية (مقر الخبيرة)', icon: Home },
  { value: 'CLIENT_HOME', label: 'زيارات منزلية (منزل العميلة)', icon: Car },
  { value: 'SALON', label: 'في الصالون', icon: Building2 },
  { value: 'HOME_AND_CLIENT_HOME', label: 'منزلي وزيارات منزلية', icon: Sparkles },
]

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

function ProvidersContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Initial values from URL search params if present
  const initialSearch = searchParams.get('search') || ''
  const initialCategory = searchParams.get('categoryId') || ''
  const initialService = searchParams.get('serviceId') || ''
  const initialCity = searchParams.get('cityId') || ''
  const initialMode = (searchParams.get('serviceMode') as ServiceMode) || ''
  const initialMinPrice = searchParams.get('minPrice') || ''
  const initialMaxPrice = searchParams.get('maxPrice') || ''

  // Filter States
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [selectedCityId, setSelectedCityId] = useState<string>(initialCity)
  const [selectedServiceMode, setSelectedServiceMode] = useState<ServiceMode | ''>(initialMode)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialCategory)
  const [selectedServiceId, setSelectedServiceId] = useState<string>(initialService)
  const [minPrice, setMinPrice] = useState<string>(initialMinPrice)
  const [maxPrice, setMaxPrice] = useState<string>(initialMaxPrice)
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(
    Boolean(initialCity || initialMode || initialMinPrice || initialMaxPrice)
  )
  const [page, setPage] = useState(1)

  // Sync search query from URL (e.g. when navigating from Header search bar)
  useEffect(() => {
    const newSearch = searchParams.get('search') || ''
    setSearchQuery(newSearch)
    setPage(1)
  }, [searchParams])

  // Options states
  const [cities, setCities] = useState<City[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [filterOptionsError, setFilterOptionsError] = useState<string | null>(null)
  const [filterOptionsLoading, setFilterOptionsLoading] = useState(true)

  // Data & Pagination States
  const [providersList, setProvidersList] = useState<ProviderListItem[]>([])
  const [ratingsSummaries, setRatingsSummaries] = useState<Record<string, ProviderRatingSummary>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const limit = 9
  const [paginationMeta, setPaginationMeta] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  })
  const providerRequestId = useRef(0)

  // Load filter options independently from the provider results.
  const fetchFilterOptions = useCallback(async () => {
    setFilterOptionsLoading(true)
    setFilterOptionsError(null)
    try {
      const [citiesData, categoriesData, servicesData] = await Promise.allSettled([
        getCities(), getCategories(), getServices(),
      ])
      const failures: string[] = []
      if (citiesData.status === 'fulfilled' && Array.isArray(citiesData.value)) setCities(citiesData.value.filter((c) => c.isActive !== false))
      else failures.push('المدن')
      if (categoriesData.status === 'fulfilled' && Array.isArray(categoriesData.value)) setCategories(categoriesData.value.filter((c) => c.isActive !== false))
      else failures.push('التصنيفات')
      if (servicesData.status === 'fulfilled' && Array.isArray(servicesData.value)) setServices(servicesData.value.filter((s) => s.isActive !== false))
      else failures.push('الخدمات')
      if (failures.length) setFilterOptionsError(`تعذر تحميل بعض خيارات التصفية (${failures.join('، ')}).`)
    } finally { setFilterOptionsLoading(false) }
  }, [])

  useEffect(() => { void fetchFilterOptions() }, [fetchFilterOptions])

  // Filtered services based on selected category
  const availableServices = useMemo(() => {
    if (!selectedCategoryId) return services
    return services.filter((s) => s.categoryId === selectedCategoryId || s.category?.id === selectedCategoryId)
  }, [services, selectedCategoryId])

  // Count active filters (excluding search & category pill if active, or count all applied options)
  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (selectedCityId) count++
    if (selectedServiceMode) count++
    if (selectedCategoryId) count++
    if (selectedServiceId) count++
    if (minPrice) count++
    if (maxPrice) count++
    return count
  }, [selectedCityId, selectedServiceMode, selectedCategoryId, selectedServiceId, minPrice, maxPrice])

  // Active filter helper names
  const activeCityName = cities.find((c) => c.id === selectedCityId)?.name
  const activeCategoryName = categories.find((c) => c.id === selectedCategoryId)?.name
  const activeService = services.find((s) => s.id === selectedServiceId)
  const activeServiceName = activeService?.name
  const activeModeLabel = SERVICE_MODES.find((m) => m.value === selectedServiceMode)?.label

  // Fetch Providers using getProviders(params)
  const loadProviders = useCallback(
    async (targetPage: number) => {
      const requestId = ++providerRequestId.current
      try {
        setLoading(true)
        setError(null)

        const params: GetProvidersParams = {
          page: targetPage,
          limit,
        }

        if (searchQuery.trim()) {
          params.search = searchQuery.trim()
        }
        if (selectedCityId) {
          params.cityId = selectedCityId
        }
        if (selectedServiceMode) {
          params.serviceMode = selectedServiceMode
        }
        if (selectedCategoryId) {
          params.categoryId = selectedCategoryId
        }
        if (selectedServiceId) {
          params.serviceId = selectedServiceId
        }
        if (minPrice && !isNaN(Number(minPrice))) {
          params.minPrice = Number(minPrice)
        }
        if (maxPrice && !isNaN(Number(maxPrice))) {
          params.maxPrice = Number(maxPrice)
        }

        const res = await getProviders(params)
        if (requestId !== providerRequestId.current) return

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

        // Fetch rating summaries for providers asynchronously
        if (items.length > 0) {
          const summariesMap: Record<string, ProviderRatingSummary> = {}
          void Promise.allSettled(items.map(async (p) => {
              try {
                const s = await ratingsReviewsService.getProviderRatingSummary(p.id)
                if (s) summariesMap[p.id] = s
              } catch {}
            })).then(() => {
            if (requestId !== providerRequestId.current) return
            setRatingsSummaries((prev) => ({ ...prev, ...summariesMap }))
          })
        }
      } catch (err: any) {
        if (requestId !== providerRequestId.current) return
        console.error('Error fetching providers:', err)
        setError(getArabicErrorMessage(err, 'تعذر جلب قائمة الخبيرات. يرجى التحقق من الاتصال والمحاولة مجددًا.'))
      } finally {
        if (requestId === providerRequestId.current) setLoading(false)
      }
    },
    [
      searchQuery,
      selectedCityId,
      selectedServiceMode,
      selectedCategoryId,
      selectedServiceId,
      minPrice,
      maxPrice,
      limit,
    ]
  )

  // Debounced trigger when any filter or page changes
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProviders(page)
    }, 300)

    return () => clearTimeout(timer)
  }, [page, loadProviders])

  // Reset page to 1 when changing filters
  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setPage(1)
  }

  const handleCategorySelect = (catId: string) => {
    setSelectedCategoryId(catId)
    // If current selectedServiceId doesn't belong to new category, reset it
    if (catId && selectedServiceId) {
      const srv = services.find((s) => s.id === selectedServiceId)
      if (srv && srv.categoryId !== catId && srv.category?.id !== catId) {
        setSelectedServiceId('')
      }
    }
    setPage(1)
  }

  const handleClearAllFilters = () => {
    setSearchQuery('')
    setSelectedCityId('')
    setSelectedServiceMode('')
    setSelectedCategoryId('')
    setSelectedServiceId('')
    setMinPrice('')
    setMaxPrice('')
    setPage(1)
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= paginationMeta.totalPages) {
      setPage(newPage)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleProviderClick = (providerId: string) => {
    if (selectedServiceId) {
      router.push(`/providers/${providerId}?serviceId=${encodeURIComponent(selectedServiceId)}`)
    } else {
      router.push(`/providers/${providerId}`)
    }
  }

  return (
    <PageWrap eyebrow="خبرات قريبة منك" title="اختاري خبيرة جمالك">
      {/* ── Targeted Service Highlight Banner (When filtered by serviceId) ── */}
      {selectedServiceId && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:px-6 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
              <Scissors className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-primary">الخدمة المحددة</p>
              <h2 className="font-serif text-lg font-bold text-foreground">
                {activeServiceName || 'خدمة مختارة'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {paginationMeta.total} خبيرة تقدم هذه الخدمة
            </span>
            <button
              onClick={() => {
                setSelectedServiceId('')
                setPage(1)
              }}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <X className="size-3.5" />
              <span>عرض جميع الخدمات</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Top Search & Quick Category Bar ── */}
      <div className="space-y-4">
        {/* Search / Filter Trigger Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center shadow-xs">
          {/* Search Input */}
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

          <div className="flex items-center gap-2">
            {/* Toggle Advanced Filters Button */}
            <button
              onClick={() => setIsAdvancedFiltersOpen((prev) => !prev)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                isAdvancedFiltersOpen || activeFiltersCount > 0
                  ? 'border-primary/50 bg-primary/10 text-primary shadow-xs'
                  : 'border-border bg-card text-foreground hover:bg-muted'
              }`}
            >
              <SlidersHorizontal className="size-4" />
              <span>فلاتر متقدمة</span>
              {activeFiltersCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-2xs font-bold text-primary-foreground">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => loadProviders(page)}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
              title="تحديث البيانات"
            >
              <RefreshCw className={`size-4 text-primary ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">تحديث</span>
            </button>
          </div>
        </div>

        {filterOptionsLoading && <p role="status" className="mt-3 text-xs text-muted-foreground">جارٍ تحميل خيارات التصفية…</p>}
        {filterOptionsError && <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-xs"><span>{filterOptionsError}</span><button type="button" onClick={() => void fetchFilterOptions()} disabled={filterOptionsLoading} className="font-semibold text-primary underline disabled:opacity-60">{filterOptionsLoading ? 'جارٍ التحديث…' : 'إعادة المحاولة'}</button></div>}

        {/* Categories Quick Selector Pills */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => handleCategorySelect('')}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategoryId === ''
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'border border-border bg-card text-muted-foreground hover:bg-muted'
              }`}
            >
              جميع الأقسام
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'border border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {cat.name}
                </button>
              )
            })}
          </div>
        )}

        {/* ── Collapsible Advanced Filters Drawer ── */}
        {isAdvancedFiltersOpen && (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-5 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                <SlidersHorizontal className="size-4 text-primary" />
                <span>تصفية مخصصة حسب المتطلبات</span>
              </div>
              {activeFiltersCount > 0 && (
                <button
                  onClick={handleClearAllFilters}
                  className="flex items-center gap-1 text-xs font-semibold text-destructive hover:underline"
                >
                  <RotateCcw className="size-3.5" />
                  <span>إعادة تعيين الكل</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* 1. City Select */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <MapPin className="size-3.5 text-primary" />
                  <span>المدينة</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedCityId}
                    onChange={(e) => {
                      setSelectedCityId(e.target.value)
                      setPage(1)
                    }}
                    className="w-full appearance-none rounded-xl border border-border bg-muted/60 px-3.5 py-2.5 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-background"
                  >
                    <option value="">جميع المدن</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              {/* 2. Service Mode Select */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Building2 className="size-3.5 text-primary" />
                  <span>مكان تقديم الخدمة</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedServiceMode}
                    onChange={(e) => {
                      setSelectedServiceMode(e.target.value as ServiceMode | '')
                      setPage(1)
                    }}
                    className="w-full appearance-none rounded-xl border border-border bg-muted/60 px-3.5 py-2.5 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-background"
                  >
                    <option value="">جميع الأماكن</option>
                    {SERVICE_MODES.map((mode) => (
                      <option key={mode.value} value={mode.value}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              {/* 3. Specific Service Select */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Scissors className="size-3.5 text-primary" />
                  <span>الخدمة المطلوبة</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedServiceId}
                    onChange={(e) => {
                      setSelectedServiceId(e.target.value)
                      setPage(1)
                    }}
                    className="w-full appearance-none rounded-xl border border-border bg-muted/60 px-3.5 py-2.5 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-background"
                  >
                    <option value="">جميع الخدمات</option>
                    {availableServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              {/* 4. Price Range */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <DollarSign className="size-3.5 text-primary" />
                  <span>نطاق السعر (ر.س)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="من"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value)
                      setPage(1)
                    }}
                    className="w-1/2 rounded-xl border border-border bg-muted/60 px-3 py-2.5 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-background placeholder:text-muted-foreground"
                  />
                  <span className="text-xs text-muted-foreground">-</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="إلى"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value)
                      setPage(1)
                    }}
                    className="w-1/2 rounded-xl border border-border bg-muted/60 px-3 py-2.5 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-background placeholder:text-muted-foreground"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Active Filters Chips ── */}
        {(activeFiltersCount > 0 || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-medium text-muted-foreground">الفلاتر المطبقة:</span>

            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground">
                <span>بحث: &quot;{searchQuery}&quot;</span>
                <button
                  onClick={() => handleSearchChange('')}
                  className="rounded-full hover:bg-background/80 p-0.5"
                >
                  <X className="size-3 text-muted-foreground hover:text-foreground" />
                </button>
              </span>
            )}

            {activeCategoryName && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span>القسم: {activeCategoryName}</span>
                <button
                  onClick={() => handleCategorySelect('')}
                  className="rounded-full hover:bg-primary/20 p-0.5"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}

            {activeServiceName && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Scissors className="size-3" />
                <span>الخدمة: {activeServiceName}</span>
                <button
                  onClick={() => {
                    setSelectedServiceId('')
                    setPage(1)
                  }}
                  className="rounded-full hover:bg-primary/20 p-0.5"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}

            {activeCityName && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground">
                <MapPin className="size-3 text-primary" />
                <span>{activeCityName}</span>
                <button
                  onClick={() => {
                    setSelectedCityId('')
                    setPage(1)
                  }}
                  className="rounded-full hover:bg-background/80 p-0.5"
                >
                  <X className="size-3 text-muted-foreground hover:text-foreground" />
                </button>
              </span>
            )}

            {activeModeLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground">
                <span>{activeModeLabel}</span>
                <button
                  onClick={() => {
                    setSelectedServiceMode('')
                    setPage(1)
                  }}
                  className="rounded-full hover:bg-background/80 p-0.5"
                >
                  <X className="size-3 text-muted-foreground hover:text-foreground" />
                </button>
              </span>
            )}

            {(minPrice || maxPrice) && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs text-foreground">
                <span>
                  السعر:{' '}
                  {minPrice && maxPrice
                    ? `${minPrice} - ${maxPrice} ر.س`
                    : minPrice
                    ? `من ${minPrice} ر.س`
                    : `حتى ${maxPrice} ر.س`}
                </span>
                <button
                  onClick={() => {
                    setMinPrice('')
                    setMaxPrice('')
                    setPage(1)
                  }}
                  className="rounded-full hover:bg-background/80 p-0.5"
                >
                  <X className="size-3 text-muted-foreground hover:text-foreground" />
                </button>
              </span>
            )}

            <button
              onClick={handleClearAllFilters}
              className="text-xs font-semibold text-primary hover:underline ms-2"
            >
              مسح الكل
            </button>
          </div>
        )}
      </div>

      {/* ── Loading Skeleton ── */}
      {loading && (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-[26px] border border-border bg-card p-5"
            >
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

      {/* ── Error Alert ── */}
      {!loading && error && (
        <div className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive">
          <p className="text-sm font-medium">{error}</p>
          <button
            onClick={() => loadProviders(page)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RefreshCw className="size-3.5" /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && !error && providersList.length === 0 && (
        <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="size-7" />
          </div>
          <h3 className="mt-4 font-serif text-lg font-semibold">لم يتم العثور على خبيرات</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeFiltersCount > 0 || searchQuery
              ? 'جربي تغيير خيارات البحث أو التصفية لتوسيع النتائج.'
              : 'لا تتوفر خبيرات في النظام حالياً.'}
          </p>
          {(activeFiltersCount > 0 || searchQuery) && (
            <button
              onClick={handleClearAllFilters}
              className="mt-5 rounded-full border border-border bg-background px-5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              إعادة تعيين جميع الفلاتر
            </button>
          )}
        </div>
      )}

      {/* ── Provider Grid ── */}
      {!loading && !error && providersList.length > 0 && (
        <>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {providersList.map((provider) => {
              const cityName = provider.providerProfile?.serviceCity?.name || 'العلا'
              const modeLabel = getServiceModeBadge(provider.providerProfile?.serviceMode)
              
              // Find matching service item if serviceId is active
              const matchedServiceItem = selectedServiceId
                ? provider.providerServices?.find(
                    (ps) => ps.service?.id === selectedServiceId || ps.id === selectedServiceId
                  )
                : null

              const prices =
                provider.providerServices
                  ?.map((s) => Number(s.price))
                  .filter((p) => !isNaN(p) && p > 0) || []
              const minPriceVal = prices.length > 0 ? Math.min(...prices) : null
              const servicesCount = provider.providerServices?.length || 0

              return (
                <article
                  key={provider.id}
                  onClick={() => handleProviderClick(provider.id)}
                  className="group flex flex-col justify-between overflow-hidden rounded-[26px] border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-md cursor-pointer"
                >
                  <div>
                    {/* Image & Mode Badge */}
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
                      <div className="absolute right-3 top-3 rounded-full bg-background/85 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-md shadow-xs">
                        {modeLabel}
                      </div>

                      {matchedServiceItem && (
                        <div className="absolute left-3 top-3 rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold text-primary-foreground backdrop-blur-md shadow-xs flex items-center gap-1">
                          <CheckCircle2 className="size-3.5" />
                          <span>تقدم الخدمة</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-serif text-xl font-semibold group-hover:text-primary transition-colors">
                            {provider.name}
                          </h3>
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
                          {provider.providerServices.slice(0, 3).map((ps) => {
                            const isCurrentService =
                              selectedServiceId &&
                              (ps.service?.id === selectedServiceId || ps.id === selectedServiceId)
                            return (
                              <span
                                key={ps.id}
                                className={`rounded-lg px-2 py-0.5 text-2xs font-medium transition-colors ${
                                  isCurrentService
                                    ? 'bg-primary/15 text-primary border border-primary/30 font-semibold'
                                    : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {ps.service?.name}
                              </span>
                            )
                          })}
                          {provider.providerServices.length > 3 && (
                            <span className="rounded-lg bg-muted px-2 py-0.5 text-2xs text-muted-foreground">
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
                      <div>
                        {matchedServiceItem ? (
                          <div>
                            <span className="text-2xs text-muted-foreground block">سعر الخدمة</span>
                            <span className="text-sm font-bold text-primary">
                              {matchedServiceItem.price} ر.س
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm font-semibold text-primary">
                            {minPriceVal !== null ? `من ${minPriceVal} ر.س` : 'حسب الخدمة'}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleProviderClick(provider.id)
                        }}
                        className="rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        {matchedServiceItem ? 'حجز الخدمة' : 'عرض الملف'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {/* ── Pagination Controls ── */}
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

export default function ProvidersPage() {
  return (
    <Suspense
      fallback={
        <PageWrap eyebrow="خبرات قريبة منك" title="اختاري خبيرة جمالك">
          <div className="p-8 text-center text-muted-foreground animate-pulse">
            جاري تحميل قائمة الخبيرات...
          </div>
        </PageWrap>
      }
    >
      <ProvidersContent />
    </Suspense>
  )
}
