'use client'

import React, { useState } from 'react'
import { Booking } from '@/lib/mock/types'
import { BookingStatusBadge } from './BookingStatusBadge'
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Phone,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  User,
  ShieldCheck,
} from 'lucide-react'

interface BookingDetailsModalProps {
  booking: Booking | null
  onClose: () => void
  onAccept: (bookingId: string) => void
  onReject: (bookingId: string, reason?: string) => void
}

export function BookingDetailsModal({
  booking,
  onClose,
  onAccept,
  onReject,
}: BookingDetailsModalProps) {
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  if (!booking) return null

  const paymentLabels: Record<string, string> = {
    cash: 'دفع نقدي عند الوصول',
    card: 'بطاقة مدى / ائتمان',
    apple_pay: 'Apple Pay',
    stc_pay: 'STC Pay',
  }

  const paymentStatusLabels: Record<string, { label: string; color: string }> = {
    paid: { label: 'مدفوع إلكترونياً', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    pending: { label: 'بانتظار التحصيل', color: 'text-amber-600 bg-amber-50 border-amber-200' },
    cash_on_delivery: { label: 'دفع عند الحضور', color: 'text-blue-600 bg-blue-50 border-blue-200' },
  }

  const handleConfirmReject = () => {
    onReject(booking.id, rejectReason || 'تم الرفض لعدم التوفر')
    setShowRejectConfirm(false)
    setRejectReason('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-5 bg-muted/30">
          <div>
            <span className="text-xs font-semibold text-primary">{booking.bookingNumber}</span>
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
              <span className="font-medium text-foreground">{booking.customerName}</span>
              <a
                href={`tel:${booking.customerPhone}`}
                className="inline-flex items-center gap-1 text-xs text-primary font-semibold hover:underline"
              >
                <Phone className="size-3.5" />
                {booking.customerPhone}
              </a>
            </div>
          </div>

          {/* Service Details */}
          <div className="rounded-2xl border border-border p-4 space-y-3">
            <h4 className="font-semibold text-xs text-muted-foreground tracking-wider uppercase">
              الخدمة المطلوبة
            </h4>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-foreground text-base">{booking.serviceName}</p>
                <p className="text-xs text-muted-foreground">القسم: {booking.categoryName}</p>
              </div>
              <p className="font-serif text-xl font-bold text-primary">{booking.price} ر.س</p>
            </div>
          </div>

          {/* Date & Time & Location */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border p-3.5 space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5 text-primary" />
                تاريخ الموعد
              </span>
              <p className="font-semibold text-xs">{booking.date}</p>
            </div>

            <div className="rounded-2xl border border-border p-3.5 space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="size-3.5 text-primary" />
                الوقت المحدد
              </span>
              <p className="font-semibold text-xs">{booking.time}</p>
            </div>
          </div>

          {/* Location */}
          <div className="rounded-2xl border border-border p-4 space-y-2">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <MapPin className="size-4 text-primary" />
              موقع تقديم الخدمة (منزل العميلة)
            </span>
            <p className="font-medium text-xs text-foreground">{booking.area}، {booking.city}</p>
            {booking.detailedAddress && (
              <p className="text-xs text-muted-foreground rounded-xl bg-muted/60 p-2.5">
                {booking.detailedAddress}
              </p>
            )}
          </div>

          {/* Payment Info */}
          <div className="rounded-2xl border border-border p-4 space-y-2">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <CreditCard className="size-4 text-primary" />
              طريقة وحالة الدفع
            </span>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">{paymentLabels[booking.paymentMethod] || booking.paymentMethod}</span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                  paymentStatusLabels[booking.paymentStatus]?.color || 'bg-muted text-muted-foreground'
                }`}
              >
                {paymentStatusLabels[booking.paymentStatus]?.label || booking.paymentStatus}
              </span>
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 space-y-1">
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">ملاحظات العميلة:</span>
              <p className="text-xs text-amber-900 dark:text-amber-200">{booking.notes}</p>
            </div>
          )}

          {booking.rejectionReason && (
            <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-4 space-y-1">
              <span className="text-xs font-semibold text-rose-800 dark:text-rose-300">سبب الرفض:</span>
              <p className="text-xs text-rose-900 dark:text-rose-200">{booking.rejectionReason}</p>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="border-t border-border p-5 bg-muted/30">
          {showRejectConfirm ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-600">
                <AlertTriangle className="size-4" />
                تأكيد رفض طلب الحجز
              </div>
              <input
                type="text"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="سبب الرفض (اختياري)..."
                className="w-full rounded-xl border border-border px-3.5 py-2.5 text-xs focus:border-rose-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmReject}
                  className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  تأكيد الرفض
                </button>
                <button
                  onClick={() => setShowRejectConfirm(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold hover:bg-muted"
                >
                  تراجع
                </button>
              </div>
            </div>
          ) : booking.status === 'pending' ? (
            <div className="flex gap-3">
              <button
                onClick={() => {
                  onAccept(booking.id)
                  onClose()
                }}
                className="flex-1 rounded-2xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 shadow-md"
              >
                قبول الطلب
              </button>
              <button
                onClick={() => setShowRejectConfirm(true)}
                className="flex-1 rounded-2xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 py-3 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-100"
              >
                رفض الطلب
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
