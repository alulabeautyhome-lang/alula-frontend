'use client'

import React, { useState, useEffect } from 'react'
import { BookingCard } from '@/components/provider/BookingCard'
import { BookingDetailsModal } from '@/components/provider/BookingDetailsModal'
import { EmptyState } from '@/components/provider/UIStateWrapper'
import { Booking, BookingStatus } from '@/lib/api/services/bookings/bookings.type'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'
import { getErrorMessage } from '@/lib/utils'
import { Search, Loader2, AlertCircle, X } from 'lucide-react'

export default function ProviderBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  
  const fetchBookings = async () => {
    try {
      setLoading(true)
      const res = await bookingsService.getProviderBookings()
      setBookings(res.bookings || [])
    } catch (error) {
      console.error('Failed to fetch bookings', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleAccept = async (id: string) => {
    try {
      setActionError(null)
      await bookingsService.acceptBooking(id)
      fetchBookings()
    } catch (error) {
      console.error('Failed to accept booking', error)
      setActionError(getErrorMessage(error, 'تعذر قبول الحجز، يرجى المحاولة مرة أخرى'))
    }
  }

  const handleReject = async (id: string) => {
    try {
      setActionError(null)
      await bookingsService.rejectBooking(id)
      fetchBookings()
    } catch (error) {
      console.error('Failed to reject booking', error)
      setActionError(getErrorMessage(error, 'تعذر رفض الحجز، يرجى المحاولة مرة أخرى'))
    }
  }

  const handleCancel = async (id: string) => {
    try {
      setActionError(null)
      await bookingsService.cancelBooking(id)
      fetchBookings()
    } catch (error) {
      console.error('Failed to cancel booking', error)
      setActionError(getErrorMessage(error, 'تعذر إلغاء الحجز، يرجى المحاولة مرة أخرى'))
    }
  }

  const handleComplete = async (id: string) => {
    try {
      setActionError(null)
      await bookingsService.completeBooking(id)
      fetchBookings()
    } catch (error) {
      console.error('Failed to complete booking', error)
      setActionError(getErrorMessage(error, 'تعذر إكمال الحجز، يرجى المحاولة مرة أخرى'))
    }
  }

  const filterTabs: { id: string; label: string; count: number }[] = [
    { id: 'ALL', label: 'كافة الحجوزات', count: bookings.length },
    { id: 'PENDING', label: 'بانتظار الموافقة', count: bookings.filter(b => b.status === 'PENDING').length },
    { id: 'ACCEPTED', label: 'مؤكد', count: bookings.filter(b => b.status === 'ACCEPTED').length },
    { id: 'COMPLETED', label: 'مكتمل', count: bookings.filter(b => b.status === 'COMPLETED').length },
    { id: 'REJECTED', label: 'مرفوض', count: bookings.filter(b => b.status === 'REJECTED').length },
    { id: 'CANCELLED', label: 'ملغي', count: bookings.filter(b => b.status === 'CANCELLED').length },
  ]

  const filteredBookings = bookings.filter(b => {
    const matchesFilter = activeFilter === 'ALL' ? true : b.status === activeFilter
    const matchesSearch =
      (b.customer?.name || '').includes(searchQuery) ||
      b.id.includes(searchQuery) ||
      (b.providerService?.service?.name || '').includes(searchQuery)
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

      {/* Action Error Alert */}
      {actionError && (
        <div className="flex items-center justify-between rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-xs font-semibold text-destructive animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="rounded-full p-1 hover:bg-destructive/10 transition-colors"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Bookings List / Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">جاري تحميل الحجوزات...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="لا توجد حجوزات متطابقة"
          description="لم نجد أي طلب حجز في التبويب أو معايير البحث المحددة حالياً."
          actionLabel="عرض كل الحجوزات"
          onAction={() => {
            setActiveFilter('ALL')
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
              onAccept={handleAccept}
              onReject={handleReject}
              onCancel={handleCancel}
              onComplete={handleComplete}
            />
          ))}
        </div>
      )}

      {/* Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={handleAccept}
        onReject={handleReject}
        onCancel={handleCancel}
        onComplete={handleComplete}
      />
    </div>
  )
}
