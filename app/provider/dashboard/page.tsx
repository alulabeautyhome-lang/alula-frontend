'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProviderStore } from '@/lib/providers/provider-context'
import { ProviderStatsCard } from '@/components/provider/ProviderStatsCard'
import { BookingCard } from '@/components/provider/BookingCard'
import { BookingDetailsModal } from '@/components/provider/BookingDetailsModal'
import { EmptyState } from '@/components/provider/UIStateWrapper'
import { Booking } from '@/lib/mock/types'
import {
  CalendarDays,
  Calendar,
  Sparkles,
  UserCheck,
  ChevronLeft,
  Star,
  Clock,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react'

export default function ProviderDashboardPage() {
  const router = useRouter()
  const { provider, bookings, acceptBooking, rejectBooking } = useProviderStore()
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  // Redirect if provider status is pending
  if (provider.status === 'pending') {
    router.push('/provider/pending')
  }

  // Calculate summary numbers
  const pendingBookings = bookings.filter(b => b.status === 'pending')
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed')
  const completedBookings = bookings.filter(b => b.status === 'completed')
  const upcomingBookings = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed')

  const totalEarnings = [...confirmedBookings, ...completedBookings].reduce(
    (sum, b) => sum + b.price,
    0
  )

  const quickActions = [
    { label: 'عرض كافة الحجوزات', href: '/provider/bookings', icon: CalendarDays, color: 'bg-primary/10 text-primary' },
    { label: 'فتح تقويم المواعيد', href: '/provider/calendar', icon: Calendar, color: 'bg-blue-500/10 text-blue-600' },
    { label: 'إدارة الخدمات والأسعار', href: '/provider/services', icon: Sparkles, color: 'bg-amber-500/10 text-amber-600' },
    { label: 'تعديل الملف الشخصي', href: '/provider/profile', icon: UserCheck, color: 'bg-emerald-500/10 text-emerald-600' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <span className="text-xs font-bold text-primary tracking-widest uppercase">
            مساحة خبيرة العلا
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mt-1">
            أهلاً بعودتك، {provider.name} 👋
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            لديك {pendingBookings.length} طلب حجد جديد بانتظار الموافقة في العلا
          </p>
        </div>

        <button
          onClick={() => router.push('/provider/calendar')}
          className="inline-flex items-center gap-2 rounded-2xl bg-secondary px-5 py-3 text-xs font-bold text-secondary-foreground hover:bg-secondary/80 transition-colors shadow-xs"
        >
          <Calendar className="size-4 text-primary" />
          <span>فتح الجدول والتقويم</span>
        </button>
      </div>

      {/* Stats Summary Cards */}
      <ProviderStatsCard
        pendingCount={pendingBookings.length}
        upcomingCount={upcomingBookings.length}
        confirmedCount={confirmedBookings.length}
        completedCount={completedBookings.length}
        totalEarnings={totalEarnings}
      />

      {/* Main Grid: Upcoming Bookings & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Bookings Column */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-2xl font-bold text-foreground">الحجوزات الجديدة والقادمة</h3>
            <button
              onClick={() => router.push('/provider/bookings')}
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              عرض الكل ({bookings.length})
              <ChevronLeft className="size-4" />
            </button>
          </div>

          {upcomingBookings.length === 0 ? (
            <EmptyState
              title="لا توجد حجوزات قادمة حالياً"
              description="عندما تطلب إحدى العميلات في العلا إحدى خدماتك، ستظهر طلبات الحجز هنا مباشرة."
              actionLabel="تصفح قائمة الخدمات"
              onAction={() => router.push('/provider/services')}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {upcomingBookings.slice(0, 4).map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onViewDetails={b => setSelectedBooking(b)}
                  onAccept={id => acceptBooking(id)}
                  onReject={id => setSelectedBooking(booking)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Column: Quick Actions & Profile Summary */}
        <div className="space-y-6">
          {/* Quick Actions Shortcuts */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-xl font-bold text-foreground">الإجراءات السريعة</h3>
            <div className="space-y-2.5">
              {quickActions.map(act => {
                const Icon = act.icon
                return (
                  <button
                    key={act.label}
                    onClick={() => router.push(act.href)}
                    className="w-full flex items-center justify-between rounded-2xl border border-border bg-card p-3.5 text-start transition-all hover:border-primary/50 hover:bg-secondary/40"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`grid size-9 place-items-center rounded-xl ${act.color}`}>
                        <Icon className="size-4" />
                      </div>
                      <span className="text-xs font-bold text-foreground">{act.label}</span>
                    </div>
                    <ArrowUpRight className="size-4 text-muted-foreground" />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Quick Rating & Quality Card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase">تقييم العميلات</span>
              <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                <span>{provider.rating} / 5.0</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-6">
              حصلت على {provider.reviewsCount} تقييم ممتاز من عميلات العلا. حافظي على الالتزام بالوقت والمظهر الاحترافي لرفع تقييمك.
            </p>
          </div>
        </div>
      </div>

      {/* Booking Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={id => acceptBooking(id)}
        onReject={(id, reason) => rejectBooking(id, reason)}
      />
    </div>
  )
}
