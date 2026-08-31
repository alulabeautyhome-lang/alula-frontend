'use client'

import { useState } from 'react'
import { CalendarDays, Check, ChevronLeft, CircleUserRound, Clock3, MapPin, Sparkles, Star, WalletCards } from 'lucide-react'
import { bookings } from '@/lib/data'
import { PageWrap } from '@/components/shared-components'

export default function ProviderDashboardPage() {
  const [toast, setToast] = useState('')
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }

  return (
    <>
      <PageWrap eyebrow="مساحة الخبيرة" title="أهلاً سارة">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-primary p-6 text-primary-foreground">
          <div>
            <p className="text-sm text-primary-foreground/70">الخميس، ٢٨ نوفمبر ٢٠٢٤</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold">لديكِ ٣ حجوزات اليوم</h2>
          </div>
          <button onClick={() => notify('تم فتح تقويم الحجوزات')} className="rounded-full bg-background px-4 py-2.5 text-sm font-semibold text-primary">
            عرض التقويم
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ['الحجوزات النشطة', '١٢', CalendarDays], 
            ['الدخل هذا الشهر', '٤٬٨٥٠ ر.س', WalletCards], 
            ['متوسط التقييم', '٤.٩', Star], 
            ['زمن الاستجابة', '١٥ دقيقة', Clock3]
          ].map(([label, value, Icon]) => (
            <div key={label as string} className="rounded-2xl border border-border bg-card p-5">
              <Icon className="size-5 text-primary" />
              <p className="mt-5 text-xs text-muted-foreground">{label as string}</p>
              <p className="mt-1 font-serif text-2xl font-semibold">{value as string}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[26px] border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold">آخر الحجوزات</h3>
              <button className="text-sm text-primary">عرض الكل</button>
            </div>
            <div className="mt-5 flex flex-col gap-4">
              {bookings.map((b, i) => (
                <div key={b.service} className="flex items-center gap-3 border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="grid size-10 place-items-center rounded-xl bg-secondary text-xs font-semibold text-primary">
                    {i === 0 ? 'م' : 'ن'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{b.service}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{b.date} • {b.time}</p>
                  </div>
                  <span className="rounded-full bg-secondary px-2 py-1 text-[10px] text-primary">{b.status}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[26px] border border-border bg-card p-5">
            <h3 className="font-serif text-xl font-semibold">إعدادات سريعة</h3>
            <div className="mt-5 flex flex-col gap-3">
              {[
                ['خدماتي وأسعاري', Sparkles], 
                ['المناطق التي أخدمها', MapPin], 
                ['ساعات العمل', Clock3], 
                ['الملف الشخصي', CircleUserRound]
              ].map(([label, Icon]) => (
                <button onClick={() => notify(`تم فتح ${label as string}`)} key={label as string} className="flex items-center justify-between rounded-xl bg-muted px-4 py-3 text-sm">
                  <span className="flex items-center gap-3"><Icon className="size-4 text-primary" />{label as string}</span>
                  <ChevronLeft className="size-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </PageWrap>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground px-5 py-3 text-sm text-background shadow-xl">
          <Check className="size-4 text-primary" />{toast}
        </div>
      )}
    </>
  )
}
