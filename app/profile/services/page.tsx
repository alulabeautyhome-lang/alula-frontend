'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/context/auth-context'
import {
  getMyProviderServices,
  createProviderService,
  updateProviderService,
  activateProviderService,
  deactivateProviderService,
} from '@/lib/api/services/provider-services/provider-services.service'
import { getServices } from '@/lib/api/services/services/services.service'
import type { ProviderService } from '@/lib/api/services/provider-services/provider-services.type'
import type { Service } from '@/lib/api/services/services/services.type'
import {
  Briefcase,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Plus,
  Pencil,
  X,
  Clock,
  DollarSign,
  Tag,
} from 'lucide-react'
import { getArabicErrorMessage } from '@/lib/utils'

export default function ProviderServicesPage() {
  const { user } = useAuth()
  const [providerServices, setProviderServices] = useState<ProviderService[]>([])
  const [servicesCatalog, setServicesCatalog] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingService, setEditingService] = useState<ProviderService | null>(null)
  const [formData, setFormData] = useState({
    serviceId: '',
    price: '',
    duration: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)


  const loadServicesData = async () => {
    setIsLoading(true)
    setErrorMsg(null)

    try {
      const [catalogRes, myServicesRes] = await Promise.all([
        getServices(),
        getMyProviderServices(),
      ])

      setServicesCatalog(catalogRes)
      setProviderServices(myServicesRes)
    } catch (err) {
      console.error('Failed to load services data:', err)
      setErrorMsg(
        getArabicErrorMessage(err, 'تعذر تحميل بيانات الخدمات حالياً.'),
      )
    } finally {
      setIsLoading(false)
    }
  }


  useEffect(() => {
    if (user) {
      loadServicesData()
    }
  }, [user])

  // Open modal for creating a new provider service
  const handleOpenAddModal = () => {
    setEditingService(null)
    // Default to first available unadded service if exists
    const addedServiceIds = new Set(providerServices.map((ps) => ps.serviceId))
    const available = servicesCatalog.filter((s) => !addedServiceIds.has(s.id))
    setFormData({
      serviceId: available.length > 0 ? available[0].id : '',
      price: '',
      duration: '60',
    })
    setModalError(null)
    setIsModalOpen(true)
  }

  // Open modal for editing an existing provider service
  const handleOpenEditModal = (pService: ProviderService) => {
    setEditingService(pService)
    setFormData({
      serviceId: pService.serviceId,
      price: pService.price.toString(),
      duration: pService.duration.toString(),
    })
    setModalError(null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingService(null)
    setModalError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError(null)

    const priceNum = parseFloat(formData.price)
    const durationNum = parseInt(formData.duration, 10)

    if (isNaN(priceNum) || priceNum < 0) {
      setModalError('يرجى إدخال سعر صحيح (0 أو أكثر).')
      return
    }

    if (isNaN(durationNum) || durationNum < 15 || durationNum > 240 || durationNum % 15 !== 0) {
      setModalError('يجب أن تكون المدة بين 15 و240 دقيقة وبمضاعفات 15 دقيقة.')
      return
    }

    setIsSubmitting(true)
    try {
      if (editingService) {
        // Edit Mode
        const updated = await updateProviderService(editingService.id, priceNum, durationNum)
        setProviderServices((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        )
        setSuccessMsg('تم تحديث تفاصيل الخدمة بنجاح.')
      } else {
        // Add Mode
        if (!formData.serviceId) {
          setModalError('يرجى اختيار الخدمة من القائمة.')
          setIsSubmitting(false)
          return
        }
        const created = await createProviderService(formData.serviceId, priceNum, durationNum)
        setProviderServices((prev) => [created, ...prev])
        setSuccessMsg('تم إضافة الخدمة بنجاح.')
      }

      handleCloseModal()
    } catch (err: any) {
      console.error('Submit error:', err)
      setModalError(getArabicErrorMessage(err, 'حدث خطأ أثناء حفظ الخدمة. الرجاء المحاولة مرة أخرى.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleServiceStatus = async (pService: ProviderService) => {
    setTogglingId(pService.id)
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      let updated: ProviderService
      if (pService.isActive) {
        updated = await deactivateProviderService(pService.id)
      } else {
        updated = await activateProviderService(pService.id)
      }
      setProviderServices((prev) =>
        prev.map((item) => (item.id === pService.id ? { ...item, isActive: updated.isActive } : item))
      )
      setSuccessMsg(
        updated.isActive ? 'تم تفعيل الخدمة بنجاح.' : 'تم تعطيل الخدمة بنجاح.'
      )
    } catch (err) {
      console.error('Error toggling service:', err)
      setErrorMsg(getArabicErrorMessage(err, 'تعذر تغيير حالة الخدمة حالياً.'))
    } finally {
      setTogglingId(null)
    }
  }

  const getServiceInfo = (serviceId: string) => {
    return servicesCatalog.find((s) => s.id === serviceId)
  }

  // Set of service IDs that the provider has already added
  const addedServiceIds = new Set(providerServices.map((ps) => ps.serviceId))

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
      {/* ── Main Card ────────────────────────────────────────────────── */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 mb-6">
          <div>
            <h3 className="font-serif text-lg font-semibold">خدمات الخبيرة المقدمة</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              إدارة وتحديد أسعار ومدد الخدمات المعتمدة المتاحة للحجز
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 shadow-sm shrink-0"
          >
            <Plus className="size-4" />
            إضافة خدمة جديدة
          </button>
        </div>

        {/* Global Notifications */}
        {errorMsg && (
          <div className="mb-6 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            <div className="flex items-center gap-3">
              <AlertCircle className="size-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={loadServicesData}
              disabled={isLoading}
              className="mt-3 rounded-xl border border-destructive/30 px-3 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {isLoading ? 'جاري إعادة المحاولة...' : 'إعادة المحاولة'}
            </button>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-success/20 bg-success/10 p-4 text-sm text-success">
            <CheckCircle2 className="size-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm">جاري تحميل الخدمات...</p>
          </div>
        ) : errorMsg ? null : providerServices.length > 0 ? (          /* Services List */
          <div className="space-y-4">
            {providerServices.map((pService) => {
              const serviceInfo = getServiceInfo(pService.serviceId)
              const name = serviceInfo ? serviceInfo.name : `خدمة (#${pService.serviceId.slice(0, 6)})`
              const categoryName = serviceInfo?.category?.name
              const description = serviceInfo?.description

              return (
                <div
                  key={pService.id}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border p-5 transition-all ${pService.isActive
                    ? 'border-border bg-background/60 hover:border-primary/40'
                    : 'border-border bg-muted/20 opacity-75'
                    }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-semibold text-base text-foreground flex items-center gap-2">
                        <Sparkles className="size-4 text-primary shrink-0" />
                        {name}
                      </h4>
                      {categoryName && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-2xs font-semibold text-primary">
                          <Tag className="size-3" />
                          {categoryName}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-2xs font-bold ${pService.isActive
                          ? 'bg-success/10 text-success'
                          : 'bg-muted text-muted-foreground'
                          }`}
                      >
                        {pService.isActive ? 'مفعلة' : 'معطلة'}
                      </span>
                    </div>

                    {description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>
                    )}

                    <div className="flex items-center gap-4 text-xs pt-1">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <DollarSign className="size-3.5 text-primary" />
                        السعر:{' '}
                        <strong className="text-foreground font-semibold">{pService.price} ر.س</strong>
                      </span>
                      <span className="text-muted-foreground/40">•</span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="size-3.5 text-primary" />
                        المدة:{' '}
                        <strong className="text-foreground font-semibold">{pService.duration} دقيقة</strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 border-border pt-3 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(pService)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                      title="تعديل السعر والمدة"
                    >
                      <Pencil className="size-3.5 text-muted-foreground" />
                      تعديل
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleServiceStatus(pService)}
                      disabled={togglingId === pService.id}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${pService.isActive
                        ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                        : 'bg-success/10 text-success hover:bg-success/20'
                        }`}
                    >
                      {togglingId === pService.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : pService.isActive ? (
                        <>
                          <ToggleRight className="size-4" /> تعطيل
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="size-4" /> تفعيل
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <Briefcase className="mx-auto size-12 text-muted-foreground/40 mb-3" />
            <h4 className="text-base font-semibold text-foreground">لا توجد خدمات مضافة حالياً</h4>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed mb-4">
              يمكنك اختيار وتحديد الخدمات التي تقدمينها للمستفيدات مع تحديد السعر والمدة لكل خدمة.
            </p>
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 shadow-sm"
            >
              <Plus className="size-4" />
              إضافة خدمة جديدة
            </button>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal Overlay ─────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl space-y-5 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-serif text-base font-semibold flex items-center gap-2">
                <Briefcase className="size-4 text-primary" />
                {editingService ? 'تعديل تفاصيل الخدمة' : 'إضافة خدمة جديدة للخبيرة'}
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Error */}
            {modalError && (
              <div className="flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-3.5 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Service Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">
                  اختر الخدمة <span className="text-destructive">*</span>
                </label>
                {editingService ? (
                  <input
                    type="text"
                    disabled
                    value={getServiceInfo(editingService.serviceId)?.name || ''}
                    className="w-full rounded-xl border border-border bg-muted/50 p-3 text-sm font-medium text-foreground cursor-not-allowed"
                  />
                ) : (
                  <select
                    required
                    value={formData.serviceId}
                    onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors"
                  >
                    <option value="" disabled>
                      -- اختر خدمة من القائمة --
                    </option>
                    {servicesCatalog.map((s) => {
                      const isAlreadyAdded = addedServiceIds.has(s.id)
                      return (
                        <option key={s.id} value={s.id} disabled={isAlreadyAdded}>
                          {s.name} {s.category ? `(${s.category.name})` : ''}{' '}
                          {isAlreadyAdded ? '- [مضافة مسبقاً]' : ''}
                        </option>
                      )
                    })}
                  </select>
                )}
              </div>

              {/* Price Input */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">
                  السعر (بالريال السعودي) <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="مثال: 150"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors pl-12"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground pointer-events-none">
                    ر.س
                  </span>
                </div>
              </div>

              {/* Duration Input */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">
                  المدة (بالدقائق) <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="15"
                    min="15"
                    max="240"
                    required
                    placeholder="مثال: 60"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors pl-16"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground pointer-events-none">
                    دقيقة
                  </span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-70 shadow-sm"
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : editingService ? (
                    <Pencil className="size-3.5" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  {isSubmitting
                    ? 'جاري الحفظ...'
                    : editingService
                      ? 'حفظ التعديلات'
                      : 'إضافة الخدمة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
