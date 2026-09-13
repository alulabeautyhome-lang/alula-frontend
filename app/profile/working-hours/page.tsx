'use client'

import { Clock, CalendarDays } from 'lucide-react'

export default function WorkingHoursPage() {
  const schedule = [
    { day: 'الأحد', hours: '04:00 م - 11:00 م', status: 'متاح' },
    { day: 'الإثنين', hours: '04:00 م - 11:00 م', status: 'متاح' },
    { day: 'الثلاثاء', hours: '04:00 م - 11:00 م', status: 'متاح' },
    { day: 'الأربعاء', hours: '04:00 م - 11:00 م', status: 'متاح' },
    { day: 'الخميس', hours: '02:00 م - 12:00 منتصف الليل', status: 'متاح' },
    { day: 'الجمعة', hours: '04:00 م - 12:00 منتصف الليل', status: 'متاح' },
    { day: 'السبت', hours: 'عطلة أسبوعية', status: 'مغلق' },
  ]

  return (
    <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
        <div>
          <h3 className="font-serif text-lg font-semibold">أوقات وساعات العمل</h3>
          <p className="text-xs text-muted-foreground mt-0.5">جدول التوفر الأسبوعي لاستقبال المواعيد والحجوزات</p>
        </div>
        <Clock className="size-5 text-primary" />
      </div>

      <div className="space-y-3">
        {schedule.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-2xl border border-border/80 bg-background/50 p-4 transition-colors hover:border-primary/30">
            <span className="font-medium text-sm text-foreground flex items-center gap-2">
              <CalendarDays className="size-4 text-primary" />
              {item.day}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground font-medium">{item.hours}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                item.status === 'متاح' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted text-muted-foreground'
              }`}>
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
