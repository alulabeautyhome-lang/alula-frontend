'use client'

import React from 'react'
import { BookingStatus } from '@/lib/api/services/bookings/bookings.type'
import { BookingStatus as MockBookingStatus } from '@/lib/mock/types'
import { CheckCircle2, Clock, XCircle, AlertCircle, CheckCheck, ArchiveX } from 'lucide-react'

interface BookingStatusBadgeProps {
  status: BookingStatus | MockBookingStatus
  size?: 'sm' | 'md' | 'lg'
}

export function BookingStatusBadge({ status, size = 'md' }: BookingStatusBadgeProps) {
  const config: Record<
    BookingStatus,
    { label: string; bg: string; text: string; border: string; icon: React.FC<{ className?: string }> }
  > = {
    PENDING: {
      label: 'بانتظار الموافقة',
      bg: 'bg-amber-500/10',
      text: 'text-amber-700 dark:text-amber-400',
      border: 'border-amber-500/20',
      icon: Clock,
    },
    ACCEPTED: {
      label: 'مؤكد',
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-500/20',
      icon: CheckCircle2,
    },
    REJECTED: {
      label: 'مرفوض',
      bg: 'bg-rose-500/10',
      text: 'text-rose-700 dark:text-rose-400',
      border: 'border-rose-500/20',
      icon: XCircle,
    },
    CANCELLED: {
      label: 'ملغي',
      bg: 'bg-slate-500/10',
      text: 'text-slate-600 dark:text-slate-400',
      border: 'border-slate-500/20',
      icon: AlertCircle,
    },
    COMPLETED: {
      label: 'مكتمل',
      bg: 'bg-primary/10',
      text: 'text-primary',
      border: 'border-primary/20',
      icon: CheckCheck,
    },
    EXPIRED: {
      label: 'منتهي',
      bg: 'bg-gray-500/10',
      text: 'text-gray-600 dark:text-gray-400',
      border: 'border-gray-500/20',
      icon: ArchiveX,
    },
  }

  const normalizedStatus = (
    status === 'confirmed' ? 'ACCEPTED' : String(status).toUpperCase()
  ) as BookingStatus

  const current = config[normalizedStatus] || config.PENDING
  const Icon = current.icon

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm gap-2',
  }

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${current.bg} ${current.text} ${current.border} ${sizeClasses[size]}`}
    >
      <Icon className={size === 'sm' ? 'size-3' : size === 'lg' ? 'size-4' : 'size-3.5'} />
      <span>{current.label}</span>
    </span>
  )
}
