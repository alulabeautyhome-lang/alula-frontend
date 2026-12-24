'use client'

import { useCallback, useEffect, useState } from 'react'
import { Eye, Search, UserRound, X } from 'lucide-react'
import { toast } from 'sonner'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { PaginationMeta } from '@/lib/api/pagination'
import { getAdminCustomer, getAdminCustomers, setAdminCustomerActive } from '@/lib/api/services/customers/customers.service'
import type { AdminCustomer, AdminCustomerDetails } from '@/lib/api/services/customers/customers.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'

function AccountSwitch({ checked, loading, onChange, name }: { checked: boolean; loading: boolean; onChange: () => void; name: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${checked ? 'تعطيل' : 'تفعيل'} حساب ${name}`}
      disabled={loading}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${checked ? 'bg-success' : 'bg-muted-foreground/30'}`}
    >
      <span className={`size-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-1 rtl:-translate-x-6' : 'translate-x-6 rtl:-translate-x-1'}`} />
    </button>
  )
}

function CustomerDetails({ customer, onClose }: { customer: AdminCustomerDetails; onClose: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [latest, setLatest] = useState(customer.bookingSummary.latest)

  const confirmTransfer = async () => {
    if (!latest || confirming) return
    setConfirming(true)
    try {
      await bookingsService.confirmPayment(latest.id)
      setLatest((current) => current ? { ...current, paymentStatus: 'PAID' } : current)
      toast.success('تم تأكيد استلام التحويل البنكي')
    } catch (err) {
      toast.error(getErrorMessage(err, 'تعذر تأكيد استلام التحويل'))
    } finally {
      setConfirming(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="customer-detail-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-primary">تفاصيل العميلة</p>
            <h2 id="customer-detail-title" className="mt-1 font-serif text-2xl font-semibold">{customer.name}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="rounded-lg p-2 hover:bg-muted"><X className="size-5" /></button>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-muted-foreground">البريد الإلكتروني</dt><dd className="mt-1 break-all font-medium">{customer.email}</dd></div>
          <div><dt className="text-xs text-muted-foreground">رقم الجوال</dt><dd className="mt-1 font-medium">{customer.phone || 'غير مسجل'}</dd></div>
          <div><dt className="text-xs text-muted-foreground">حالة الحساب</dt><dd className="mt-1 font-medium">{customer.isActive ? 'نشط' : 'معطّل'}</dd></div>
          <div><dt className="text-xs text-muted-foreground">تاريخ التسجيل</dt><dd className="mt-1 font-medium">{new Date(customer.createdAt).toLocaleDateString('ar-SA')}</dd></div>
          <div><dt className="text-xs text-muted-foreground">إجمالي الحجوزات</dt><dd className="mt-1 font-medium">{customer.bookingSummary.total}</dd></div>
          <div><dt className="text-xs text-muted-foreground">التقييمات المرسلة</dt><dd className="mt-1 font-medium">{customer.reviewsGiven}</dd></div>
        </dl>
        <div className="mt-6 rounded-xl bg-muted/60 p-4">
          <h3 className="text-sm font-semibold">آخر حجز</h3>
          {latest ? (
            <div className="mt-2 space-y-3">
              <p className="text-sm text-muted-foreground">الحالة: {latest.status} · الموعد: {new Date(latest.date).toLocaleString('ar-SA')}</p>
              <div className="flex flex-wrap gap-2">
                {latest.paymentMethod && <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold">{latest.paymentMethod === 'BANK_TRANSFER' ? 'تحويل بنكي' : 'كاش عند الخدمة'}</span>}
                {latest.paymentStatus && <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${latest.paymentStatus === 'PAID' ? 'border-success/30 bg-success/10 text-success' : latest.paymentStatus === 'PENDING_TRANSFER' ? 'border-warning/30 bg-warning/10 text-warning' : 'border-border bg-background'}`}>{latest.paymentStatus === 'PAID' ? 'مدفوع' : latest.paymentStatus === 'PENDING_TRANSFER' ? 'بانتظار تأكيد التحويل' : 'كاش عند الخدمة'}</span>}
              </div>
              {latest.paymentMethod === 'BANK_TRANSFER' && latest.paymentStatus === 'PENDING_TRANSFER' && (
                <button type="button" disabled={confirming} onClick={confirmTransfer} className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60">
                  {confirming ? 'جارٍ التأكيد...' : 'تأكيد استلام التحويل'}
                </button>
              )}
            </div>
          ) : <p className="mt-2 text-sm text-muted-foreground">لا توجد حجوزات.</p>}
        </div>
      </section>
    </div>
  )
}

export function CustomersManagement() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set())
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerDetails | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1) }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAdminCustomers({ page, search, isActive: activeFilter === 'all' ? undefined : activeFilter === 'active' })
      setCustomers(response.data)
      setMeta(response.meta)
    } catch (err) {
      setError(getErrorMessage(err, 'تعذر تحميل قائمة العملاء'))
    } finally {
      setLoading(false)
    }
  }, [page, search, activeFilter])

  useEffect(() => { void loadCustomers() }, [loadCustomers])

  const openDetails = async (customer: AdminCustomer) => {
    setSelectedCustomer(null)
    setDetailsLoading(true)
    try { setSelectedCustomer(await getAdminCustomer(customer.id)) }
    catch (err) { toast.error(getErrorMessage(err, 'تعذر تحميل تفاصيل العميلة')) }
    finally { setDetailsLoading(false) }
  }

  const toggleStatus = async (customer: AdminCustomer) => {
    setBusyIds((previous) => new Set(previous).add(customer.id))
    try {
      const updated = await setAdminCustomerActive(customer.id, !customer.isActive)
      setCustomers((previous) => previous.map((item) => item.id === updated.id ? updated : item))
      setSelectedCustomer((previous) => previous?.id === updated.id ? { ...previous, isActive: updated.isActive, updatedAt: updated.updatedAt } : previous)
      toast.success(updated.isActive ? 'تم تفعيل حساب العميلة' : 'تم تعطيل حساب العميلة')
    } catch (err) { toast.error(getErrorMessage(err, 'تعذر تحديث حالة الحساب')) }
    finally { setBusyIds((previous) => { const next = new Set(previous); next.delete(customer.id); return next }) }
  }

  return (
    <div className="mx-auto max-w-6xl" dir="rtl">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary">إدارة الحسابات</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold">العملاء</h1>
        <p className="mt-2 text-sm text-muted-foreground">عرض حسابات العميلات وتفاصيلها وإدارة حالة التفعيل.</p>
      </div>
      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">{meta?.total ?? 0} عميلة</CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-72"><Search className="absolute start-3 top-2.5 size-4 text-muted-foreground" /><Input className="ps-9" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="ابحثي بالاسم أو البريد أو الجوال" /></div>
            <select aria-label="تصفية حسب حالة الحساب" value={activeFilter} onChange={(event) => { setActiveFilter(event.target.value); setPage(1) }} className="h-10 rounded-xl border border-input bg-background px-3 text-sm">
              <option value="all">كل الحالات</option><option value="active">نشط</option><option value="inactive">معطّل</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <p className="py-14 text-center text-sm text-muted-foreground">جارٍ تحميل العملاء…</p> : error ? (
            <div className="py-12 text-center"><p className="text-sm text-destructive">{error}</p><button type="button" onClick={() => void loadCustomers()} className="mt-3 rounded-lg border px-4 py-2 text-sm">إعادة المحاولة</button></div>
          ) : customers.length === 0 ? <div className="py-14 text-center text-sm text-muted-foreground">لا توجد نتائج.</div> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-start text-sm">
              <thead><tr className="border-b text-xs text-muted-foreground"><th className="px-3 py-3 font-medium">العميلة</th><th className="px-3 py-3 font-medium">الجوال</th><th className="px-3 py-3 font-medium">تاريخ التسجيل</th><th className="px-3 py-3 font-medium">الحالة</th><th className="px-3 py-3 font-medium">التفعيل</th><th className="px-3 py-3 font-medium">التفاصيل</th></tr></thead>
              <tbody>{customers.map((customer) => <tr key={customer.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-3 py-4"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-primary"><UserRound className="size-4" /></span><div className="min-w-0"><p className="truncate font-semibold">{customer.name}</p><p className="truncate text-xs text-muted-foreground" dir="ltr">{customer.email}</p></div></div></td>
                <td className="px-3 py-4" dir="ltr">{customer.phone || '—'}</td>
                <td className="px-3 py-4">{new Date(customer.createdAt).toLocaleDateString('ar-SA')}</td>
                <td className="px-3 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${customer.isActive ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>{customer.isActive ? 'نشط' : 'معطّل'}</span></td>
                <td className="px-3 py-4"><AccountSwitch checked={customer.isActive} loading={busyIds.has(customer.id)} onChange={() => void toggleStatus(customer)} name={customer.name} /></td>
                <td className="px-3 py-4"><button type="button" onClick={() => void openDetails(customer)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-muted"><Eye className="size-4" /> عرض</button></td>
              </tr>)}</tbody>
            </table></div>
          )}
          {!loading && !error && <PaginationControls meta={meta} onPageChange={setPage} />}
        </CardContent>
      </Card>
      {detailsLoading && <div className="fixed inset-0 z-40 grid place-items-center bg-foreground/30"><p className="rounded-xl bg-card px-5 py-3 text-sm shadow">جارٍ تحميل التفاصيل…</p></div>}
      {selectedCustomer && <CustomerDetails customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} />}
    </div>
  )
}
