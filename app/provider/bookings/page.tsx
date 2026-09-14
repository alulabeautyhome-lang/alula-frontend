'use client'

import React, { useState } from 'react'
import { useProviderStore } from '@/lib/providers/provider-context'
import { BookingCard } from '@/components/provider/BookingCard'
import { BookingDetailsModal } from '@/components/provider/BookingDetailsModal'
import { EmptyState } from '@/components/provider/UIStateWrapper'
import { Booking, BookingStatus } from '@/lib/mock/types'
import { Search, Filter, Calendar, CheckCircle2 } from 'lucide-react'

export default function ProviderBookingsPage() {
  const { bookings, acceptBooking, rejectBooking } = useProviderStore()
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  const filterTabs: { id: string; label: string; count: number }[] = [
    { id: 'all', label: 'كافة الحجوزات', count: bookings.length },
    { id: 'pending', label: 'بانتظار الموافقة', count: bookings.filter(b => b.status === 'pending').length },
    { id: 'confirmed', label: 'مؤكد', count: bookings.filter(b => b.status === 'confirmed').length },
    { id: 'completed', label: 'مكتمل', count: bookings.filter(b => b.status === 'completed').length },
    { id: 'rejected', label: 'مرفوض', count: bookings.filter(b => b.status === 'rejected').length },
    { id: 'cancelled', label: 'ملغي', count: bookings.filter(b => b.status === 'cancelled').length },
  ]

  const filteredBookings = bookings.filter(b => {
    const matchesFilter = activeFilter === 'all' ? true : b.status === activeFilter
    const matchesSearch =
      b.customerName.includes(searchQuery) ||
      b.bookingNumber.includes(searchQuery) ||
      b.serviceName.includes(searchQuery)
    return matchesFilter && matchesSearch
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">إدارة الحجوزات والطلبات</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            تابعي واستجيبي لطلبات العميلة في العلا بسهولة
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="بحث باسم العميلة أو رقم الحجز..."
            className="w-full rounded-2xl border border-border bg-card py-2.5 ps-10 pe-4 text-xs focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-border pb-3 scrollbar-none">
        {filterTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`flex items-center gap-2 shrink-0 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeFilter === tab.id
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-card border border-border text-muted-foreground hover:border-primary/40'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                activeFilter === tab.id
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List / Grid */}
      {filteredBookings.length === 0 ? (
        <EmptyState
          title="لا توجد حجوزات متطابقة"
          description="لم نجد أي طلب حجز في التبويب أو معايير البحث المحددة حالياً."
          actionLabel="عرض كل الحجوزات"
          onAction={() => {
            setActiveFilter('all')
            setSearchQuery('')
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBookings.map(b => (
            <BookingCard
              key={b.id}
              booking={b}
              onViewDetails={item => setSelectedBooking(item)}
              onAccept={id => acceptBooking(id)}
              onReject={id => setSelectedBooking(b)}
            />
          ))}
        </div>
      )}

      {/* Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={id => acceptBooking(id)}
        onReject={(id, reason) => rejectBooking(id, reason)}
      />
    </div>
  )
}
