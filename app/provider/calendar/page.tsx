'use client'

import React, { useState } from 'react'
import { useProviderStore } from '@/lib/providers/provider-context'
import { ProviderCalendar } from '@/components/provider/ProviderCalendar'
import { BookingDetailsModal } from '@/components/provider/BookingDetailsModal'
import { Booking } from '@/lib/mock/types'

export default function ProviderCalendarPage() {
  const { bookings, workingHours, acceptBooking, rejectBooking } = useProviderStore()
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-border/80 pb-6">
        <h1 className="font-serif text-3xl font-bold text-foreground">التقويم والمواعيد</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          عرض الأيام المتاحة، الحجوزات المجدولة، وتحديد الساعات المعطلة مؤقتاً في العلا
        </p>
      </div>

      <ProviderCalendar
        bookings={bookings}
        workingHours={workingHours}
        onSelectBooking={b => setSelectedBooking(b)}
      />

      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={id => acceptBooking(id)}
        onReject={(id, reason) => rejectBooking(id, reason)}
      />
    </div>
  )
}
