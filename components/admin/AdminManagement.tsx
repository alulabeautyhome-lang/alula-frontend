'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  getAllProvidersForAdmin,
  getProviderLifecycleAudit,
  getProviderStatusAudit,
  approveProvider,
  rejectProvider,
  activateProvider,
  deactivateProvider,
  suspendProvider,
  reactivateProvider,
} from '@/lib/api/services/admin-providers/admin-providers.service'
import type {
  AdminProvider,
  AdminProviderLifecycleAudit,
  AdminProviderStatusAudit,
  AdminProviderContractAssignment,
} from '@/lib/api/services/admin-providers/admin-providers.type'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readPaginatedData } from '@/lib/api/pagination'
import {
  getCategories,
  getAllCategoriesForAdmin,
  createCategory,
  updateCategory,
  activateCategory,
  deactivateCategory,
} from '@/lib/api/services/categories/categories.service'
import type { Category } from '@/lib/api/services/categories/categories.type'
import {
  getServices,
  getAllServicesForAdmin,
  createService,
  updateService,
  activateService,
  deactivateService,
} from '@/lib/api/services/services/services.service'
import type { Service } from '@/lib/api/services/services/services.type'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'

type Kind = 'providers' | 'categories' | 'services'

const headings: Record<Kind, [string, string]> = {
  providers: ['الخبيرات', 'إدارة الخبيرات وطلبات الانضمام'],
  categories: ['التصنيفات', 'تنظيم أقسام الخدمات'],
  services: ['الخدمات', 'الخدمات المعتمدة وإدارتها'],
}



interface Row { id: string; name: string; detail: string; status: string }

/* ══════════════════════════════════════════════
   Toggle Switch
══════════════════════════════════════════════ */
function ToggleSwitch({ checked, loading, onChange, label }: {
  checked: boolean; loading: boolean; onChange: () => void; label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={loading}
      onClick={onChange}
      className={[
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-success' : 'bg-muted-foreground/30',
      ].join(' ')}
    >
      <span className={[
        'pointer-events-none block h-4 w-4 rounded-full bg-card shadow-md ring-0 transition-transform duration-300',
        checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5 rtl:-translate-x-0.5',
        loading ? 'animate-pulse' : '',
      ].join(' ')} />
    </button>
  )
}

