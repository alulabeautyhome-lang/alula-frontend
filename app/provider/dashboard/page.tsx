'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useAuth } from '@/lib/context/auth-context'
import {
  LayoutDashboard,
  CalendarDays,
  CalendarClock,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  Timer,
  Star,
  TrendingUp,
  Briefcase,
  AlertCircle,
  RefreshCw,
  CalendarCheck2,
} from 'lucide-react'
import { statsService } from '@/lib/api/services/stats/stats.service'
import type { ProviderDashboardStats } from '@/lib/api/services/stats/stats.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'

/* ── Stat Card ─────────────────────────────── */
interface StatCardProps {
  icon: React.ElementType
  label: string
  value: number | string
  accent: string   // bg + text color pair e.g. 'bg-info/5 text-info'
  border: string   // border color e.g. 'border-info/30'
  large?: boolean
}

function StatCard({ icon: Icon, label, value, accent, border, large }: StatCardProps) {
  return (
    <div className={`relative flex flex-col gap-3 overflow-hidden rounded-2xl border ${border} bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md`}>
      <div className={`inline-flex size-10 items-center justify-center rounded-xl ${accent} shrink-0`}>
        <Icon className="size-5" />
      </div>
      <div>
        <p className={`font-bold leading-none ${large ? 'text-4xl' : 'text-3xl'} text-foreground`}>
          {value}
        </p>
        <p className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

/* ── Skeleton ──────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="animate-pulse flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
      <div className="size-10 rounded-xl bg-muted" />
      <div className="space-y-2">
        <div className="h-8 w-16 rounded-lg bg-muted" />
        <div className="h-3 w-24 rounded bg-muted" />
      </div>
    </div>
  )
}

/* ── Section Header ────────────────────────── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-2xs font-bold tracking-[0.18em] text-primary/70 uppercase">
      {children}
    </p>
  )
}

/* ── Main Page ─────────────────────────────── */
export default function ProviderDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<ProviderDashboardStats | null>(null)
  const [loadingStats, setLoadingStats] = useState(true)
  const [statsError, setStatsError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setLoadingStats(true)
    setStatsError(null)
    try {
      const data = await statsService.getProviderDashboardStats()
      setStats(data)
    } catch (err) {
      setStatsError(getErrorMessage(err, 'تعذّر تحميل الإحصائيات'))
    } finally {
      setLoadingStats(false)
    }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  return (
    <div className="space-y-8 pb-20">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-2xs font-bold tracking-widest text-primary/80 uppercase">
            <LayoutDashboard className="size-3.5" />
            لوحة تحكم الخبيرة
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mt-1">
            أهلاً، {user?.name} 👋
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            إليك نظرة شاملة على نشاطك وحجوزاتك.
          </p>
        </div>
        <button
          onClick={fetchStats}
          disabled={loadingStats}
          className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${loadingStats ? 'animate-spin' : ''}`} />
          تحديث
        </button>
      </div>

      {/* ── Error ── */}
      {statsError && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="size-7 text-destructive" />
          <p className="text-sm font-medium text-destructive">{statsError}</p>
          <button
            onClick={fetchStats}
            className="flex items-center gap-2 rounded-full border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
          >
            <RefreshCw className="size-3.5" />
            إعادة المحاولة
          </button>
        </div>
      )}

      {loadingStats ? (
        <>
          {/* Skeleton hero row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
          {/* Skeleton bookings */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
          {/* Skeleton review */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </>
      ) : stats ? (
        <>
          {/* ── Group 1: Today & upcoming highlight ── */}
          <div>
            <SectionLabel>الحجوزات</SectionLabel>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <StatCard
                icon={CalendarDays}
                label="حجوزات اليوم"
                value={stats.todayBookings.toLocaleString('en-US')}
                accent="bg-primary/10 text-primary"
                border="border-primary/25"
                large
              />
              <StatCard
                icon={CalendarClock}
                label="الحجوزات القادمة"
                value={stats.upcomingBookings.toLocaleString('en-US')}
                accent="bg-info/5 text-info"
                border="border-info/30"
              />
              <StatCard
                icon={Clock}
                label="معلّقة بالموافقة"
                value={stats.pendingBookings.toLocaleString('en-US')}
                accent="bg-warning/5 text-warning"
                border="border-warning/30"
              />
              <StatCard
                icon={CalendarCheck2}
                label="مقبولة"
                value={stats.acceptedBookings.toLocaleString('en-US')}
                accent="bg-success/5 text-success"
                border="border-success/30"
              />
              <StatCard
                icon={CheckCircle2}
                label="مكتملة"
                value={stats.completedBookings.toLocaleString('en-US')}
                accent="bg-success/5 text-success"
                border="border-success/30"
              />
            </div>
          </div>

          {/* ── Group 2: Cancelled / Rejected / Expired ── */}
          <div>
            <SectionLabel>الحجوزات غير المكتملة</SectionLabel>
            <div className="grid grid-cols-3 gap-4">
              <StatCard
                icon={Ban}
                label="ملغاة"
                value={stats.cancelledBookings.toLocaleString('en-US')}
                accent="bg-destructive/5 text-destructive"
                border="border-destructive/30"
              />
              <StatCard
                icon={XCircle}
                label="مرفوضة"
                value={stats.rejectedBookings.toLocaleString('en-US')}
                accent="bg-destructive/5 text-destructive"
                border="border-destructive/30"
              />
              <StatCard
                icon={Timer}
                label="منتهية (منقضية)"
                value={stats.expiredBookings.toLocaleString('en-US')}
                accent="bg-muted text-muted-foreground"
                border="border-border"
              />
            </div>
          </div>

          {/* ── Group 3: Rating & Services ── */}
          <div>
            <SectionLabel>التقييمات والخدمات</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Big rating card */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-warning/30 bg-gradient-to-br from-warning/5 to-warning/5 p-5 shadow-sm col-span-1 sm:col-span-1">
                <div className="inline-flex size-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
                  <Star className="size-5 fill-rating" />
                </div>
                <div className="mt-3">
                  <p className="text-4xl font-bold text-foreground leading-none">
                    {stats.averageRating > 0
                      ? Number(stats.averageRating).toFixed(1)
                      : '—'}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-warning">من 5.0</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">متوسط التقييم</p>
                </div>
              </div>

              <StatCard
                icon={TrendingUp}
                label="إجمالي التقييمات"
                value={stats.reviews.toLocaleString('en-US')}
                accent="bg-warning/5 text-warning"
                border="border-warning/30"
              />

              <StatCard
                icon={Briefcase}
                label="الخدمات النشطة"
                value={stats.activeServices.toLocaleString('en-US')}
                accent="bg-info/5 text-info"
                border="border-info/30"
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
