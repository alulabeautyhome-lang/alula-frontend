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
      bg: 'bg-warning/10',
      text: 'text-warning',
      border: 'border-warning/20',
      icon: Clock,
    },
    ACCEPTED: {
      label: 'مؤكد',
      bg: 'bg-success/10',
      text: 'text-success',
      border: 'border-success/20',
      icon: CheckCircle2,
    },
    REJECTED: {
      label: 'مرفوض',
      bg: 'bg-destructive/10',
      text: 'text-destructive',
      border: 'border-destructive/20',
      icon: XCircle,
    },
    CANCELLED: {
      label: 'ملغي',
      bg: 'bg-muted-foreground/10',
      text: 'text-muted-foreground',
      border: 'border-border',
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
      bg: 'bg-muted-foreground/10',
      text: 'text-muted-foreground',
      border: 'border-border',
      icon: ArchiveX,
    },
  }

  const normalizedStatus = (
    status === 'confirmed' ? 'ACCEPTED' : String(status).toUpperCase()
  ) as BookingStatus

  const current = config[normalizedStatus] || config.PENDING
  const Icon = current.icon

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-2xs gap-1',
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
