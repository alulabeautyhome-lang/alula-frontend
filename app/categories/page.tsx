'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Search, RefreshCw, Sparkles, X, Layers } from 'lucide-react'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import type { Category } from '@/lib/api/services/categories/categories.type'
import { PageWrap } from '@/components/shared-components'

function getCategoryImage(category: Category): string {
  return '/serv-def.jpg'
}

export default function CategoriesPage() {
  const router = useRouter()
  const [categoriesList, setCategoriesList] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchCategoriesData = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getCategories()
      setCategoriesList(Array.isArray(data) ? data : [])
    } catch (err: any) {
      console.error('Error fetching categories:', err)
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'تعذر جلب قائمة الفئات. يرجى التثبت من الاتصال بالشبكة.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategoriesData()
  }, [])

  // Filter categories by search query
  const filteredCategories = categoriesList.filter((category) =>
    searchQuery.trim() === ''
      ? true
      : category.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <PageWrap eyebrow="فئات التجميل والعناية" title="اختاري الفئة المناسبة">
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
            placeholder="ابحثي باسم الفئة..."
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
          onClick={fetchCategoriesData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border px-5 py-3 text-xs font-semibold transition-colors hover:bg-muted disabled:opacity-50"
          title="تحديث البيانات"
        >
          <RefreshCw className={`size-4 text-primary ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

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

      {/* ── Error Alert ──────────────────────────────────────────────── */}
      {!loading && error && (
        <div className="mt-8 rounded-3xl border border-destructive/20 bg-destructive/10 p-8 text-center text-destructive">
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={fetchCategoriesData}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90"
          >
            <RefreshCw className="size-3.5" /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* ── Empty State ──────────────────────────────────────────────── */}
      {!loading && !error && filteredCategories.length === 0 && (
        <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/50 p-12 text-center">
          <Layers className="mx-auto size-10 text-muted-foreground" />
          <h3 className="mt-4 font-serif text-lg font-semibold">لم يتم العثور على فئات</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery ? 'جربي تغيير خيارات البحث.' : 'لا تتوفر فئات في النظام حالياً.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="mt-5 rounded-full border border-border bg-background px-5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              مسح البحث
            </button>
          )}
        </div>
      )}

      {/* ── Categories Grid ────────────────────────────────────────────── */}
      {!loading && !error && filteredCategories.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => {
            const img = getCategoryImage(category)

            return (
              <button
                key={category.id}
                onClick={() => router.push(`/services?categoryId=${encodeURIComponent(category.id)}&category=${encodeURIComponent(category.name)}`)}
                className="group relative h-[340px] overflow-hidden rounded-[26px] border border-border bg-card text-start shadow-xs transition-all hover:-translate-y-1.5 hover:shadow-lg"
              >
                {/* Image */}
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
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/25 to-transparent transition-colors duration-500 group-hover:from-foreground/85 group-hover:via-foreground/35" />
                </div>

                {/* Badge */}
                <div className="absolute start-4 top-4 z-10 rounded-full bg-background/85 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md shadow-xs">
                  <Sparkles className="inline-block size-3.5 me-1" />
                  فئة تجميل
                </div>

                {/* Content */}
                <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end">
                  <h3 className="font-serif text-2xl font-bold text-primary-foreground drop-shadow-md group-hover:text-warning transition-colors">
                    {category.name}
                  </h3>

                  <div className="mt-4 flex items-center justify-between border-t border-card/20 pt-3">
                    <span className="text-xs font-semibold text-primary-foreground/90">عرض الخدمات المتاحة</span>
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
