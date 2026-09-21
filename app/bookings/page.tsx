'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, Clock3, Loader2, Star, X } from 'lucide-react'
import { PageWrap } from '@/components/shared-components'
import { useAuth } from '@/lib/context/auth-context'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'
import type { Booking } from '@/lib/api/services/bookings/bookings.type'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type { MyReview } from '@/lib/api/services/ratings-review/ratings-reviews.type'
import { formatBookingDate } from '@/lib/utils'

export default function BookingsPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [myReviews, setMyReviews] = useState<MyReview[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'UPCOMING' | 'PAST'>('UPCOMING')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null)

  const role = user?.role?.toUpperCase()
  const isCustomer = role === 'CUSTOMER'
  const isProvider = role === 'PROVIDER'
  const isAdmin = role === 'ADMIN'

  useEffect(() => {
    if (!isAuthLoading) {
      if (!user) {
        router.replace('/login')
      } else if (isAdmin) {
        router.replace('/admin')
      } else if (isProvider) {
        router.replace('/')
      }
    }
  }, [user, isAuthLoading, isAdmin, isProvider, router])

  const fetchBookingsAndReviews = async () => {
    try {
      setLoading(true)
      const [bRes, rRes] = await Promise.all([
        bookingsService.getMyBookings(),
        ratingsReviewsService.getMyReviews().catch(() => []),
      ])
      setBookings(bRes.bookings || [])
      setMyReviews(rRes || [])
    } catch (error) {
      console.error('Failed to fetch bookings or reviews', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthLoading || !user || !isCustomer) return
    fetchBookingsAndReviews()
  }, [isAuthLoading, user, isCustomer])

  if (isAuthLoading || !user || !isCustomer) {
    return (
      <PageWrap eyebrow="مساحتك الخاصة" title="حجوزاتي">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          {!isAuthLoading && !user && (
            <p className="text-sm font-medium text-muted-foreground">جاري تحويل الزائر إلى صفحة تسجيل الدخول...</p>
          )}
          {!isAuthLoading && isAdmin && (
            <p className="text-sm font-medium text-muted-foreground">جاري تحويل مدير المنصة إلى لوحة الإدارة...</p>
          )}
        </div>
      </PageWrap>
    )
  }

  const myReviewsMap = useMemo(() => {
    const map: Record<string, MyReview> = {}
    myReviews.forEach((r) => {
      if (r.bookingId) map[r.bookingId] = r
    })
    return map
  }, [myReviews])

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
                    <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{formatBookingDate(b.date)}</span>
                    <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" />{b.startTime.slice(0, 5)} - {b.endTime.slice(0, 5)}</span>
                    <span className="flex items-center gap-1.5 font-bold text-primary">{b.price} ر.س</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {b.status === 'COMPLETED' && (
                    myReviewsMap[b.id] ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        <span>تم التقييم ({myReviewsMap[b.id].rating}⭐)</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => setRatingBooking(b)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 text-xs font-bold transition-all shadow-sm active:scale-95"
                      >
                        <Star className="size-3.5 fill-white text-white" />
                        <span>تقييم الخدمة</span>
                      </button>
                    )
                  )}
                  <button 
                    onClick={() => setSelectedBooking(b)}
                    className="rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground active:scale-95"
                  >
                    التفاصيل
                  </button>
                </div>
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

      {ratingBooking && (
        <AddReviewModal
          booking={ratingBooking}
          onClose={() => setRatingBooking(null)}
          onSuccess={() => {
            setRatingBooking(null)
            fetchBookingsAndReviews()
          }}
        />
      )}
    </PageWrap>
  )
}

function AddReviewModal({
  booking,
  onClose,
  onSuccess,
}: {
  booking: Booking
  onClose: () => void
  onSuccess: () => void
}) {
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const serviceName = booking.providerService?.service?.name || 'الخدمة'
  const providerName =
    (booking as any).provider?.name ||
    (booking as any).providerService?.provider?.name ||
    'الخبيرة'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rating) return

    setIsSubmitting(true)
    setError(null)
    try {
      await ratingsReviewsService.createReview({
        bookingId: booking.id,
        rating,
        comment: comment.trim() || undefined,
      })
      onSuccess()
    } catch (err: any) {
      console.error('Failed to submit review:', err)
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'حدث خطأ أثناء إرسال التقييم. يرجى المحاولة مرة أخرى.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const ratingLabels: Record<number, string> = {
    1: 'ضعيف جداً',
    2: 'مقبول',
    3: 'جيد',
    4: 'جيد جداً',
    5: 'ممتاز وفائق الجودة ✨',
  }

  const activeStars = hoverRating || rating

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-md sm:items-center sm:p-5 animate-in fade-in">
      <div className="w-full max-w-md overflow-hidden rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px] border border-border">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <Star className="size-4 fill-primary text-primary" />
            <h2 className="font-serif text-lg text-foreground">تقييم الخدمة والخبيرة</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-secondary p-2 text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-1">
            <p className="text-xs text-muted-foreground">تقييم تجربة حجز:</p>
            <p className="text-sm font-bold text-foreground">{serviceName}</p>
            <p className="text-xs font-semibold text-primary">مع {providerName}</p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 p-3 text-xs text-rose-700 dark:text-rose-400">
              {error}
            </div>
          )}

          {/* Star Selection */}
          <div className="space-y-2 text-center">
            <label className="text-xs font-bold text-foreground block">اختاري التقييم (من 1 إلى 5 نجوم)</label>
            <div className="flex items-center justify-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1.5 transition-transform hover:scale-125 focus:outline-none"
                >
                  <Star
                    className={`size-8 transition-colors ${
                      star <= activeStars
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs font-semibold text-amber-600 h-5">
              {ratingLabels[activeStars]}
            </p>
          </div>

          {/* Comment Textarea */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">تعليقك ورأيك (اختياري)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="شاركينا تجربتك ورأيك في الخدمة والتعامل..."
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-xs outline-none focus:border-primary transition-colors resize-none placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border py-3 text-xs font-bold text-muted-foreground hover:bg-secondary transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-md disabled:opacity-60"
            >
              {isSubmitting ? 'جاري إرسال التقييم...' : 'إرسال التقييم ✨'}
            </button>
          </div>
        </form>
      </div>
    </div>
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
              <span className="text-sm font-semibold">{formatBookingDate(booking.date)}</span>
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
