'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, Clock3, Loader2, X } from 'lucide-react'
import { PageWrap } from '@/components/shared-components'
import { useAuth } from '@/lib/context/auth-context'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'
import type { Booking } from '@/lib/api/services/bookings/bookings.type'

export default function BookingsPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'UPCOMING' | 'PAST'>('UPCOMING')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  const isProvider = user?.role?.toUpperCase() === 'PROVIDER'

  useEffect(() => {
    if (!isAuthLoading && isProvider) {
      router.replace('/')
    }
  }, [user, isAuthLoading, isProvider, router])

  useEffect(() => {
    if (isAuthLoading || isProvider) return

    const fetchBookings = async () => {
      try {
        setLoading(true)
        const res = await bookingsService.getMyBookings()
        setBookings(res.bookings || [])
      } catch (error) {
        console.error('Failed to fetch bookings', error)
      } finally {
        setLoading(false)
      }
    }
    fetchBookings()
  }, [isAuthLoading, isProvider])

  if (isAuthLoading || isProvider) {
    return (
      <PageWrap eyebrow="مساحتك الخاصة" title="حجوزاتي">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </PageWrap>
    )
  }

  const filteredBookings = bookings.filter((b) => {
    const isPast = ['COMPLETED', 'CANCELLED', 'REJECTED', 'EXPIRED'].includes(b.status)
    if (filter === 'PAST') return isPast
    return !isPast
  })

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PENDING': return { text: 'قيد الانتظار', color: 'bg-amber-100 text-amber-700 border-amber-200' }
      case 'ACCEPTED': return { text: 'مؤكد', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
      case 'COMPLETED': return { text: 'مكتمل', color: 'bg-blue-100 text-blue-700 border-blue-200' }
      case 'CANCELLED': return { text: 'ملغي', color: 'bg-rose-100 text-rose-700 border-rose-200' }
      case 'REJECTED': return { text: 'مرفوض', color: 'bg-rose-100 text-rose-700 border-rose-200' }
      case 'EXPIRED': return { text: 'منتهي', color: 'bg-gray-100 text-gray-700 border-gray-200' }
      default: return { text: status, color: 'bg-secondary text-primary' }
    }
  }

  return (
    <PageWrap eyebrow="مساحتك الخاصة" title="حجوزاتي">
      <div className="flex gap-2 border-b border-border pb-3">
        <button 
          onClick={() => setFilter('UPCOMING')}
          className={`border-b-2 px-3 pb-3 text-sm font-semibold transition-colors ${filter === 'UPCOMING' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
        >
          القادمة
        </button>
        <button 
          onClick={() => setFilter('PAST')}
          className={`border-b-2 px-3 pb-3 text-sm font-semibold transition-colors ${filter === 'PAST' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
        >
          السابقة
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">جاري تحميل الحجوزات...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <CalendarDays className="size-12 text-muted-foreground/30" />
          <p className="mt-4 text-base font-semibold text-foreground">لا توجد حجوزات</p>
          <p className="mt-1 text-sm text-muted-foreground">لم تقم بأي حجوزات {filter === 'PAST' ? 'سابقة' : 'قادمة'} بعد.</p>
        </div>
      ) : (
        <div className="mt-6 grid max-w-3xl gap-4">
          {filteredBookings.map((b) => {
            const statusInfo = getStatusDisplay(b.status)
            const serviceName = b.providerService?.service?.name || 'خدمة غير محددة'
            // Attempt to get provider name if the API sent it under a hidden field or default
            const providerName = (b as any).provider?.name || (b as any).providerService?.provider?.name || 'خبيرة غير محددة'

            return (
              <div key={b.id} className="flex flex-col gap-5 rounded-[24px] border border-border bg-card p-5 sm:flex-row sm:items-center transition-all hover:shadow-md hover:border-primary/30">
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  <CalendarDays className="size-6" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-lg font-semibold">{serviceName}</h3>
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusInfo.color}`}>
                      {statusInfo.text}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">مع {providerName}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{new Date(b.date + 'T00:00:00').toLocaleDateString('ar-SA')}</span>
                    <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" />{b.startTime.slice(0, 5)} - {b.endTime.slice(0, 5)}</span>
                    <span className="flex items-center gap-1.5 font-bold text-primary">{b.price} ر.س</span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedBooking(b)}
                  className="rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground active:scale-95"
                >
                  التفاصيل
                </button>
              </div>
            )
          })}
        </div>
      )}
      {selectedBooking && (
        <BookingDetailsModal 
          booking={selectedBooking} 
          onClose={() => setSelectedBooking(null)} 
          getStatusDisplay={getStatusDisplay} 
        />
      )}
    </PageWrap>
  )
}

function BookingDetailsModal({ 
  booking, 
  onClose, 
  getStatusDisplay 
}: { 
  booking: Booking, 
  onClose: () => void, 
  getStatusDisplay: (status: string) => { text: string, color: string } 
}) {
  const statusInfo = getStatusDisplay(booking.status)
  const serviceName = booking.providerService?.service?.name || 'خدمة غير محددة'
  const providerName = (booking as any).provider?.name || (booking as any).providerService?.provider?.name || 'خبيرة غير محددة'

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-md sm:items-center sm:p-5">
      <div className="w-full max-w-md overflow-hidden rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px]">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-serif text-lg font-semibold">تفاصيل الحجز</h2>
          <button onClick={onClose} className="rounded-full bg-secondary p-2 text-muted-foreground hover:bg-secondary/80 hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusInfo.color}`}>
              {statusInfo.text}
            </span>
            <span className="text-xs text-muted-foreground">رقم الحجز: {booking.id.slice(0, 8).toUpperCase()}</span>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-secondary/20 p-5">
            <div className="flex justify-between border-b border-border/50 pb-3">
              <span className="text-sm text-muted-foreground">الخدمة</span>
              <span className="text-sm font-semibold">{serviceName}</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <span className="text-sm text-muted-foreground">الخبيرة</span>
              <span className="text-sm font-semibold">{providerName}</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <span className="text-sm text-muted-foreground">التاريخ</span>
              <span className="text-sm font-semibold">{new Date(booking.date + 'T00:00:00').toLocaleDateString('ar-SA')}</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-3">
              <span className="text-sm text-muted-foreground">الوقت</span>
              <span className="text-sm font-semibold" dir="ltr">{booking.startTime.slice(0, 5)} - {booking.endTime.slice(0, 5)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">السعر</span>
              <span className="text-sm font-bold text-primary">{booking.price} ر.س</span>
            </div>
          </div>

          <button onClick={onClose} className="mt-6 w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all">
            إغلاق
          </button>
        </div>
      </div>
    </div>
  )
}
