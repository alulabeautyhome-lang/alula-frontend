'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Ban, CalendarDays, Clock3, Loader2, Star, X } from 'lucide-react'
import { PageWrap } from '@/components/shared-components'
import { useAuth } from '@/lib/context/auth-context'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'
import type { Booking } from '@/lib/api/services/bookings/bookings.type'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type { MyReview } from '@/lib/api/services/ratings-review/ratings-reviews.type'
import { formatBookingDate, getArabicErrorMessage } from '@/lib/utils'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readBookings, readPaginatedData } from '@/lib/api/pagination'
import { toast } from 'sonner'

function isCustomerCancellationAllowed(booking: Booking): boolean {
  if (booking.status !== 'PENDING' && booking.status !== 'ACCEPTED') return false
  const date = booking.date.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
  const time = booking.startTime.slice(0, 5)
  if (!date || !/^\d{2}:\d{2}$/.test(time)) return false
  const startsAt = new Date(`${date}T${time}:00+03:00`)
  return Number.isFinite(startsAt.getTime()) && startsAt.getTime() > Date.now()
}

export default function BookingsPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [myReviews, setMyReviews] = useState<MyReview[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [filter, setFilter] = useState<'UPCOMING' | 'PAST'>('UPCOMING')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [cancelPromptId, setCancelPromptId] = useState<string | null>(null)
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const requestId = useRef(0)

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
    const currentRequest = ++requestId.current
    try {
      setLoading(true)
      setLoadError('')

      const [bRes, rRes] = await Promise.all([
        bookingsService.getMyBookings({ page }),
        ratingsReviewsService.getMyReviews({ page: 1 }).catch(() => ({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false } })),
      ])
      if (currentRequest !== requestId.current) return

      setBookings(readBookings(bRes))
      setPagination(bRes.meta)
      setMyReviews(readPaginatedData(rRes))
    } catch (error) {
      if (currentRequest !== requestId.current) return
      console.error('Failed to fetch bookings', error)
      setLoadError(getArabicErrorMessage(error, 'تعذر تحميل الحجوزات. يرجى المحاولة مرة أخرى.'))
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }

  const handleCancelBooking = async (booking: Booking) => {
    if (!isCustomerCancellationAllowed(booking) || cancellingBookingId) return
    setCancellingBookingId(booking.id)
    setCancelError(null)
    try {
      await bookingsService.cancelBooking(booking.id)
      setBookings((current) => current.map((item) => item.id === booking.id ? { ...item, status: 'CANCELLED' } : item))
      setSelectedBooking((current) => current?.id === booking.id ? null : current)
      setCancelPromptId(null)
      toast.success('تم إلغاء الحجز بنجاح')
    } catch (error) {
      setCancelError(getArabicErrorMessage(error, 'تعذر إلغاء الحجز. قد يكون الموعد قد بدأ أو تغيّرت حالة الحجز.'))
    } finally {
      setCancellingBookingId(null)
    }
  }

  useEffect(() => {
    if (isAuthLoading || !user || !isCustomer) return
    fetchBookingsAndReviews()
  }, [isAuthLoading, user, isCustomer, page])

  const myReviewsMap = useMemo(() => {
    const map: Record<string, MyReview> = {}
    myReviews.forEach((review) => {
      if (review.bookingId) map[review.bookingId] = review
    })
    return map
  }, [myReviews])

  if (isAuthLoading || !user || !isCustomer) {
    return (
      <PageWrap eyebrow="مساحتك الخاصة" title="حجوزاتي">
        <div className="flex flex-col items-center justify-center gap-3 py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
          {!isAuthLoading && !user && (
            <p className="text-sm font-medium text-muted-foreground">
              جاري تحويل الزائر إلى صفحة تسجيل الدخول...
            </p>
          )}
          {!isAuthLoading && isAdmin && (
            <p className="text-sm font-medium text-muted-foreground">
              جاري تحويل مدير المنصة إلى لوحة الإدارة...
            </p>
          )}
        </div>
      </PageWrap>
    )
  }

  const filteredBookings = bookings.filter((booking) => {
    const isPast = ['COMPLETED', 'CANCELLED', 'REJECTED', 'EXPIRED'].includes(
      booking.status,
    )

    if (filter === 'PAST') return isPast
    return !isPast
  })

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { text: 'قيد الانتظار', color: 'bg-warning/10 text-warning border-warning/30' }
      case 'ACCEPTED':
        return { text: 'مؤكد', color: 'bg-success/10 text-success border-success/30' }
      case 'COMPLETED':
        return { text: 'مكتمل', color: 'bg-info/10 text-info border-info/30' }
      case 'CANCELLED':
        return { text: 'ملغي', color: 'bg-destructive/10 text-destructive border-destructive/30' }
      case 'REJECTED':
        return { text: 'مرفوض', color: 'bg-destructive/10 text-destructive border-destructive/30' }
      case 'EXPIRED':
        return { text: 'منتهي', color: 'bg-muted text-foreground border-border' }
      default:
        return { text: status, color: 'bg-secondary text-primary' }
    }
  }

  return (
    <PageWrap eyebrow="مساحتك الخاصة" title="حجوزاتي">
      <div className="flex gap-2 border-b border-border pb-3">
        <button
          onClick={() => { setFilter('UPCOMING'); setPage(1) }}
          className={`border-b-2 px-3 pb-3 text-sm font-semibold transition-colors ${filter === 'UPCOMING'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground'
            }`}
        >
          القادمة
        </button>
        <button
          onClick={() => { setFilter('PAST'); setPage(1) }}
          className={`border-b-2 px-3 pb-3 text-sm font-semibold transition-colors ${filter === 'PAST'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground'
            }`}
        >
          السابقة
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            جاري تحميل الحجوزات...
          </p>
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="mb-4 text-sm text-destructive">
            {loadError}
          </p>
          <button
            type="button"
            onClick={fetchBookingsAndReviews}
            className="rounded-lg bg-primary px-5 py-2 text-primary-foreground"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <CalendarDays className="size-12 text-muted-foreground/30" />
          <p className="mt-4 text-base font-semibold text-foreground">
            لا توجد حجوزات
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            لم تقم بأي حجوزات {filter === 'PAST' ? 'سابقة' : 'قادمة'} بعد.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid max-w-3xl gap-4">
          {filteredBookings.map((booking) => {
            const statusInfo = getStatusDisplay(booking.status)
            const serviceName =
              booking.providerService?.service?.name || 'خدمة غير محددة'
            const providerName =
              (booking as any).provider?.name ||
              (booking as any).providerService?.provider?.name ||
              'خبيرة غير محددة'

            return (
              <div
                key={booking.id}
                className="flex flex-col gap-5 rounded-[24px] border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center"
              >
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  <CalendarDays className="size-6" />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-lg font-semibold">
                      {serviceName}
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-2xs font-semibold ${statusInfo.color}`}
                    >
                      {statusInfo.text}
                    </span>
                    {booking.paymentMethod && (
                      <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-2xs font-semibold text-muted-foreground">
                        {booking.paymentMethod === 'BANK_TRANSFER' ? 'تحويل بنكي' : 'كاش عند الخدمة'}
                      </span>
                    )}
                    {booking.paymentStatus && (
                      <span className={`rounded-full border px-2.5 py-1 text-2xs font-semibold ${booking.paymentStatus === 'PAID' ? 'border-success/30 bg-success/10 text-success' : booking.paymentStatus === 'PENDING_TRANSFER' ? 'border-warning/30 bg-warning/10 text-warning' : 'border-border bg-muted/50 text-muted-foreground'}`}>
                        {booking.paymentStatus === 'PAID' ? 'مدفوع' : booking.paymentStatus === 'PENDING_TRANSFER' ? 'بانتظار تأكيد التحويل' : 'كاش عند الخدمة'}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    مع {providerName}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" />
                      {formatBookingDate(booking.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock3 className="size-3.5" />
                      {booking.startTime.slice(0, 5)} - {booking.endTime.slice(0, 5)}
                    </span>
                    <span className="flex items-center gap-1.5 font-bold text-primary">
                      {booking.price} ر.س
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {booking.status === 'COMPLETED' &&
                    (myReviewsMap[booking.id] ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning/5 px-3.5 py-2 text-xs font-bold text-warning">
                        <Star className="size-3.5 fill-rating text-rating" />
                        <span>
                          تم التقييم ({myReviewsMap[booking.id].rating}⭐)
                        </span>
                      </span>
                    ) : (
                      <button
                        onClick={() => setRatingBooking(booking)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-warning px-4 py-2.5 text-xs font-bold text-warning-foreground shadow-sm transition-all hover:bg-warning active:scale-95"
                      >
                        <Star className="size-3.5 fill-card text-primary-foreground" />
                        <span>تقييم الخدمة</span>
                      </button>
                    ))}

                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground active:scale-95"
                  >
                    التفاصيل
                  </button>
                  {isCustomerCancellationAllowed(booking) && (
                    <button
                      type="button"
                      onClick={() => { setCancelPromptId(cancelPromptId === booking.id ? null : booking.id); setCancelError(null) }}
                      disabled={cancellingBookingId === booking.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs font-bold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                    >
                      <Ban className="size-3.5" />إلغاء الحجز
                    </button>
                  )}
                </div>
                {cancelPromptId === booking.id && (
                  <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-sm sm:basis-full" role="group" aria-label="تأكيد إلغاء الحجز">
                    <p className="text-destructive">يمكنك إلغاء الحجز المعلّق أو المؤكد قبل وقت بدء الموعد. هل تريدين المتابعة؟</p>
                    {cancelError && <p role="alert" className="mt-2 text-xs font-medium text-destructive">{cancelError}</p>}
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => void handleCancelBooking(booking)} disabled={cancellingBookingId === booking.id} className="rounded-lg bg-destructive px-3 py-2 text-xs font-semibold text-destructive-foreground disabled:opacity-60">
                        {cancellingBookingId === booking.id ? 'جارٍ الإلغاء…' : 'تأكيد الإلغاء'}
                      </button>
                      <button type="button" onClick={() => { setCancelPromptId(null); setCancelError(null) }} disabled={cancellingBookingId === booking.id} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold">تراجع</button>
                    </div>
                  </div>
                )}
                {(booking.status === 'PENDING' || booking.status === 'ACCEPTED') && !isCustomerCancellationAllowed(booking) && (
                  <p className="text-xs text-muted-foreground sm:basis-full">لا يتاح إلغاء الحجز بعد بدء وقت الموعد.</p>
                )}
              </div>
            )
          })}
        </div>
      )}

      {!loading && !loadError && <PaginationControls meta={pagination} onPageChange={setPage} />}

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
            void fetchBookingsAndReviews()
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
        getArabicErrorMessage(
          err,
          'حدث خطأ أثناء إرسال التقييم. يرجى المحاولة مرة أخرى.',
        ),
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
    <div className="fixed inset-0 z-50 flex animate-in items-end justify-center bg-foreground/50 p-0 backdrop-blur-md fade-in sm:items-center sm:p-5">
      <div className="w-full max-w-md overflow-hidden rounded-t-[32px] border border-border bg-background shadow-2xl sm:rounded-[32px]">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Star className="size-4 fill-primary text-primary" />
            <h2 className="font-serif text-lg text-foreground">
              تقييم الخدمة والخبيرة
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-secondary p-2 text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="space-y-1 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-xs text-muted-foreground">
              تقييم تجربة حجز:
            </p>
            <p className="text-sm font-bold text-foreground">{serviceName}</p>
            <p className="text-xs font-semibold text-primary">
              مع {providerName}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-2 text-center">
            <label className="block text-xs font-bold text-foreground">
              اختاري التقييم (من 1 إلى 5 نجوم)
            </label>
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
                    className={`size-8 transition-colors ${star <= activeStars
                        ? 'fill-rating text-rating'
                        : 'text-muted-foreground/30'
                      }`}
                  />
                </button>
              ))}
            </div>
            <p className="h-5 text-xs font-semibold text-warning">
              {ratingLabels[activeStars]}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              تعليقك ورأيك (اختياري)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="شاركينا تجربتك ورأيك في الخدمة والتعامل..."
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-xs outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border py-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-60"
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
  getStatusDisplay,
}: {
  booking: Booking
  onClose: () => void
  getStatusDisplay: (status: string) => { text: string; color: string }
}) {
  const statusInfo = getStatusDisplay(booking.status)
  const serviceName = booking.providerService?.service?.name || 'خدمة غير محددة'
  const providerName =
    (booking as any).provider?.name ||
    (booking as any).providerService?.provider?.name ||
    'خبيرة غير محددة'

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-md sm:items-center sm:p-5">
      <div className="w-full max-w-md overflow-hidden rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px]">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-serif text-lg font-semibold">تفاصيل الحجز</h2>
          <button
            onClick={onClose}
            className="rounded-full bg-secondary p-2 text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusInfo.color}`}
            >
              {statusInfo.text}
            </span>
            <span className="text-xs text-muted-foreground">
              رقم الحجز: {booking.id.slice(0, 8).toUpperCase()}
            </span>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-secondary/20 p-5">
            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-sm text-muted-foreground">الخدمة</span>
              <span className="text-sm font-semibold">{serviceName}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-sm text-muted-foreground">الخبيرة</span>
              <span className="text-sm font-semibold">{providerName}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-sm text-muted-foreground">التاريخ</span>
              <span className="text-sm font-semibold">
                {formatBookingDate(booking.date)}
              </span>
            </div>
            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-sm text-muted-foreground">الوقت</span>
              <span className="text-sm font-semibold" dir="ltr">
                {booking.startTime.slice(0, 5)} - {booking.endTime.slice(0, 5)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">السعر</span>
              <span className="text-sm font-bold text-primary">
                {booking.price} ر.س
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 active:scale-95"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  )
}
