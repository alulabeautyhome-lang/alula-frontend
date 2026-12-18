'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  getMyProviderServices,
  createProviderService,
  updateProviderService,
  activateProviderService,
  deactivateProviderService,
} from '@/lib/api/services/provider-services/provider-services.service'
import { getServices } from '@/lib/api/services/services/services.service'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import type { ProviderService } from '@/lib/api/services/provider-services/provider-services.type'
import type { Service } from '@/lib/api/services/services/services.type'
import type { Category } from '@/lib/api/services/categories/categories.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'
import {
  Plus,
  Loader2,
  Pencil,
  Power,
  PowerOff,
  X,
  ChevronDown,
  Sparkles,
  Check,
} from 'lucide-react'

/* ─── Merged type for display ─────────────────────────── */
interface DisplayService extends ProviderService {
  serviceName: string
  categoryName: string
  description: string
}

/* ─── ServiceCard ─────────────────────────────────────── */
function ServiceCard({
  svc,
  onEdit,
  onToggle,
  busy,
}: {
  svc: DisplayService
  onEdit: (svc: DisplayService) => void
  onToggle: (svc: DisplayService) => void
  busy: boolean
}) {
  return (
    <div
      className={`rounded-3xl border bg-card p-5 shadow-sm flex flex-col gap-3 transition-all ${
        svc.isActive ? 'border-border' : 'border-border opacity-60'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm text-foreground truncate">{svc.serviceName}</p>
          <span className="inline-block mt-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-2xs font-semibold text-primary">
            {svc.categoryName}
          </span>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-2xs font-bold ${
            svc.isActive
              ? 'bg-success/10 text-success'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          {svc.isActive ? 'مفعّل' : 'موقوف'}
        </span>
      </div>

      {svc.description && (
        <p className="text-xs text-muted-foreground line-clamp-2">{svc.description}</p>
      )}

      <div className="flex items-center gap-4 text-xs text-muted-foreground border-t border-border pt-3">
        <span>
          السعر:{' '}
          <span className="font-bold text-foreground">
            {Number(svc.price).toLocaleString('ar-SA')} ر.س
          </span>
        </span>
        <span>
          المدة:{' '}
          <span className="font-bold text-foreground">{svc.duration} دقيقة</span>
        </span>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => onEdit(svc)}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-colors"
        >
          <Pencil className="size-3.5" />
          تعديل
        </button>
        <button
          onClick={() => onToggle(svc)}
          disabled={busy}
          aria-pressed={svc.isActive}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors ${
            svc.isActive
              ? 'border border-destructive/30 text-destructive hover:bg-destructive/5'
              : 'border border-success/30 text-success hover:bg-success/5'
          }`}
        >
          {svc.isActive ? (
            <>
              <PowerOff className="size-3.5" />
              إيقاف
            </>
          ) : (
            <>
              <Power className="size-3.5" />
              تفعيل
            </>
          )}
        </button>
      </div>
    </div>
  )
}

/* ─── Duration options ────────────────────────────────── */
const DURATION_OPTIONS: { label: string; value: number }[] = [
  { label: '15 دقيقة', value: 15 },
  { label: '30 دقيقة', value: 30 },
  { label: '45 دقيقة', value: 45 },
  { label: 'ساعة (60 دقيقة)', value: 60 },
  { label: '75 دقيقة', value: 75 },
  { label: 'ساعة ونصف (90 دقيقة)', value: 90 },
  { label: '105 دقيقة', value: 105 },
  { label: 'ساعتان (120 دقيقة)', value: 120 },
  { label: '135 دقيقة', value: 135 },
  { label: 'ساعتان ونصف (150 دقيقة)', value: 150 },
  { label: '165 دقيقة', value: 165 },
  { label: '3 ساعات (180 دقيقة)', value: 180 },
  { label: '195 دقيقة', value: 195 },
  { label: '3 ساعات ونصف (210 دقيقة)', value: 210 },
  { label: '225 دقيقة', value: 225 },
  { label: '4 ساعات (240 دقيقة)', value: 240 },
]

