'use client'

import React, { useState, useEffect, useRef } from 'react'
import { BookingCard } from '@/components/provider/BookingCard'
import { BookingDetailsModal } from '@/components/provider/BookingDetailsModal'
import { EmptyState } from '@/components/provider/UIStateWrapper'
import type { Booking } from '@/lib/api/services/bookings/bookings.type'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'
import { getArabicErrorMessage } from '@/lib/utils'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readBookings } from '@/lib/api/pagination'
import { Search, Loader2, AlertCircle, X } from 'lucide-react'
import { useAuth } from '@/lib/context/auth-context'
import { toast } from 'sonner'

export default function ProviderBookingsPage() {
  const { user } = useAuth()
  const isSuspended = user?.providerStatus?.toUpperCase() === 'SUSPENDED'
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionId, setActionId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const requestId = useRef(0)

  const fetchBookings = async (targetPage = page) => {
    const currentRequest = ++requestId.current
    try {
      setLoading(true)
      setLoadError('')

      const res = await bookingsService.getProviderBookings({ page: targetPage })
      if (currentRequest !== requestId.current) return
      setBookings(readBookings(res))
      setPagination(res.meta)
    } catch (error) {
      if (currentRequest !== requestId.current) return
      console.error('Failed to fetch bookings', error)
      setLoadError(getArabicErrorMessage(error, 'تعذر تحميل الحجوزات. يرجى المحاولة مرة أخرى.'))
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }

  useEffect(() => { void fetchBookings(page) }, [page])

  const handleAccept = async (id: string) => {
    if (actionId) return
    if (isSuspended) {
      setActionError('حسابك موقوف إدارياً؛ لا يمكنك قبول حجوزات جديدة. يمكنك التواصل مع الإدارة لمعرفة التفاصيل.')
      return
    }
    try {
      setActionId(id)
      setActionError(null)
      await bookingsService.acceptBooking(id)
      toast.success('تم قبول الحجز')
      await fetchBookings()
    } catch (error) {
      console.error('Failed to accept booking', error)
      setActionError(
        getArabicErrorMessage(error, 'تعذر قبول الحجز، يرجى المحاولة مرة أخرى'),
      )
    } finally { setActionId(null) }
  }

  const handleReject = async (id: string) => {
    if (actionId) return
    if (isSuspended) {
      setActionError('حسابك موقوف إدارياً؛ لا يمكنك رفض حجوزات جديدة.')
      return
    }
    try {
      setActionId(id)
      setActionError(null)
      await bookingsService.rejectBooking(id)
      toast.success('تم رفض الحجز')
      await fetchBookings()
    } catch (error) {
      console.error('Failed to reject booking', error)
      setActionError(
        getArabicErrorMessage(error, 'تعذر رفض الحجز، يرجى المحاولة مرة أخرى'),
      )
    } finally { setActionId(null) }
  }

  const handleCancel = async (id: string) => {
    if (actionId) return
    try {
      setActionId(id)
      setActionError(null)
      await bookingsService.cancelBooking(id)
      toast.success('تم إلغاء الحجز')
      await fetchBookings()
    } catch (error) {
      console.error('Failed to cancel booking', error)
      setActionError(
        getArabicErrorMessage(error, 'تعذر إلغاء الحجز، يرجى المحاولة مرة أخرى'),
      )
    } finally { setActionId(null) }
  }

  const handleComplete = async (id: string) => {
    if (actionId) return
    if (isSuspended) {
      setActionError('حسابك موقوف إدارياً؛ لا يمكنك إكمال الإجراءات التشغيلية.')
      return
    }
    try {
      setActionId(id)
      setActionError(null)
      await bookingsService.completeBooking(id)
      toast.success('تم إكمال الحجز')
      await fetchBookings()
    } catch (error) {
      console.error('Failed to complete booking', error)
      setActionError(
        getArabicErrorMessage(error, 'تعذر إكمال الحجز، يرجى المحاولة مرة أخرى'),
      )
    } finally { setActionId(null) }
  }

  const filterTabs: { id: string; label: string; count: number }[] = [
    { id: 'ALL', label: 'كافة الحجوزات', count: bookings.length },
    {
      id: 'PENDING',
      label: 'بانتظار الموافقة',
      count: bookings.filter((b) => b.status === 'PENDING').length,
    },
    {
      id: 'ACCEPTED',
      label: 'مؤكد',
      count: bookings.filter((b) => b.status === 'ACCEPTED').length,
    },
    {
      id: 'COMPLETED',
      label: 'مكتمل',
      count: bookings.filter((b) => b.status === 'COMPLETED').length,
    },
    {
      id: 'REJECTED',
      label: 'مرفوض',
      count: bookings.filter((b) => b.status === 'REJECTED').length,
    },
    {
      id: 'CANCELLED',
      label: 'ملغي',
      count: bookings.filter((b) => b.status === 'CANCELLED').length,
    },
  ]

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter =
      activeFilter === 'ALL' || b.status === activeFilter

    const matchesSearch =
      (b.customer?.name || '').includes(searchQuery) ||
      b.id.includes(searchQuery) ||
      (b.providerService?.service?.name || '').includes(searchQuery)

    return matchesFilter && matchesSearch
  })

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            إدارة الحجوزات والطلبات
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            تابعي واستجيبي لطلبات العميلة في العلا بسهولة
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
            placeholder="بحث باسم العميلة أو رقم الحجز..."
            className="w-full rounded-2xl border border-border bg-card py-2.5 pe-4 ps-10 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </div>

      {isSuspended && (
        <div role="status" className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
          حسابك موقوف إدارياً. أُوقفت إجراءات الحجوزات التشغيلية؛ يمكنك إلغاء الحجز المؤكد وفق قواعد الإلغاء المعتمدة.
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto border-b border-border pb-3 scrollbar-none">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveFilter(tab.id); setPage(1) }}
            className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all ${activeFilter === tab.id
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'border border-border bg-card text-muted-foreground hover:border-primary/40'
              }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-2xs font-bold ${activeFilter === tab.id
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
                }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {actionError && (
        <div className="animate-fade-in flex items-center justify-between rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-xs font-semibold text-destructive">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="إغلاق رسالة الخطأ"
            className="rounded-full p-1 transition-colors hover:bg-destructive/10"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            جاري تحميل الحجوزات...
          </p>
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="size-10 text-destructive" />
          <p className="mt-4 text-base font-semibold text-foreground">
            تعذر تحميل الحجوزات
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => void fetchBookings()}
            className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="لا توجد حجوزات متطابقة"
          description="لم نجد أي طلب حجز في التبويب أو معايير البحث المحددة حالياً."
          actionLabel="عرض كل الحجوزات"
          onAction={() => {
            setActiveFilter('ALL')
            setSearchQuery('')
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onViewDetails={(item) => setSelectedBooking(item)}
              onAccept={handleAccept}
              onReject={handleReject}
              onCancel={handleCancel}
              onComplete={handleComplete}
              isSuspended={isSuspended}
              isActioning={actionId === booking.id}
            />
          ))}
        </div>
      )}

      {!loading && !loadError && <PaginationControls meta={pagination} onPageChange={setPage} />}

      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={handleAccept}
        onReject={handleReject}
        onCancel={handleCancel}
        onComplete={handleComplete}
        isSuspended={isSuspended}
        isActioning={!!actionId}
      />
    </div>
  )
}
