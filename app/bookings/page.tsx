'use client'

import { CalendarDays, Clock3 } from 'lucide-react'
import { bookings } from '@/lib/data'
import { PageWrap } from '@/components/shared-components'

export default function BookingsPage() {
  return (
    <PageWrap eyebrow="مساحتك الخاصة" title="حجوزاتي">
      <div className="flex gap-2 border-b border-border pb-3">
        <button className="border-b-2 border-primary px-3 pb-3 text-sm font-semibold text-primary">القادمة (٢)</button>
        <button className="px-3 pb-3 text-sm text-muted-foreground">السابقة</button>
      </div>
      <div className="mt-6 grid max-w-3xl gap-4">
        {bookings.map((b) => (
          <div key={b.service} className="flex flex-col gap-5 rounded-[24px] border border-border bg-card p-5 sm:flex-row sm:items-center">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
              <CalendarDays className="size-6" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-serif text-lg font-semibold">{b.service}</h3>
                <span className={`rounded-full px-2.5 py-1 text-[11px] ${b.tone === 'success' ? 'bg-primary/10 text-primary' : 'bg-secondary text-primary'}`}>
                  {b.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">مع {b.provider}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{b.date}</span>
                <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" />{b.time}</span>
              </div>
            </div>
            <button className="rounded-full border border-border px-4 py-2 text-xs font-semibold">التفاصيل</button>
          </div>
        ))}
      </div>
    </PageWrap>
  )
}