/* ══════════════════════════════════════════════
   Provider Row
══════════════════════════════════════════════ */
function ProviderRow({
  provider,
  onApprove,
  onReject,
  onToggleActive,
  onToggleSuspension,
  onSendContract,
  isToggling,
  isSuspensionActioning,
  isActioning,
}: {
  provider: AdminProvider
  onApprove: () => void
  onReject: () => void
  onToggleActive: () => void
  onToggleSuspension: () => void
  onSendContract: () => void
  isToggling: boolean
  isSuspensionActioning: boolean
  isActioning: boolean
}) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [auditLoading, setAuditLoading] = useState(false)
  const [auditError, setAuditError] = useState<string | null>(null)
  const [auditsLoaded, setAuditsLoaded] = useState(false)
  const [statusAudits, setStatusAudits] = useState<AdminProviderStatusAudit[]>([])
  const [lifecycleAudits, setLifecycleAudits] = useState<AdminProviderLifecycleAudit[]>([])

  const formattedDate = new Date(provider.createdAt).toLocaleDateString('ar-SA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  const statusMap: Record<string, { label: string; color: string; dot: string }> = {
    PENDING: { label: 'قيد المراجعة', color: 'bg-warning/10 text-warning', dot: 'bg-warning' },
    APPROVED: { label: 'معتمدة', color: 'bg-success/10 text-success', dot: 'bg-success' },
    REJECTED: { label: 'مرفوضة', color: 'bg-destructive/10 text-destructive', dot: 'bg-destructive' },
    SUSPENDED: { label: 'موقوفة إدارياً', color: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground/50' },
  }
  const statusInfo = statusMap[provider.providerStatus] || { label: provider.providerStatus, color: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground/50' }
  const rejectionReason = provider.rejectionReason || provider.providerProfile?.rejectionReason
  const contractSummary = provider.contractSummary

  const contractStatusInfo = contractSummary?.status ? ({
    ACTIVE: { label: 'عقد سارٍ', variant: 'success' as const },
    PENDING_SIGNATURE: { label: 'بانتظار التوقيع', variant: 'warning' as const },
    SCHEDULED: { label: 'مقبول ويبدأ لاحقًا', variant: 'info' as const },
    EXPIRED: { label: 'انتهى العقد', variant: 'destructive' as const },
    NONE: { label: 'لا يوجد عقد', variant: 'outline' as const },
  }[contractSummary.status] ?? { label: 'حالة العقد غير معروفة', variant: 'outline' as const }) : {
    label: 'بيانات العقد غير متاحة',
    variant: 'outline' as const,
  }

  const loadAudits = async () => {
    setAuditLoading(true)
    setAuditError(null)
    try {
      const [statusResponse, lifecycleResponse] = await Promise.all([
        getProviderStatusAudit(provider.id, { page: 1, limit: 20 }),
        getProviderLifecycleAudit(provider.id, { page: 1, limit: 20 }),
      ])
      setStatusAudits(statusResponse.data)
      setLifecycleAudits(lifecycleResponse.data)
      setAuditsLoaded(true)
    } catch (error) {
      setAuditError(getErrorMessage(error, 'تعذّر تحميل سجل الخبيرة'))
    } finally {
      setAuditLoading(false)
    }
  }

  const toggleDetails = () => {
    const opening = !detailsOpen
    setDetailsOpen(opening)
    if (opening && !auditsLoaded && !auditLoading) void loadAudits()
  }

  const formatDateTime = (value: string | null | undefined) =>
    value
      ? new Date(value).toLocaleString('ar-SA', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : '—'

  const contractStateLabels: Record<string, string> = {
    LEGACY: 'سجل قديم',
    SENT: 'مرسل بانتظار التوقيع',
    ACCEPTED: 'مقبول',
    REJECTED: 'مرفوض',
    REVOKED: 'ملغي',
  }

  const lifecycleLabels: Record<string, string> = {
    PROVIDER_APPROVED: 'اعتماد الخبيرة',
    PROVIDER_REJECTED: 'رفض طلب الخبيرة',
    ADMIN_SUSPENDED: 'إيقاف إداري',
    ADMIN_REACTIVATED: 'رفع الإيقاف الإداري',
    CONTRACT_VERSION_CREATED: 'إنشاء نسخة عقد',
    CONTRACT_SENT: 'إرسال عقد',
    CONTRACT_ACCEPTED: 'قبول العقد',
    CONTRACT_REJECTED: 'رفض العقد',
    CONTRACT_RENEWAL_SCHEDULED: 'جدولة تجديد العقد',
    CONTRACT_STARTED: 'بدء سريان العقد',
    CONTRACT_EXPIRED: 'انتهاء العقد',
    PROVIDER_BOOKING_CANCELLED: 'إلغاء حجز سابق أثناء الإيقاف',
  }

  const renderContract = (title: string, contract: AdminProviderContractAssignment | null) => {
    if (!contract) return null
    return (
      <div key={`${title}-${contract.id}`} className="rounded-xl border border-border bg-background p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-sm">{title}</p>
          <Badge variant="outline">{contractStateLabels[contract.status] ?? contract.status}</Badge>
        </div>
        <p className="mt-1 text-sm">{contract.contract.title} · الإصدار {contract.contract.version}</p>
        <div className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
          <span>تاريخ الإرسال: {formatDateTime(contract.sentAt)}</span>
          <span>تاريخ التوقيع: {formatDateTime(contract.signatureAcceptedAt)}</span>
          <span>بداية السريان: {formatDateTime(contract.effectiveFrom)}</span>
          <span>نهاية السريان: {formatDateTime(contract.effectiveUntil)}</span>
        </div>
      </div>
    )
  }

  const suspensionEvents = lifecycleAudits.filter(
    (event) => event.eventType === 'ADMIN_SUSPENDED' || event.eventType === 'ADMIN_REACTIVATED',
  )

  return (
    <div className="overflow-hidden rounded-2xl border border-border transition-all duration-200 hover:border-primary/30 hover:shadow-sm">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-sm font-bold text-primary">
            {provider.name.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{provider.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {provider.email} · {formattedDate}
            </p>
            {provider.providerStatus === 'REJECTED' && rejectionReason && (
              <p className="mt-1 text-xs font-medium text-destructive">
                <span className="font-bold">سبب الرفض: </span>
                {rejectionReason}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 sm:justify-end sm:border-0 sm:pt-0">
          <span className={`inline-flex size-2.5 shrink-0 rounded-full sm:hidden ${statusInfo.dot}`} title={statusInfo.label} />
          <span className={`hidden items-center rounded-full px-2 py-0.5 text-xs font-semibold sm:inline-flex ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
          <Badge variant={contractStatusInfo.variant}>{contractStatusInfo.label}</Badge>

          {provider.providerStatus === 'PENDING' ? (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={onReject} disabled={isActioning} className="h-8 border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive">رفض</Button>
              <Button size="sm" onClick={onApprove} disabled={isActioning} className="h-8 bg-success text-success-foreground hover:bg-success/90">قبول</Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {provider.providerStatus === 'APPROVED' && <Button size="sm" variant="outline" onClick={onSendContract} disabled={isActioning} className="h-8">إرسال عقد</Button>}
              {(provider.providerStatus === 'APPROVED' || provider.providerStatus === 'SUSPENDED') && (
                <Button
                  type="button"
                  size="sm"
                  variant={provider.providerStatus === 'SUSPENDED' ? 'default' : 'outline'}
                  disabled={isSuspensionActioning || isActioning}
                  onClick={onToggleSuspension}
                  className="h-8"
                >
                  {isSuspensionActioning
                    ? 'جارٍ التحديث…'
                    : provider.providerStatus === 'SUSPENDED' ? 'رفع الإيقاف الإداري' : 'إيقاف الخبيرة إدارياً'}
                </Button>
              )}
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {provider.isActive ? 'حساب نشط' : 'حساب معطل'}
              </span>
              <ToggleSwitch
                checked={provider.isActive}
                loading={isToggling}
                onChange={onToggleActive}
                label={provider.isActive ? 'تعطيل الحساب' : 'تفعيل الحساب'}
              />
            </div>
          )}

          <Button type="button" size="sm" variant="outline" onClick={toggleDetails} className="h-8 gap-1">
            {detailsOpen ? 'إخفاء التفاصيل' : 'تفاصيل'}
            {detailsOpen ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>
      </div>

      {detailsOpen && (
        <div className="space-y-5 border-t border-border bg-muted/20 p-4" dir="rtl">
          {auditLoading && (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> جارٍ تحميل التفاصيل والسجل…
            </div>
          )}
          {auditError && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <span className="flex items-center gap-2"><AlertCircle className="size-4" />{auditError}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => void loadAudits()}>إعادة المحاولة</Button>
            </div>
          )}

          {!auditLoading && !auditError && (
            <>
              <section>
                <h3 className="mb-3 font-semibold">بيانات الخبيرة</h3>
                <div className="grid gap-2 rounded-xl border border-border bg-background p-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <p><span className="text-muted-foreground">البريد الإلكتروني: </span><b dir="ltr">{provider.email}</b></p>
                  <p><span className="text-muted-foreground">رقم التواصل: </span><b dir="ltr">{provider.phone || 'غير متوفر'}</b></p>
                  <p><span className="text-muted-foreground">المدينة: </span><b>{provider.providerProfile?.serviceCity?.name || 'غير محددة'}</b></p>
                  <p><span className="text-muted-foreground">حالة التفعيل: </span><b>{provider.isActive ? 'نشط' : 'معطل'}</b></p>
                  <p><span className="text-muted-foreground">حالة الاعتماد: </span><b>{statusInfo.label}</b></p>
                  {provider.providerStatus === 'SUSPENDED' && (
                    <p className="sm:col-span-2 lg:col-span-3"><span className="text-muted-foreground">سبب الإيقاف: </span><b>{provider.adminSuspensionReason || 'لم يُسجل سبب'}</b></p>
                  )}
                </div>
              </section>

              <section>
                <h3 className="mb-3 font-semibold">معلومات العقد</h3>
                <div className="grid gap-2 lg:grid-cols-2">
                  {contractSummary?.status ? (
                    <>
                      {renderContract('العقد الساري', contractSummary.activeContract)}
                      {renderContract('عقد بانتظار التوقيع', contractSummary.pendingContract)}
                      {renderContract('عقد مقبول يبدأ لاحقًا', contractSummary.scheduledContract)}
                      {renderContract('آخر عقد منتهٍ', contractSummary.expiredContract)}
                      {!contractSummary.activeContract && !contractSummary.pendingContract && !contractSummary.scheduledContract && !contractSummary.expiredContract && contractSummary.latestContract &&
                        renderContract('آخر تعيين عقد', contractSummary.latestContract)}
                      {!contractSummary.latestContract && (
                        <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">لا يوجد عقد مسجل لهذه الخبيرة.</p>
                      )}
                    </>
                  ) : (
                    <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">بيانات العقد غير متاحة حاليًا.</p>
                  )}
                </div>
              </section>

              <section>
                <h3 className="mb-3 font-semibold">سجل الإيقاف الإداري</h3>
                {suspensionEvents.length ? (
                  <ul className="space-y-2">
                    {suspensionEvents.map((event) => (
                      <li key={event.id} className="rounded-xl border border-border bg-background p-3 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <b>{lifecycleLabels[event.eventType] ?? event.eventType}</b>
                          <span className="text-xs text-muted-foreground">{formatDateTime(event.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">بواسطة: {event.actor?.name || 'غير معروف'}{event.reason ? ` · السبب: ${event.reason}` : ''}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">لا يوجد سجل إيقاف إداري.</p>
                )}
              </section>

              <section>
                <h3 className="mb-3 font-semibold">سجل تفعيل الحساب</h3>
                {statusAudits.length ? (
                  <ul className="space-y-2">
                    {statusAudits.map((event) => (
                      <li key={event.id} className="rounded-xl border border-border bg-background p-3 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <b>{event.newIsActive ? 'تفعيل الحساب' : 'تعطيل الحساب'}</b>
                          <span className="text-xs text-muted-foreground">{formatDateTime(event.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">بواسطة: {event.actor.name}{event.reason ? ` · السبب: ${event.reason}` : ''}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">لا يوجد سجل سابق لتغيير التفعيل.</p>
                )}
              </section>

              <section>
                <h3 className="mb-3 font-semibold">سجل العقود والحالة</h3>
                {lifecycleAudits.length ? (
                  <ul className="space-y-2">
                    {lifecycleAudits.slice(0, 10).map((event) => (
                      <li key={event.id} className="rounded-xl border border-border bg-background p-3 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <b>{lifecycleLabels[event.eventType] ?? event.eventType}</b>
                          <span className="text-xs text-muted-foreground">{formatDateTime(event.effectiveAt || event.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {event.contract ? `${event.contract.title} · الإصدار ${event.contract.version}` : '—'}
                          {event.recipient?.effectiveFrom ? ` · من ${formatDateTime(event.recipient.effectiveFrom)}` : ''}
                          {event.recipient?.effectiveUntil ? ` إلى ${formatDateTime(event.recipient.effectiveUntil)}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">لا يوجد سجل لدورة العقود أو حالة الخبيرة.</p>
                )}
              </section>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════
   Category Row – normal view
══════════════════════════════════════════════ */
function CategoryRow({
  cat,
  onEdit,
  onToggle,
  isToggling,
}: {
  cat: Category
  onEdit: () => void
  onToggle: () => void
  isToggling: boolean
}) {
  const formattedDate = new Date(cat.createdAt).toLocaleDateString('ar-SA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEdit}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onEdit()}
      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-border p-4 transition-all duration-200 hover:border-primary/30 hover:bg-muted/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Avatar */}
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {cat.name.slice(0, 1)}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{cat.name}</p>
          <Pencil className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{formattedDate}</p>
      </div>

      {/* Status badge */}
      <Badge
        variant={cat.isActive ? 'secondary' : 'outline'}
        className={cat.isActive ? 'text-success' : 'text-muted-foreground'}
      >
        {cat.isActive ? 'نشط' : 'غير نشط'}
      </Badge>

      {/* Toggle switch – stops click from bubbling to edit */}
      <div
        className="flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {cat.isActive ? 'نشط' : 'موقوف'}
        </span>
        <ToggleSwitch
          checked={cat.isActive}
          loading={isToggling}
          onChange={onToggle}
          label={cat.isActive ? 'إيقاف التصنيف' : 'تفعيل التصنيف'}
        />
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Category Row – edit mode (inline)
══════════════════════════════════════════════ */
function CategoryEditRow({
  cat,
  onSave,
  onCancel,
}: {
  cat: Category
  onSave: (newName: string) => Promise<void>
  onCancel: () => void
}) {
  const [value, setValue] = useState(cat.name)
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select() }, [])

  const handleSave = async () => {
    const trimmed = value.trim()
    if (!trimmed) { toast.error('الاسم لا يمكن أن يكون فارغاً'); return }
    if (trimmed === cat.name) { onCancel(); return }
    setSaving(true)
    await onSave(trimmed)
    setSaving(false)
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-primary/40 bg-muted/30 p-4 shadow-sm">
      {/* Avatar */}
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
        {value.slice(0, 1) || cat.name.slice(0, 1)}
      </div>

      {/* Editable input */}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave()
          if (e.key === 'Escape') onCancel()
        }}
        disabled={saving}
        className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-semibold outline-none ring-0 transition-all focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
        placeholder="اسم التصنيف"
        dir="auto"
      />

      {/* Action buttons */}
      <div className="flex items-center gap-1.5">
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={onCancel}
          disabled={saving}
          aria-label="إلغاء التعديل"
        >
          <X className="size-4" />
        </Button>
        <Button
          size="icon-sm"
          onClick={handleSave}
          disabled={saving}
          aria-label="حفظ التعديل"
        >
          {saving
            ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            : <Check className="size-4" />}
        </Button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Service Row – normal view
══════════════════════════════════════════════ */
function ServiceRow({
  service,
  onEdit,
  onToggle,
  isToggling,
}: {
  service: Service
  onEdit: () => void
  onToggle: () => void
  isToggling: boolean
}) {
  const formattedDate = new Date(service.createdAt).toLocaleDateString('ar-SA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEdit}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onEdit()}
      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-border p-4 transition-all duration-200 hover:border-primary/30 hover:bg-muted/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Avatar */}
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {service.name.slice(0, 1)}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{service.name}</p>
          <Pencil className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {service.category?.name ?? '—'} · {formattedDate}
        </p>
        {service.description && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground/70">{service.description}</p>
        )}
      </div>

      {/* Status badge */}
      <Badge
        variant={service.isActive ? 'secondary' : 'outline'}
        className={service.isActive ? 'text-success' : 'text-muted-foreground'}
      >
        {service.isActive ? 'نشط' : 'غير نشط'}
      </Badge>

      {/* Toggle switch – stops click from bubbling to edit */}
      <div
        className="flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {service.isActive ? 'نشط' : 'موقوف'}
        </span>
        <ToggleSwitch
          checked={service.isActive}
          loading={isToggling}
          onChange={onToggle}
          label={service.isActive ? 'إيقاف الخدمة' : 'تفعيل الخدمة'}
        />
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Service Row – edit mode (inline)
══════════════════════════════════════════════ */
function ServiceEditRow({
  service,
  categories,
  onSave,
  onCancel,
}: {
  service: Service
  categories: Category[]
  onSave: (categoryId: string, name: string, description?: string) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(service.name)
  const [description, setDescription] = useState(service.description ?? '')
  const [categoryId, setCategoryId] = useState(service.categoryId)
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select() }, [])

  const handleSave = async () => {
    const trimmedName = name.trim()
    if (!trimmedName) { toast.error('اسم الخدمة لا يمكن أن يكون فارغاً'); return }
    if (!categoryId) { toast.error('الرجاء اختيار تصنيف'); return }
    setSaving(true)
    await onSave(categoryId, trimmedName, description.trim() || undefined)
    setSaving(false)
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary/40 bg-muted/30 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
          {name.slice(0, 1) || service.name.slice(0, 1)}
        </div>

        {/* Name input */}
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave()
            if (e.key === 'Escape') onCancel()
          }}
          disabled={saving}
          className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-semibold outline-none ring-0 transition-all focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          placeholder="اسم الخدمة"
          dir="auto"
        />

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          <Button size="icon-sm" variant="ghost" onClick={onCancel} disabled={saving} aria-label="إلغاء التعديل">
            <X className="size-4" />
          </Button>
          <Button size="icon-sm" onClick={handleSave} disabled={saving} aria-label="حفظ التعديل">
            {saving
              ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              : <Check className="size-4" />}
          </Button>
        </div>
      </div>

      {/* Category select & description */}
      <div className="flex flex-col gap-2 ps-14">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          disabled={saving}
          className="w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm outline-none ring-0 transition-all focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          dir="rtl"
        >
          <option value="">اختر التصنيف</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={saving}
          className="w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm outline-none ring-0 transition-all focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          placeholder="الوصف (اختياري)"
          dir="auto"
        />
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Main component
══════════════════════════════════════════════ */
export function AdminManagement({ kind }: { kind: Kind }) {
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')

  // ── Providers state ──
  const [providers, setProviders] = useState<AdminProvider[]>([])
  const [providerPage, setProviderPage] = useState(1)
  const [providerMeta, setProviderMeta] = useState<PaginationMeta | null>(null)
  const [provLoading, setProvLoading] = useState(false)
  const [provError, setProvError] = useState<string | null>(null)
  const [provActionIds, setProvActionIds] = useState<Set<string>>(new Set())
  const [provTogglingIds, setProvTogglingIds] = useState<Set<string>>(new Set())

  // ── Categories state ──
  const [categories, setCategories] = useState<Category[]>([])
  const [catLoading, setCatLoading] = useState(false)
  const [catError, setCatError] = useState<string | null>(null)
  const [catTogglingIds, setCatTogglingIds] = useState<Set<string>>(new Set())
  const [editingCatId, setEditingCatId] = useState<string | null>(null)

  // ── Services state ──
  const [services, setServices] = useState<Service[]>([])
  const [svcLoading, setSvcLoading] = useState(false)
  const [svcError, setSvcError] = useState<string | null>(null)
  const [svcTogglingIds, setSvcTogglingIds] = useState<Set<string>>(new Set())
  const [editingSvcId, setEditingSvcId] = useState<string | null>(null)

  // ── Add service form state ──
  const [newSvcCategoryId, setNewSvcCategoryId] = useState('')
  const [newSvcDescription, setNewSvcDescription] = useState('')



  /* ── fetch providers ── */
  useEffect(() => {
    if (kind !== 'providers') return
    let current = true
    setProvLoading(true)
    setProvError(null)
    getAllProvidersForAdmin({ page: providerPage })
      .then((response) => { if (current) { setProviders(readPaginatedData(response)); setProviderMeta(response.meta) } })
      .catch((err) => { if (current) setProvError(getErrorMessage(err, 'تعذّر تحميل الخبيرات')) })
      .finally(() => { if (current) setProvLoading(false) })
    return () => { current = false }
  }, [kind, providerPage])

  /* ── fetch categories (needed for both categories page and services add/edit form) ── */
  useEffect(() => {
    if (kind !== 'categories' && kind !== 'services') return
    setCatLoading(kind === 'categories')
    getAllCategoriesForAdmin()
      .then(setCategories)
      .catch((err) => { if (kind === 'categories') setCatError(getErrorMessage(err, 'تعذّر تحميل التصنيفات')) })
      .finally(() => setCatLoading(false))
  }, [kind])

  /* ── fetch services ── */
  useEffect(() => {
    if (kind !== 'services') return
    setSvcLoading(true)
    getAllServicesForAdmin()
      .then(setServices)
      .catch((err) => setSvcError(getErrorMessage(err, 'تعذّر تحميل الخدمات')))
      .finally(() => setSvcLoading(false))
  }, [kind])

  /* ── loading / error state ── */
  const isLoading = kind === 'providers' ? provLoading : kind === 'categories' ? catLoading : kind === 'services' ? svcLoading : false
  const dataError = kind === 'providers' ? provError : kind === 'categories' ? catError : kind === 'services' ? svcError : null

  /* ── rows ── */
  const rows: Row[] = useMemo(() => {
    if (kind === 'providers') {
      return providers.map((p) => ({
        id: p.id,
        name: p.name,
        detail: p.email,
        status: p.providerStatus,
      }))
    }
    if (kind === 'categories') {
      return categories.map((c) => ({
        id: c.id,
        name: c.name,
        detail: new Date(c.createdAt).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' }),
        status: c.isActive ? 'نشط' : 'غير نشط',
      }))
    }
    return services.map((s) => ({
      id: s.id,
      name: s.name,
      detail: `${s.category?.name ?? '—'} · ${new Date(s.createdAt).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}`,
      status: s.isActive ? 'نشط' : 'غير نشط',
    }))
  }, [kind, providers, categories, services])

  const filtered = useMemo(
    () => rows.filter((r) => `${r.name} ${r.detail}`.includes(query)),
    [rows, query]
  )

  /* ── reset add modal ── */
  const resetAddModal = () => {
    setShowAdd(false)
    setNewName('')
    setNewSvcCategoryId('')
    setNewSvcDescription('')
  }

  /* ── add ── */
  const handleAdd = async () => {
    if (kind === 'providers') { toast.success('تمت الإضافة بنجاح'); resetAddModal(); return }

    if (kind === 'categories') {
      if (!newName.trim()) { toast.error('الرجاء إدخال اسم التصنيف'); return }
      try {
        const created = await createCategory(newName.trim())
        setCategories((prev) => [created, ...prev])
        toast.success('تمت إضافة التصنيف بنجاح')
        resetAddModal()
      } catch (err) { toast.error(getErrorMessage(err, 'فشل إضافة التصنيف')) }
      return
    }

    // services
    if (!newName.trim()) { toast.error('الرجاء إدخال اسم الخدمة'); return }
    if (!newSvcCategoryId) { toast.error('الرجاء اختيار تصنيف'); return }
    try {
      const created = await createService(newSvcCategoryId, newName.trim(), newSvcDescription.trim() || undefined)
      setServices((prev) => [created, ...prev])
      toast.success('تمت إضافة الخدمة بنجاح')
      resetAddModal()
    } catch (err) { toast.error(getErrorMessage(err, 'فشل إضافة الخدمة')) }
  }

  // ── Reject provider modal state ──
  const [rejectingProv, setRejectingProv] = useState<AdminProvider | null>(null)
  const [rejectionReasonInput, setRejectionReasonInput] = useState('يرجى استكمال بيانات الملف الشخصي وإضافة الخدمات المطلوبة.')

  /* ── handle provider actions ── */
  const handleApproveProvider = async (id: string) => {
    setProvActionIds((prev) => new Set(prev).add(id))
    try {
      const updated = await approveProvider(id)
      setProviders((prev) => prev.map((p) => p.id === id ? { ...p, ...updated, contractSummary: p.contractSummary } : p))
      toast.success('تم قبول الخبيرة')
    } catch (err) { toast.error(getErrorMessage(err, 'فشل قبول الخبيرة')) }
    finally { setProvActionIds((prev) => { const s = new Set(prev); s.delete(id); return s }) }
  }

  const handleRejectProvider = async (id: string, reason?: string) => {
    setProvActionIds((prev) => new Set(prev).add(id))
    try {
      const updated = await rejectProvider(id, reason)
      setProviders((prev) => prev.map((p) => p.id === id ? { ...p, ...updated, contractSummary: p.contractSummary } : p))
      toast.success('تم رفض الخبيرة')
    } catch (err) { toast.error(getErrorMessage(err, 'فشل رفض الخبيرة')) }
    finally { setProvActionIds((prev) => { const s = new Set(prev); s.delete(id); return s }) }
  }

  const handleToggleProvider = async (id: string) => {
    const p = providers.find((p) => p.id === id)
    if (!p) return
    setProvTogglingIds((prev) => new Set(prev).add(id))
    try {
      const updated = p.isActive ? await deactivateProvider(id) : await activateProvider(id)
      setProviders((prev) => prev.map((prov) => prov.id === id ? { ...prov, ...updated, contractSummary: prov.contractSummary } : prov))
      toast.success(updated.isActive ? 'تم تفعيل الحساب' : 'تم تعطيل الحساب')
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث حالة الحساب')) }
    finally { setProvTogglingIds((prev) => { const s = new Set(prev); s.delete(id); return s }) }
  }

  const handleToggleProviderSuspension = async (id: string) => {
    const provider = providers.find((item) => item.id === id)
    if (!provider) return

    const isSuspended = provider.providerStatus === 'SUSPENDED'
    const confirmed = window.confirm(isSuspended
      ? `هل تريدين إعادة تفعيل حساب ${provider.name}؟`
      : `هل تريدين إيقاف حساب ${provider.name} إدارياً؟`)
    if (!confirmed) return

    setProvActionIds((previous) => new Set(previous).add(id))
    try {
      const updated = isSuspended
        ? await reactivateProvider(id)
        : await suspendProvider(id)
      setProviders((previous) => previous.map((item) => item.id === id ? { ...item, ...updated, contractSummary: item.contractSummary } : item))
      toast.success(updated.providerStatus === 'SUSPENDED' ? 'تم إيقاف الخبيرة إدارياً' : 'تمت إعادة تفعيل الخبيرة')
    } catch (error) {
      toast.error(getErrorMessage(error, isSuspended ? 'تعذرت إعادة تفعيل الخبيرة' : 'تعذر إيقاف الخبيرة'))
    } finally {
      setProvActionIds((previous) => {
        const next = new Set(previous)
        next.delete(id)
        return next
      })
    }
  }

  /* ── update category ── */
  const handleUpdateCategory = async (id: string, name: string) => {
    try {
      const updated = await updateCategory(id, name)
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)))
      toast.success('تم تحديث اسم التصنيف')
      setEditingCatId(null)
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث التصنيف')) }
  }

  /* ── update service ── */
  const handleUpdateService = async (id: string, categoryId: string, name: string, description?: string) => {
    try {
      const updated = await updateService(id, categoryId, name, description)
      setServices((prev) => prev.map((s) => (s.id === id ? updated : s)))
      toast.success('تم تحديث الخدمة')
      setEditingSvcId(null)
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث الخدمة')) }
  }

  /* ── toggle category ── */
  const handleToggleCategory = async (id: string) => {
    const cat = categories.find((c) => c.id === id)
    if (!cat) return
    setCatTogglingIds((prev) => new Set(prev).add(id))
    try {
      const updated = cat.isActive ? await deactivateCategory(id) : await activateCategory(id)
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)))
      toast.success(updated.isActive ? 'تم تفعيل التصنيف' : 'تم إيقاف التصنيف')
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث حالة التصنيف')) }
    finally { setCatTogglingIds((prev) => { const s = new Set(prev); s.delete(id); return s }) }
  }

  /* ── toggle service ── */
  const handleToggleService = async (id: string) => {
    const svc = services.find((s) => s.id === id)
    if (!svc) return
    setSvcTogglingIds((prev) => new Set(prev).add(id))
    try {
      const updated = svc.isActive ? await deactivateService(id) : await activateService(id)
      setServices((prev) => prev.map((s) => (s.id === id ? updated : s)))
      toast.success(updated.isActive ? 'تم تفعيل الخدمة' : 'تم إيقاف الخدمة')
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث حالة الخدمة')) }
    finally { setSvcTogglingIds((prev) => { const s = new Set(prev); s.delete(id); return s }) }
  }

  /* ── retry data load ── */
  const handleRetry = () => {
    if (kind === 'providers') {
      setProvError(null)
      setProvLoading(true)
      getAllProvidersForAdmin({ page: providerPage })
        .then((response) => { setProviders(readPaginatedData(response)); setProviderMeta(response.meta) })
        .catch((err) => setProvError(getErrorMessage(err, 'تعذّر تحميل الخبيرات')))
        .finally(() => setProvLoading(false))
    } else if (kind === 'categories') {
      setCatError(null)
      setCatLoading(true)
      getAllCategoriesForAdmin()
        .then(setCategories)
        .catch((err) => setCatError(getErrorMessage(err, 'تعذّر تحميل التصنيفات')))
        .finally(() => setCatLoading(false))
    } else if (kind === 'services') {
      setSvcError(null)
      setSvcLoading(true)
      getAllServicesForAdmin()
        .then(setServices)
        .catch((err) => setSvcError(getErrorMessage(err, 'تعذّر تحميل الخدمات')))
        .finally(() => setSvcLoading(false))
    }
  }

  /* ── modal title ── */
  const modalTitle = kind === 'categories' ? 'إضافة تصنيف جديد' : kind === 'services' ? 'إضافة خدمة جديدة' : 'إضافة جديد'
  const addPlaceholder = kind === 'services' ? 'اسم الخدمة' : 'اسم التصنيف'

  /* ─── render ─── */
  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-primary">إدارة المحتوى</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">{headings[kind][0]}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{headings[kind][1]}</p>
        </div>
        {kind !== 'providers' && (
          <Button onClick={() => setShowAdd(true)}>
            <Plus data-icon="inline-start" />
            إضافة جديد
          </Button>
        )}
      </div>

      {/* Main card */}
      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">{kind === 'providers' && !query.trim() ? (providerMeta?.total ?? filtered.length) : filtered.length} عناصر</CardTitle>
          <div className="flex gap-2">
            <div className="relative flex-1 sm:w-72">
              <Search className="absolute start-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                className="pe-3 ps-9"
                value={query}
                onChange={(e) => { setQuery(e.target.value); if (kind === 'providers') setProviderPage(1) }}
                placeholder="ابحث هنا..."
              />
            </div>
            <Button variant="outline" size="icon" aria-label="الفلاتر">
              <SlidersHorizontal />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading && (
            <p className="py-14 text-center text-sm text-muted-foreground animate-pulse">جارٍ التحميل…</p>
          )}
          {dataError && (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-sm text-destructive">{dataError}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
              >
                إعادة المحاولة
              </button>
            </div>
          )}
          {!isLoading && !dataError && (
            <div className="flex flex-col gap-2">
              {filtered.map((item) => {

                /* ── providers ── */
                if (kind === 'providers') {
                  const prov = providers.find((p) => p.id === item.id)
                  if (!prov) return null
                  return (
                    <ProviderRow
                      key={prov.id}
                      provider={prov}
                      onApprove={() => handleApproveProvider(prov.id)}
                      onReject={() => {
                        setRejectingProv(prov)
                        setRejectionReasonInput('يرجى استكمال بيانات الملف الشخصي وإضافة الخدمات المطلوبة.')
                      }}
                      onToggleActive={() => handleToggleProvider(prov.id)}
                      onToggleSuspension={() => handleToggleProviderSuspension(prov.id)}
                      onSendContract={() => { window.location.assign(`/admin/contracts?providerId=${encodeURIComponent(prov.id)}`) }}
                      isToggling={provTogglingIds.has(prov.id)}
                      isSuspensionActioning={provActionIds.has(prov.id)}
                      isActioning={provActionIds.has(prov.id)}
                    />
                  )
                }

                /* ── categories ── */
                if (kind === 'categories') {
                  const cat = categories.find((c) => c.id === item.id)
                  if (!cat) return null

                  if (editingCatId === cat.id) {
                    return (
                      <CategoryEditRow
                        key={cat.id}
                        cat={cat}
                        onSave={(name) => handleUpdateCategory(cat.id, name)}
                        onCancel={() => setEditingCatId(null)}
                      />
                    )
                  }

                  return (
                    <CategoryRow
                      key={cat.id}
                      cat={cat}
                      onEdit={() => setEditingCatId(cat.id)}
                      onToggle={() => handleToggleCategory(cat.id)}
                      isToggling={catTogglingIds.has(cat.id)}
                    />
                  )
                }

                /* ── services ── */
                const svc = services.find((s) => s.id === item.id)
                if (!svc) return null

                if (editingSvcId === svc.id) {
                  return (
                    <ServiceEditRow
                      key={svc.id}
                      service={svc}
                      categories={categories}
                      onSave={(categoryId, name, description) => handleUpdateService(svc.id, categoryId, name, description)}
                      onCancel={() => setEditingSvcId(null)}
                    />
                  )
                }

                return (
                  <ServiceRow
                    key={svc.id}
                    service={svc}
                    onEdit={() => setEditingSvcId(svc.id)}
                    onToggle={() => handleToggleService(svc.id)}
                    isToggling={svcTogglingIds.has(svc.id)}
                  />
                )
              })}

              {filtered.length === 0 && (
                <div className="py-14 text-center text-sm text-muted-foreground">لا توجد نتائج مطابقة</div>
              )}
            </div>
          )}
        </CardContent>
        {kind === 'providers' && <CardContent className="pt-0"><PaginationControls meta={providerMeta} onPageChange={setProviderPage} /></CardContent>}
      </Card>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{modalTitle}</CardTitle>
              <Button variant="ghost" size="icon" onClick={resetAddModal} aria-label="إغلاق">
                <X />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Input
                placeholder={addPlaceholder}
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />

              {/* Extra fields for services */}
              {kind === 'services' && (
                <>
                  <select
                    value={newSvcCategoryId}
                    onChange={(e) => setNewSvcCategoryId(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none ring-0 transition-all focus:border-primary focus:ring-2 focus:ring-primary/30"
                    dir="rtl"
                  >
                    <option value="">اختر التصنيف *</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <Input
                    placeholder="الوصف (اختياري)"
                    value={newSvcDescription}
                    onChange={(e) => setNewSvcDescription(e.target.value)}
                  />
                </>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={resetAddModal}>إلغاء</Button>
                <Button onClick={handleAdd}>
                  <Check data-icon="inline-start" />
                  حفظ
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Reject Provider Modal */}
      {rejectingProv && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4 animate-in fade-in">
          <Card className="w-full max-w-md shadow-2xl">
            <CardHeader className="flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-bold text-destructive">رفض طلب الخبيرة</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setRejectingProv(null)} aria-label="إغلاق">
                <X />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="text-xs text-muted-foreground">
                يرجى تحديد سبب رفض طلب انضمام الخبيرة <strong className="text-foreground font-semibold">{rejectingProv.name}</strong>:
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">سبب الرفض <span className="text-destructive">*</span></label>
                <textarea
                  rows={3}
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  placeholder="ادخلي سبب الرفض..."
                  className="w-full rounded-xl border border-input bg-background p-3 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 resize-none"
                  dir="auto"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setRejectingProv(null)}>إلغاء</Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const trimmed = rejectionReasonInput.trim()
                    if (!trimmed) {
                      toast.error('يرجى كتابة سبب الرفض')
                      return
                    }
                    handleRejectProvider(rejectingProv.id, trimmed)
                    setRejectingProv(null)
                  }}
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                >
                  تأكيد الرفض
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
