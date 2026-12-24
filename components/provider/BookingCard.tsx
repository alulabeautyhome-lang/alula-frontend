'use client'

import React from 'react'
import { Booking } from '@/lib/api/services/bookings/bookings.type'
import { BookingStatusBadge } from './BookingStatusBadge'
import { Calendar, Clock, MapPin, CreditCard, ChevronLeft, Check, X, Ban, CheckCircle, Loader2 } from 'lucide-react'
import { formatBookingDate } from '@/lib/utils'

interface BookingCardProps {
  booking: Booking
  onViewDetails: (booking: Booking) => void
  onAccept?: (bookingId: string) => void
  onReject?: (bookingId: string) => void
  onCancel?: (bookingId: string) => void
  onComplete?: (bookingId: string) => void
  isSuspended?: boolean
  isActioning?: boolean
}

export function BookingCard({ booking, onViewDetails, onAccept, onReject, onCancel, onComplete, isSuspended = false, isActioning = false }: BookingCardProps) {
  const customerName = booking.customer?.name || 'عميلة غير محددة'
  const serviceName = booking.providerService?.service?.name || 'خدمة غير محددة'
  
  return (
    <div className="group relative flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
          <div className="flex items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary font-serif text-lg font-bold text-primary">
              {customerName.charAt(0)}
            </div>
            <div>
              <h4 className="font-semibold text-foreground">{customerName}</h4>
              <p className="text-xs text-muted-foreground">{booking.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
          <BookingStatusBadge status={booking.status} size="sm" />
        </div>
        {(booking.paymentMethod || booking.paymentStatus) && (
          <div className="mt-3 flex flex-wrap gap-2">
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
        )}

        {/* Service Details */}
        <div className="mt-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-foreground">{serviceName}</span>
            <span className="font-serif text-base font-bold text-primary">{booking.price} ر.س</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-primary shrink-0" />
              <span className="truncate">{formatBookingDate(booking.date)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-primary shrink-0" />
              <span dir="ltr">{booking.startTime.slice(0, 5)} - {booking.endTime.slice(0, 5)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 border-t border-border pt-3.5 space-y-3">
        {booking.status === 'PENDING' && !isSuspended && (
          <div className="flex gap-2">
            <button
              onClick={() => onAccept?.(booking.id)}
              disabled={isActioning}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-success px-3 py-2 text-xs font-semibold text-success-foreground transition-all hover:bg-success/90 shadow-sm disabled:opacity-60"
            >
              {isActioning ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
              {isActioning ? 'جارٍ التنفيذ…' : 'قبول الطلب'}
            </button>
            <button
              onClick={() => onReject?.(booking.id)}
              disabled={isActioning}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-semibold text-destructive transition-all hover:bg-destructive/10 disabled:opacity-60"
            >
              <X className="size-3.5" />
              رفض الطلب
            </button>
          </div>
        )}
        
        {booking.status === 'ACCEPTED' && (
          <div className="flex gap-2">
            {!isSuspended && <button
              onClick={() => onComplete?.(booking.id)}
              disabled={isActioning}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 shadow-sm disabled:opacity-60"
            >
              {isActioning ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle className="size-3.5" />}
              {isActioning ? 'جارٍ التنفيذ…' : 'إكمال الطلب'}
            </button>}
            <button
              onClick={() => onCancel?.(booking.id)}
              disabled={isActioning}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-semibold text-destructive transition-all hover:bg-destructive/10 disabled:opacity-60"
            >
              <Ban className="size-3.5" />
              إلغاء الطلب
            </button>
          </div>
        )}

        <button
          onClick={() => onViewDetails(booking)}
          className="w-full flex items-center justify-between rounded-xl bg-secondary/70 px-4 py-2.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-secondary"
        >
          <span>تفاصيل الحجز بالكامل</span>
          <ChevronLeft className="size-4" />
        </button>
      </div>
    </div>
  )
}
