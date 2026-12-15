'use client'

import React, { useState } from 'react'
import { Booking } from '@/lib/api/services/bookings/bookings.type'
import { BookingStatusBadge } from './BookingStatusBadge'
import { formatBookingDate } from '@/lib/utils'
import {
  X,
  Calendar,
  Clock,
  User,
  AlertTriangle,
  Loader2,
} from 'lucide-react'

interface BookingDetailsModalProps {
  booking: Booking | null
  onClose: () => void
  onAccept?: (bookingId: string) => void
  onReject?: (bookingId: string) => void
  onCancel?: (bookingId: string) => void
  onComplete?: (bookingId: string) => void
  isSuspended?: boolean
  isActioning?: boolean
}

export function BookingDetailsModal({
  booking,
  onClose,
  onAccept,
  onReject,
  onCancel,
  onComplete,
  isSuspended = false,
  isActioning = false,
}: BookingDetailsModalProps) {
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  if (!booking) return null

  const customerName = booking.customer?.name || 'عميلة غير محددة'
  const serviceName = booking.providerService?.service?.name || 'خدمة غير محددة'
  const categoryName = booking.providerService?.service?.category?.name || 'غير محدد'

  const handleConfirmReject = () => {
    onReject?.(booking.id)
    setShowRejectConfirm(false)
    onClose()
  }
  
  const handleConfirmCancel = () => {
    onCancel?.(booking.id)
    setShowCancelConfirm(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 bg-foreground/60 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4">
      <div className="relative w-full max-w-lg overflow-hidden rounded-t-[32px] border border-border bg-card shadow-2xl sm:rounded-3xl">
        {/* Drag handle for mobile bottom-sheet */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-5 bg-muted/30">
          <div>
            <span className="text-xs font-semibold text-primary">{booking.id.slice(0, 8).toUpperCase()}</span>
            <h3 className="font-serif text-xl font-bold">تفاصيل الحجز</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5 text-sm">
          {/* Status Badge */}
          <div className="flex items-center justify-between rounded-2xl bg-secondary/50 p-4 border border-border">
            <span className="text-xs font-medium text-muted-foreground">حالة الحجز الحالية:</span>
            <BookingStatusBadge status={booking.status} size="lg" />
          </div>

          {/* Customer Info */}
          <div className="rounded-2xl border border-border p-4 space-y-3">
            <h4 className="font-semibold text-xs text-muted-foreground tracking-wider uppercase flex items-center gap-1.5">
              <User className="size-4 text-primary" />
              بيانات العميلة
            </h4>
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">{customerName}</span>
            </div>
          </div>

          {/* Service Details */}
          <div className="rounded-2xl border border-border p-4 space-y-3">
            <h4 className="font-semibold text-xs text-muted-foreground tracking-wider uppercase">
              الخدمة المطلوبة
            </h4>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-foreground text-base">{serviceName}</p>
                <p className="text-xs text-muted-foreground">القسم: {categoryName}</p>
              </div>
              <p className="font-serif text-xl font-bold text-primary">{booking.price} ر.س</p>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border p-3.5 space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5 text-primary" />
                تاريخ الموعد
              </span>
              <p className="font-semibold text-xs">{formatBookingDate(booking.date)}</p>
            </div>

            <div className="rounded-2xl border border-border p-3.5 space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="size-3.5 text-primary" />
                الوقت المحدد
              </span>
              <p className="font-semibold text-xs" dir="ltr">{booking.startTime.slice(0, 5)} - {booking.endTime.slice(0, 5)}</p>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="border-t border-border p-5 bg-muted/30">
          {isSuspended && (
            <div role="status" className="mb-3 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
              الحساب موقوف إدارياً. يمكنك إلغاء الحجز المؤكد إذا سمحت قواعد الإلغاء؛ بقية الإجراءات التشغيلية غير متاحة.
            </div>
          )}
          {showRejectConfirm ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-destructive">
                <AlertTriangle className="size-4" />
                تأكيد رفض طلب الحجز
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmReject}
                  disabled={isActioning}
                  className="flex-1 rounded-xl bg-destructive py-2.5 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-60"
                >
                  {isActioning ? <Loader2 className="me-1 inline size-3.5 animate-spin" /> : null}تأكيد الرفض
                </button>
                <button
                  onClick={() => setShowRejectConfirm(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold hover:bg-muted"
                >
                  تراجع
                </button>
              </div>
            </div>
          ) : showCancelConfirm ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-destructive">
                <AlertTriangle className="size-4" />
                تأكيد إلغاء الحجز
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmCancel}
                  disabled={isActioning}
                  className="flex-1 rounded-xl bg-destructive py-2.5 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-60"
                >
                  {isActioning ? <Loader2 className="me-1 inline size-3.5 animate-spin" /> : null}تأكيد الإلغاء
                </button>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold hover:bg-muted"
                >
                  تراجع
                </button>
              </div>
            </div>
          ) : booking.status === 'PENDING' && !isSuspended ? (
            <div className="flex gap-3">
              <button
                onClick={() => {
                  onAccept?.(booking.id)
                  onClose()
                }}
                disabled={isActioning}
                className="flex-1 rounded-2xl bg-success py-3 text-sm font-semibold text-success-foreground hover:bg-success/90 shadow-md disabled:opacity-60"
              >
                قبول الطلب
              </button>
              <button
                onClick={() => setShowRejectConfirm(true)}
                className="flex-1 rounded-2xl border border-destructive/30 bg-destructive/5 py-3 text-sm font-semibold text-destructive hover:bg-destructive/10"
              >
                رفض الطلب
              </button>
            </div>
          ) : booking.status === 'ACCEPTED' ? (
            <div className="flex gap-3">
              {!isSuspended && <button
                onClick={() => {
                  onComplete?.(booking.id)
                  onClose()
                }}
                disabled={isActioning}
                className="flex-1 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md disabled:opacity-60"
              >
                إكمال الطلب
              </button>}
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="flex-1 rounded-2xl border border-destructive/30 bg-destructive/5 py-3 text-sm font-semibold text-destructive hover:bg-destructive/10"
              >
                إلغاء الطلب
              </button>
            </div>
          ) : (
            <button
              onClick={onClose}
              className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              إغلاق النافذة
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