/* ─── Add / Edit Modal ────────────────────────────────── */
function ServiceModal({
  mode,
  existing,
  allServices,
  existingServiceIds,
  onClose,
  onSave,
}: {
  mode: 'add' | 'edit'
  existing?: DisplayService
  allServices: Service[]
  existingServiceIds: string[]
  onClose: () => void
  onSave: (serviceId: string, price: number, duration: number) => Promise<void>
}) {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')
  const [selectedServiceId, setSelectedServiceId] = useState(existing?.serviceId ?? '')
  const [price, setPrice] = useState(existing ? String(existing.price) : '')
  const [duration, setDuration] = useState<number | ''>(existing ? existing.duration : (mode === 'add' ? 60 : ''))
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [catLoading, setCatLoading] = useState(false)

  /* Fetch categories on mount */
  useEffect(() => {
    if (mode !== 'add') return
    setCatLoading(true)
    getCategories()
      .then(data => setCategories(data.filter(c => c.isActive)))
      .catch(() => setErr('تعذّر تحميل التصنيفات'))
      .finally(() => setCatLoading(false))
  }, [mode])

  /* All active services for the selected category */
  const categoryServices = selectedCategoryId
    ? (Array.isArray(allServices) ? allServices : []).filter(
        s => Boolean(s.isActive) && (s.categoryId === selectedCategoryId || s.category?.id === selectedCategoryId)
      )
    : []

  /* Unadded services for the selected category */
  const filteredServices = categoryServices.filter(
    s => !existingServiceIds.includes(s.id)
  )

  /* Reset service when category changes */
  const handleCategoryChange = (catId: string) => {
    setSelectedCategoryId(catId)
    setSelectedServiceId('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')

    const priceNum = parseFloat(price)
    const durNum = Number(duration)

    if (mode === 'add' && !selectedCategoryId) { setErr('يرجى اختيار التصنيف'); return }
    if (!selectedServiceId) { setErr('يرجى اختيار الخدمة'); return }
    if (isNaN(priceNum) || priceNum <= 0) { setErr('يرجى إدخال سعر صحيح'); return }
    if (!durNum || durNum < 15 || durNum > 240 || durNum % 15 !== 0) {
      setErr('يجب أن تكون المدة بين 15 و240 دقيقة وبمضاعفات 15 دقيقة')
      return
    }

    setSaving(true)
    try {
      await onSave(selectedServiceId, priceNum, durNum)
      onClose()
    } catch (err) {
      setErr(getErrorMessage(err, 'حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-foreground/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-bold text-base text-foreground">
            {mode === 'add' ? 'إضافة خدمة جديدة' : 'تعديل الخدمة'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-muted-foreground hover:bg-muted transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* ── Add mode: category then service ── */}
          {mode === 'add' && (
            <>
              {/* Category Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">التصنيف</label>
                <div className="relative">
                  <select
                    value={selectedCategoryId}
                    onChange={e => handleCategoryChange(e.target.value)}
                    disabled={catLoading}
                    className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:opacity-60"
                    dir="rtl"
                  >
                    <option value="">
                      {catLoading ? 'جاري التحميل...' : '— اختاري التصنيف —'}
                    </option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  {catLoading
                    ? <Loader2 className="absolute end-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground animate-spin pointer-events-none" />
                    : <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                  }
                </div>
              </div>

              {/* Service Select — only shown after category is picked */}
              <div className="space-y-1.5">
                <label className={`text-xs font-semibold ${selectedCategoryId ? 'text-foreground' : 'text-muted-foreground'}`}>
                  الخدمة
                </label>
                <div className="relative">
                  <select
                    value={selectedServiceId}
                    onChange={e => setSelectedServiceId(e.target.value)}
                    disabled={!selectedCategoryId}
                    className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    dir="rtl"
                  >
                    <option value="">
                      {!selectedCategoryId
                        ? '— اختاري التصنيف أولاً —'
                        : categoryServices.length === 0
                          ? '— لا توجد خدمات مسجلة في هذا التصنيف —'
                          : filteredServices.length === 0
                            ? '— تمت إضافة جميع خدمات هذا التصنيف لملفك مسبقاً —'
                            : '— اختاري الخدمة —'}
                    </option>
                    {filteredServices.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </>
          )}

          {/* ── Edit mode: show service name as read-only ── */}
          {mode === 'edit' && existing && (
            <div className="rounded-2xl bg-muted/50 px-4 py-3 text-sm font-semibold text-foreground">
              {existing.serviceName}
              <span className="ms-2 text-xs font-normal text-muted-foreground">({existing.categoryName})</span>
            </div>
          )}

          {/* Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">السعر (ر.س)</label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="مثال: 350"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>

          {/* Duration — dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">المدة</label>
            <div className="relative">
              <select
                value={duration}
                onChange={e => setDuration(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                dir="rtl"
              >
                <option value="">— اختاري المدة —</option>
                {DURATION_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {err && (
            <p className="text-xs text-destructive bg-destructive/5 rounded-xl px-3 py-2">
              {err}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border border-border py-2.5 text-xs font-bold text-muted-foreground hover:bg-muted transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ───────────────────────────────────────── */
export default function ProviderServicesPage() {
  const [providerServices, setProviderServices] = useState<ProviderService[]>([])
  const [allServices, setAllServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<DisplayService | null>(null)
  const [togglingServiceIds, setTogglingServiceIds] = useState<Set<string>>(new Set())
  const [actionError, setActionError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [ps, svc] = await Promise.all([getMyProviderServices(), getServices()])
      setProviderServices(ps)
      setAllServices(svc)
    } catch {
      setError('تعذّر تحميل الخدمات، يرجى المحاولة مجدداً')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  /* Merge provider services with full service details */
  const displayServices: DisplayService[] = providerServices.map(ps => {
    const svc = allServices.find(s => s.id === ps.serviceId)
    return {
      ...ps,
      serviceName: svc?.name ?? 'خدمة غير معروفة',
      categoryName: svc?.category?.name ?? '—',
      description: svc?.description ?? '',
    }
  })

  const existingServiceIds = providerServices.map(ps => ps.serviceId)

  const handleAdd = async (serviceId: string, price: number, duration: number) => {
    await createProviderService(serviceId, price, duration)
    await load()
  }

  const handleEdit = async (serviceId: string, price: number, duration: number) => {
    if (!editing) return
    await updateProviderService(editing.id, price, duration)
    await load()
  }

  const handleToggle = async (svc: DisplayService) => {
    const current = providerServices.find((item) => item.id === svc.id)
    if (!current || togglingServiceIds.has(svc.id)) return
    setTogglingServiceIds((previous) => new Set(previous).add(svc.id))
    setActionError(null)
    try {
      const updated = current.isActive
        ? await deactivateProviderService(current.id)
        : await activateProviderService(current.id)
      setProviderServices((previous) => previous.map((item) => item.id === updated.id ? updated : item))
    } catch (error) {
      setActionError(getErrorMessage(error, 'تعذر تحديث حالة الخدمة. يرجى المحاولة مجددًا.'))
    } finally {
      setTogglingServiceIds((previous) => { const next = new Set(previous); next.delete(svc.id); return next })
    }
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">خدماتي</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            إدارة الخدمات المعروضة للعميلات — أضيفي أو عدّلي أو أوقفي أي خدمة
          </p>
        </div>

        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all"
        >
          <Plus className="size-4" />
          إضافة خدمة
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="text-xs font-bold underline ms-4">
            إعادة المحاولة
          </button>
        </div>
      )}

      {actionError && <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{actionError}</div>}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">جاري تحميل الخدمات...</p>
        </div>
      ) : displayServices.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="rounded-3xl bg-primary/10 p-5">
            <Sparkles className="size-8 text-primary" />
          </div>
          <p className="font-bold text-foreground">لم تتم إضافة أي خدمة بعد</p>
          <p className="text-xs text-muted-foreground max-w-xs">
            أضيفي من الخدمات المعتمدة لتتمكني من استقبال الطلبات
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all"
          >
            <Plus className="size-4" />
            إضافة خدمة الآن
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayServices.map(svc => (
            <ServiceCard
              key={svc.id}
              svc={svc}
              onEdit={setEditing}
              onToggle={handleToggle}
              busy={togglingServiceIds.has(svc.id)}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <ServiceModal
          mode="add"
          allServices={allServices}
          existingServiceIds={existingServiceIds}
          onClose={() => setShowAdd(false)}
          onSave={handleAdd}
        />
      )}

      {/* Edit Modal */}
      {editing && (
        <ServiceModal
          mode="edit"
          existing={editing}
          allServices={allServices}
          existingServiceIds={existingServiceIds}
          onClose={() => setEditing(null)}
          onSave={handleEdit}
        />
      )}
    </div>
  )
}
