'use client'

import React from 'react'
import { CalendarDays, Clock3, CheckCircle2, CheckCheck, WalletCards, TrendingUp } from 'lucide-react'

interface StatsCardProps {
  pendingCount: number
  upcomingCount: number
  confirmedCount: number
  completedCount: number
  totalEarnings: number
}

export function ProviderStatsCard({
  pendingCount,
  upcomingCount,
  confirmedCount,
  completedCount,
  totalEarnings,
}: StatsCardProps) {
  const stats = [
    {
      title: 'الحجوزات الجديدة',
      value: pendingCount,
      subtitle: 'بانتظار موافقتك',
      icon: Clock3,
      tone: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    },
    {
      title: 'الحجوزات القادمة',
      value: upcomingCount,
      subtitle: 'مجدولة قريباً',
      icon: CalendarDays,
      tone: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    },
    {
      title: 'الحجوزات المؤكدة',
      value: confirmedCount,
      subtitle: 'تم اعتماد الموعد',
      icon: CheckCircle2,
      tone: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    },
    {
      title: 'الحجوزات المكتملة',
      value: completedCount,
      subtitle: 'تم تقديم الخدمة بنجاح',
      icon: CheckCheck,
      tone: 'bg-primary/10 text-primary border-primary/20',
    },
  ]

  return (
    <div className="space-y-4">
      {/* Primary Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/15">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium text-primary-foreground">
            <TrendingUp className="size-3.5" />
            ملخص الأداء هذا الشهر
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold">
            مجموع الإيرادات: {totalEarnings.toLocaleString()} ر.س
          </h2>
          <p className="mt-1 text-xs text-primary-foreground/80">
            من إجمالي {completedCount + confirmedCount} حجز منفذ ومؤكد في العلا
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-primary-foreground/20 backdrop-blur-xs">
            <WalletCards className="size-6 text-primary-foreground" />
          </div>
        </div>
      </div>

      {/* Grid of 4 Stats */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon
          return (
            <div
              key={i}
              className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">{s.title}</span>
                <div className={`grid size-9 place-items-center rounded-2xl border ${s.tone}`}>
                  <Icon className="size-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="font-serif text-3xl font-bold text-foreground">{s.value}</span>
                <p className="mt-1 text-[11px] text-muted-foreground">{s.subtitle}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
