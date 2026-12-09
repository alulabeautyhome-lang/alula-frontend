'use client'

import React, { useState } from 'react'
import { Booking, WorkingDayConfig } from '@/lib/mock/types'
import { BookingStatusBadge } from './BookingStatusBadge'
import {
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronLeft,
  Clock,
  MapPin,
  User,
  Plus,
  Ban,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

interface ProviderCalendarProps {
  bookings: Booking[]
  workingHours: WorkingDayConfig[]
  onSelectBooking?: (booking: Booking) => void
}

export function ProviderCalendar({
  bookings,
  workingHours,
  onSelectBooking,
}: ProviderCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 8, 15)) // Sept 15, 2026 default demo date
  const [blockedSlots, setBlockedSlots] = useState<Record<string, string[]>>({
    '2026-09-15': ['12:00', '13:00'],
  })

  // Days of week in Arabic starting Sunday — full names for desktop, abbreviated for mobile
  const daysOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
  const daysOfWeekShort = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت']
  const monthsArabic = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ]

  const year = selectedDate.getFullYear()
  const month = selectedDate.getMonth()

  // Navigation helpers
  const handlePrevMonth = () => {
    setSelectedDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setSelectedDate(new Date(year, month + 1, 1))
  }

  // Days count in selected month
  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const formattedSelectedDate = `${selectedDate.getFullYear()}-${String(
    selectedDate.getMonth() + 1
  ).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`

  const isOffDay = (dateObj: Date) => {
    const dayIdx = dateObj.getDay()
    const config = workingHours.find(w => w.dayIndex === dayIdx)
    return config ? !config.isWorking : false
  }

  const getBookingsForDate = (dateObj: Date) => {
    const dayNum = dateObj.getDate()
    // Match date string like "١٥ سبتمبر" or "غداً، ١٥ سبتمبر"
    return bookings.filter(
      b => b.date.includes(`${dayNum}`) || b.date.includes(`${String(dayNum).padStart(2, '0')}`)
    )
  }

  const toggleBlockSlot = (time: string) => {
    setBlockedSlots(prev => {
      const current = prev[formattedSelectedDate] || []
      const exists = current.includes(time)
      const updated = exists ? current.filter(t => t !== time) : [...current, time]
      return { ...prev, [formattedSelectedDate]: updated }
    })
  }

  const dayBookings = getBookingsForDate(selectedDate)
  const isSelectedDayOff = isOffDay(selectedDate)

  // Time slots for day view (9 AM to 9 PM)
  const timeSlots = [
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
    '21:00',
  ]

  return (
    <div className="space-y-6">
      {/* Legend Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-card p-4 text-xs shadow-sm">
        <span className="font-bold text-foreground flex items-center gap-1.5">
          <CalendarIcon className="size-4 text-primary" />
          دليل حالات الجدول:
        </span>
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-success/20 border border-success" />
            <span className="text-muted-foreground">متاح للطلب</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-info/20 border border-info" />
            <span className="text-muted-foreground">حجز مؤكد</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-warning/20 border border-warning" />
            <span className="text-muted-foreground">طلب بانتظار الموافقة</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-destructive/20 border border-destructive" />
            <span className="text-muted-foreground">مشغول / محجوز</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-muted-foreground/40" />
            <span className="text-muted-foreground">إجازة أسبوعية</span>
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Month Grid */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          {/* Month Header Nav */}
          <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
            <h3 className="font-serif text-xl font-bold">
              {monthsArabic[month]} {year}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevMonth}
                className="rounded-xl border border-border p-2 hover:bg-muted transition-colors"
                aria-label="الشهر السابق"
              >
                <ChevronRight className="size-4" />
              </button>
              <button
                onClick={() => setSelectedDate(new Date())}
                className="rounded-xl bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80"
              >
                اليوم
              </button>
              <button
                onClick={handleNextMonth}
                className="rounded-xl border border-border p-2 hover:bg-muted transition-colors"
                aria-label="الشهر التالي"
              >
                <ChevronLeft className="size-4" />
              </button>
            </div>
          </div>

          {/* Days of week header — full names on sm+, abbreviated on mobile */}
          <div className="grid grid-cols-7 gap-1 text-center font-semibold text-muted-foreground pb-2">
            {daysOfWeek.map((d, i) => (
              <div key={d} className="py-1 overflow-hidden">
                <span className="hidden sm:inline text-xs">{d}</span>
                <span className="sm:hidden text-2xs">{daysOfWeekShort[i]}</span>
              </div>
            ))}
          </div>

          {/* Days Cells */}
          <div className="grid grid-cols-7 gap-1.5 text-xs">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="h-14 sm:h-16 rounded-2xl bg-muted/20" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNumber = i + 1
              const dateObj = new Date(year, month, dayNumber)
              const isSelected = dateObj.toDateString() === selectedDate.toDateString()
              const isOff = isOffDay(dateObj)
              const dateBookings = getBookingsForDate(dateObj)
              const hasPending = dateBookings.some(b => b.status === 'pending')
              const hasConfirmed = dateBookings.some(b => b.status === 'confirmed')

              return (
                <button
                  key={dayNumber}
                  onClick={() => setSelectedDate(dateObj)}
                  className={`relative flex flex-col justify-between h-14 sm:h-16 p-2 rounded-2xl border text-start transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/10 ring-2 ring-primary/30 font-bold'
                      : isOff
                      ? 'border-border bg-muted/50 text-muted-foreground/60'
                      : 'border-border hover:border-primary/40 bg-card'
                  }`}
                >
                  <span className="text-xs font-semibold">{dayNumber}</span>

                  <div className="flex flex-wrap gap-1 mt-auto">
                    {isOff ? (
                      <span className="hidden sm:inline text-2xs font-bold text-muted-foreground">إجازة</span>
                    ) : (
                      <>
                        {hasPending && (
                          <span className="size-2 rounded-full bg-warning animate-pulse" title="طلب بانتظار الموافقة" />
                        )}
                        {hasConfirmed && (
                          <span className="size-2 rounded-full bg-info" title="حجز مؤكد" />
                        )}
                        {dateBookings.length === 0 && !isOff && (
                          <span className="size-1.5 rounded-full bg-success/80" title="متاح" />
                        )}
                      </>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected Day Schedule View */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div className="border-b border-border pb-4">
            <span className="text-xs font-semibold text-primary">تفاصيل جدول اليوم</span>
            <h4 className="font-serif text-lg font-bold text-foreground">
              {daysOfWeek[selectedDate.getDay()]}، {selectedDate.getDate()} {monthsArabic[month]} {year}
            </h4>
            {isSelectedDayOff && (
              <p className="mt-1 text-xs text-destructive font-semibold flex items-center gap-1">
                <Ban className="size-3.5" />
                هذا اليوم محدد كإجازة أسبوعية في إعداداتك
              </p>
            )}
          </div>

          {/* Bookings on this day */}
          <div>
            <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
              حجوزات هذا اليوم ({dayBookings.length})
            </h5>
            {dayBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                لا توجد حجوزات مجدولة لهذا اليوم
              </div>
            ) : (
              <div className="space-y-3">
                {dayBookings.map(b => (
                  <div
                    key={b.id}
                    onClick={() => onSelectBooking?.(b)}
                    className="cursor-pointer rounded-2xl border border-border bg-muted/30 p-3.5 space-y-2 hover:border-primary/50 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground text-xs">{b.serviceName}</span>
                      <BookingStatusBadge status={b.status} size="sm" />
                    </div>
                    <div className="flex items-center justify-between text-2xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="size-3 text-primary" />
                        {b.customerName}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-primary">
                        <Clock className="size-3" />
                        {b.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Time Slot Availability Picker */}
          <div>
            <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
              إدارة أوقات التوفر والتعطيل المؤقت
            </h5>
            <p className="text-2xs text-muted-foreground mb-3">
              اضغطي على أي فترة زمنية لتعطيلها مؤقتاً في هذا اليوم.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {timeSlots.map(time => {
                const isBlocked = (blockedSlots[formattedSelectedDate] || []).includes(time)
                const isBooked = dayBookings.some(b => b.time.includes(time) || time.startsWith(b.time.slice(0, 2)))

                return (
                  <button
                    key={time}
                    disabled={isSelectedDayOff || isBooked}
                    onClick={() => toggleBlockSlot(time)}
                    className={`rounded-xl border py-2 px-2 text-center text-xs font-medium transition-all ${
                      isBooked
                        ? 'border-info/40 bg-info/10 text-info font-bold cursor-not-allowed'
                        : isBlocked
                        ? 'border-destructive/40 bg-destructive/10 text-destructive line-through'
                        : isSelectedDayOff
                        ? 'border-border bg-muted text-muted-foreground opacity-50 cursor-not-allowed'
                        : 'border-border bg-card hover:border-primary/50 text-foreground'
                    }`}
                  >
                    {time}
                    {isBooked ? ' (محجوز)' : isBlocked ? ' (معطل)' : ''}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
