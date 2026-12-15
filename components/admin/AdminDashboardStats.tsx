'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Users,
  UserCheck,
  Briefcase,
  MapPin,
  CalendarDays,
  Star,
  AlertCircle,
  RefreshCw,
  LayoutDashboard,
  TrendingUp,
} from 'lucide-react'
import { statsService } from '@/lib/api/services/stats/stats.service'
import type { AdminDashboardStats } from '@/lib/api/services/stats/stats.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'

interface MetricCardProps {
  icon: React.ElementType
  label: string
  value: number
  accent: string
  border: string
}

function MetricCard({ icon: Icon, label, value, accent, border }: MetricCardProps) {
  return (
    <div className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border ${border} bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}>
      <div className={`inline-flex size-11 items-center justify-center rounded-xl ${accent}`}>
        <Icon className="size-5" />
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight text-foreground leading-none">
          {value.toLocaleString('en-US')}
        </p>
        <p className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

function BookingRow({ label, value, accent, pct }: { label: string; value: number; accent: string; pct: number }) {
  return (
    <div className="flex items-center gap-4">
      <p className="w-36 shrink-0 text-xs font-medium text-muted-foreground text-end">{label}</p>
      <div className="flex-1 overflow-hidden rounded-full bg-muted h-2">
        <div
          className={`h-2 rounded-full transition-all duration-700 ${accent}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <p className="w-10 shrink-0 text-sm font-bold text-foreground text-start">
        {value.toLocaleString('en-US')}
      </p>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 text-2xs font-bold tracking-[0.18em] text-primary/70 uppercase">
      {children}
    </p>
  )
}

function Skeleton() {
  return (
    <div className="space-y-6 mb-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="size-11 rounded-xl bg-muted" />
            <div className="space-y-2">
              <div className="h-8 w-16 rounded-lg bg-muted" />
              <div className="h-3 w-20 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
      <div className="animate-pulse rounded-2xl border border-border bg-card p-6 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-3 w-32 rounded bg-muted" />
            <div className="flex-1 h-2 rounded-full bg-muted" />
            <div className="h-4 w-8 rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="animate-pulse flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="size-11 rounded-xl bg-muted" />
            <div className="h-8 w-16 rounded-lg bg-muted" />
            <div className="h-3 w-24 rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdminDashboardStats() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await statsService.getAdminDashboardStats()
      setStats(data)
    } catch (err) {
      setError(getErrorMessage(err, 'تعذر تحميل الاحصائيات'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  if (loading) return <Skeleton />

  if (error) {
    return (
      <div className="mb-8 flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <AlertCircle className="size-8 text-destructive" />
        <p className="text-sm font-medium text-destructive">{error}</p>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 rounded-full border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
        >
          <RefreshCw className="size-3.5" />
          اعادة المحاولة
        </button>
      </div>
    )
  }

  if (!stats) return null

  const maxBooking = Math.max(stats.bookings, 1)

  return (
    <div className="mb-10 space-y-8">

      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-2xs font-bold tracking-widest text-primary/80 uppercase">
            <LayoutDashboard className="size-3.5" />
            لوحة التحكم
          </span>
          <h1 className="font-serif text-3xl font-bold text-foreground mt-0.5">
            مرحبا بك في لوحة الادارة
          </h1>
          <p className="text-xs text-muted-foreground mt-1">نظرة شاملة على اداء المنصة</p>
        </div>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground shadow-sm hover:bg-muted transition-colors"
        >
          <RefreshCw className="size-3.5" />
          تحديث
        </button>
      </div>

      <div>
        <SectionLabel>نظرة عامة على المنصة</SectionLabel>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            icon={UserCheck}
            label="خبيرة مسجلة"
            value={stats.providers}
            accent="bg-primary/10 text-primary"
            border="border-primary/20"
          />
          <MetricCard
            icon={Users}
            label="عميلة مسجلة"
            value={stats.customers}
            accent="bg-info/10 text-info"
            border="border-info/30"
          />
          <MetricCard
            icon={Briefcase}
            label="خدمة متاحة"
            value={stats.services}
            accent="bg-success/10 text-success"
            border="border-success/30"
          />
          <MetricCard
            icon={MapPin}
            label="مدينة مدعومة"
            value={stats.cities}
            accent="bg-destructive/10 text-destructive"
            border="border-destructive/30"
          />
        </div>
      </div>

      <div>
        <SectionLabel>الحجوزات</SectionLabel>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-end justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="inline-flex size-11 items-center justify-center rounded-xl bg-info/10 text-info">
                <CalendarDays className="size-5" />
              </div>
              <div>
                <p className="text-3xl font-bold text-foreground leading-none">
                  {stats.bookings.toLocaleString('en-US')}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">اجمالي الحجوزات</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-warning/80 inline-block" />
                معلقة
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-success/80 inline-block" />
                مكتملة
              </span>
            </div>
          </div>
          <div className="space-y-4">
            <BookingRow label="اجمالي الحجوزات" value={stats.bookings} accent="bg-info/80" pct={100} />
            <BookingRow
              label="الحجوزات المعلقة"
              value={stats.pendingBookings}
              accent="bg-warning/80"
              pct={stats.bookings > 0 ? (stats.pendingBookings / maxBooking) * 100 : 0}
            />
            <BookingRow
              label="الحجوزات المكتملة"
              value={stats.completedBookings}
              accent="bg-success/80"
              pct={stats.bookings > 0 ? (stats.completedBookings / maxBooking) * 100 : 0}
            />
          </div>
        </div>
      </div>

      <div>
        <SectionLabel>التقييمات</SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-warning/30 bg-gradient-to-br from-warning/5 via-warning/5 to-warning/5 p-6 shadow-sm">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-warning/10 text-warning">
              <Star className="size-5 fill-rating" />
            </div>
            <div className="mt-4">
              <p className="text-4xl font-bold text-foreground leading-none">
                {stats.reviews.toLocaleString('en-US')}
              </p>
              <p className="mt-1.5 text-xs font-medium text-warning">اجمالي التقييمات</p>
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-warning/30 bg-card p-6 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-warning/10 text-warning">
              <TrendingUp className="size-5" />
            </div>
            <div className="mt-4">
              <p className="text-4xl font-bold text-foreground leading-none">
                {stats.pendingReviews.toLocaleString('en-US')}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">تقييمات بانتظار المراجعة</p>
              {stats.reviews > 0 && (
                <div className="mt-3">
                  <div className="flex justify-between text-2xs text-muted-foreground mb-1">
                    <span>0</span>
                    <span>{stats.reviews.toLocaleString('en-US')}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-1.5 rounded-full bg-warning/80 transition-all duration-700"
                      style={{ width: `${Math.min((stats.pendingReviews / stats.reviews) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
