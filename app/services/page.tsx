'use client'

import { useState, useEffect, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Search, RefreshCw, Scissors, Sparkles, X } from 'lucide-react'
import { getServices } from '@/lib/api/services/services/services.service'
import type { Service } from '@/lib/api/services/services/services.type'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import type { Category } from '@/lib/api/services/categories/categories.type'
import { PageWrap } from '@/components/shared-components'
import { getArabicErrorMessage } from '@/lib/utils'

function getServiceImage(service: Service): string {
  if (service.image) return service.image
  return '/serv-def.jpg'
}

function ServicesContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const categoryIdFromUrl = searchParams.get('categoryId') || ''
  const categoryNameFromUrl = searchParams.get('category') || ''

  const [servicesList, setServicesList] = useState<Service[]>([])
  const [categoriesList, setCategoriesList] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categoriesWarning, setCategoriesWarning] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(categoryIdFromUrl)

  const fetchInitialData = async () => {
    try {
      setLoading(true)
      setError(null)
      setCategoriesWarning(null)
      const [servicesData, categoriesData] = await Promise.allSettled([
        getServices(),
        getCategories(),
      ])

      let loadedServices: Service[] = []
      if (servicesData.status === 'fulfilled' && Array.isArray(servicesData.value)) {
        loadedServices = servicesData.value.filter((s) => s.isActive !== false)
        setServicesList(loadedServices)
      } else {
        setError(getArabicErrorMessage(servicesData.status === 'rejected' ? servicesData.reason : null, 'تعذر تحميل قائمة الخدمات. يرجى المحاولة مرة أخرى.'))
      }

      if (categoriesData.status === 'fulfilled' && Array.isArray(categoriesData.value)) {
        const activeCategories = categoriesData.value.filter((c) => c.isActive !== false)
        setCategoriesList(activeCategories)

        // If categoryName was passed in URL but not categoryId, resolve it
        if (!categoryIdFromUrl && categoryNameFromUrl) {
          const matched = activeCategories.find((c) => c.name === categoryNameFromUrl)
          if (matched) {
            setSelectedCategoryId(matched.id)
          }
        }
      } else {
        setCategoriesWarning(getArabicErrorMessage(categoriesData.status === 'rejected' ? categoriesData.reason : null, 'تعذر تحميل بعض خيارات التصنيف.'))
      }
    } catch (err: any) {
      console.error('Error fetching services:', err)
      setError(getArabicErrorMessage(err, 'تعذر جلب قائمة الخدمات. يرجى التحقق من الاتصال والمحاولة مجددًا.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInitialData()
  }, [])

  // Filter services by search query and category
  const filteredServices = useMemo(() => {
    return servicesList.filter((service) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (service.description && service.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (service.category?.name && service.category.name.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory =
        !selectedCategoryId ||
        service.categoryId === selectedCategoryId ||
        service.category?.id === selectedCategoryId

      return matchesSearch && matchesCategory
    })
  }, [servicesList, searchQuery, selectedCategoryId])

  // Select a service and advance to /providers?serviceId=...
  const handleSelectService = (service: Service) => {
    router.push(`/providers?serviceId=${encodeURIComponent(service.id)}`)
  }

  return (
    <PageWrap eyebrow="اكتشفي عالم الجمال" title="اختاري الخدمة المناسبة">
      {/* ── Search & Filter Controls ────────────────────────────────── */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between shadow-xs">
        {/* Search input */}
        <div className="relative flex flex-1 items-center gap-3 rounded-2xl bg-muted px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            placeholder="ابحثي باسم الخدمة أو الوصف..."
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="rounded-full p-1 text-muted-foreground hover:bg-background hover:text-foreground"
              title="مسح البحث"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Refresh button */}
        <button
          onClick={fetchInitialData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border px-5 py-3 text-xs font-semibold transition-colors hover:bg-muted disabled:opacity-50"
          title="تحديث البيانات"
        >
          <RefreshCw className={`size-4 text-primary ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* Category Pills Filter */}
      {categoriesList.length > 0 && (
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategoryId('')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              !selectedCategoryId
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
            }`}
          >
            الكل ({servicesList.length})
          </button>
          {categoriesList.map((cat) => {
            const count = servicesList.filter(
              (s) => s.categoryId === cat.id || s.category?.id === cat.id
            ).length
            const isSelected = selectedCategoryId === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                }`}
              >
                {cat.name} ({count})
              </button>
            )
          })}
        </div>
      )}

      {/* ── Loading Skeletons ─────────────────────────────────────────── */}
      {loading && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-[320px] animate-pulse overflow-hidden rounded-[26px] bg-muted border border-border"
            />
          ))}
        </div>
      )}

      {!loading && categoriesWarning && !error && <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning/5 p-4 text-sm text-foreground"><span>{categoriesWarning}</span><button type="button" onClick={() => void fetchInitialData()} className="font-semibold text-primary underline">إعادة المحاولة</button></div>}

      {/* ── Error Alert ──────────────────────────────────────────────── */}
      {!loading && error && (
        <div className="mt-8 rounded-3xl border border-destructive/20 bg-destructive/10 p-8 text-center text-destructive">
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={fetchInitialData}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90"
          >
            <RefreshCw className="size-3.5" /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* ── Empty State ──────────────────────────────────────────────── */}
      {!loading && !error && filteredServices.length === 0 && (
        <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <Scissors className="mx-auto size-10 text-muted-foreground" />
          <h3 className="mt-4 font-serif text-lg font-semibold">لم يتم العثور على خدمات</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery || selectedCategoryId
              ? 'جربي تغيير خيارات البحث أو التصفية.'
              : 'لا تتوفر خدمات في النظام حالياً.'}
          </p>
          {(searchQuery || selectedCategoryId) && (
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategoryId('')
              }}
              className="mt-5 rounded-full border border-border bg-background px-5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              إعادة ضبط الفلترة
            </button>
          )}
        </div>
      )}

      {/* ── Services Grid ────────────────────────────────────────────── */}
      {!loading && !error && filteredServices.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => {
            const img = getServiceImage(service)

            return (
              <button
                key={service.id}
                onClick={() => handleSelectService(service)}
                className="group relative h-[340px] overflow-hidden rounded-[26px] border border-border bg-card text-start shadow-xs transition-all hover:-translate-y-1.5 hover:shadow-lg"
              >
                {/* Image */}
                <div className="absolute inset-0">
                  <img
                    src={img}
                    alt={service.name}
                    onError={(e) => {
                      const t = e.currentTarget as HTMLImageElement
                      if (!t.src.endsWith('/serv-def.jpg')) t.src = '/serv-def.jpg'
                    }}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/25 to-transparent transition-colors duration-500 group-hover:from-foreground/85 group-hover:via-foreground/35" />
                </div>

                {/* Category Badge */}
                {service.category?.name && (
                  <div className="absolute start-4 top-4 z-10 rounded-full bg-background/85 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md shadow-xs">
                    <Sparkles className="inline-block size-3.5 me-1" />
                    {service.category.name}
                  </div>
                )}

                {/* Content */}
                <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end">
                  <h3 className="font-serif text-2xl font-bold text-primary-foreground drop-shadow-md group-hover:text-warning transition-colors">
                    {service.name}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-primary-foreground/90 line-clamp-2">
                    {service.description || 'خدمة احترافية متميزة مصممة لعنايتك وجمالك.'}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-card/20 pt-3">
                    <span className="text-xs font-semibold text-primary-foreground/90">عرض الخبيرات المتاحة لهذه الخدمة</span>
                    <ArrowLeft className="size-4.5 text-primary-foreground transition-transform duration-300 group-hover:-translate-x-1.5" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </PageWrap>
  )
}

export default function ServicesPage() {
  return (
    <Suspense fallback={
      <div className="p-8 text-center text-muted-foreground animate-pulse">
        جاري تحميل الخدمات...
      </div>
    }>
      <ServicesContent />
    </Suspense>
  )
}
