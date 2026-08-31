'use client'

import { ArrowLeft, CalendarDays, ChevronLeft, CircleUserRound, MessageCircle, ShieldCheck, Sparkles, WalletCards } from 'lucide-react'
import { PageWrap } from '@/components/shared-components'

export default function AdminDashboardPage() {
  return (
    <PageWrap eyebrow="نظرة عامة على المنصة" title="لوحة الإدارة">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['إجمالي الحجوزات', '١٬٢٨٤', CalendarDays], 
          ['إيرادات المنصة', '١٨٢٬٤٠٠ ر.س', WalletCards], 
          ['الخبيرات النشطات', '١٢٠', CircleUserRound], 
          ['طلبات بانتظار المراجعة', '١٧', ShieldCheck]
        ].map(([label, value, Icon]) => (
          <div key={label as string} className="rounded-2xl border border-border bg-card p-5">
            <Icon className="size-5 text-primary" />
            <p className="mt-5 text-xs text-muted-foreground">{label as string}</p>
            <p className="mt-1 font-serif text-xl font-semibold sm:text-2xl">{value as string}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[26px] border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-semibold">الحجوزات خلال الشهر</h3>
              <p className="mt-1 text-xs text-muted-foreground">نمو مستمر في الطلبات</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">+١٨.٤٪</span>
          </div>
          <div className="mt-8 flex h-48 items-end gap-3 sm:gap-6">
            {['٣', '٥', '٤', '٧', '٦', '٨', '١٠', '٩', '١٢', '١١', '١٤', '١٦'].map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className={`w-full rounded-t-lg ${i > 8 ? 'bg-primary' : 'bg-primary/20'}`} style={{ height: `${Number(h) * 9}px` }} />
                <span className="text-[10px] text-muted-foreground">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[26px] border border-border bg-card p-6">
          <h3 className="font-serif text-xl font-semibold">يحتاج انتباهك</h3>
          <div className="mt-5 flex flex-col gap-3">
            {[
              ['طلبات انضمام جديدة', '١٢ طلباً', ShieldCheck], 
              ['خدمات مقترحة', '٥ خدمات', Sparkles], 
              ['رسائل العملاء', '٨ رسائل', MessageCircle]
            ].map(([label, value, Icon]) => (
              <button key={label as string} className="flex items-center gap-3 rounded-xl bg-muted p-4 text-start">
                <span className="grid size-9 place-items-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-4" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{label as string}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{value as string}</span>
                </span>
                <ChevronLeft className="size-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-[26px] border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-semibold">أحدث الحجوزات</h3>
          <button className="flex items-center gap-2 text-sm text-primary">
            عرض التقارير <ArrowLeft className="size-4" />
          </button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-start text-sm">
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr>
                <th className="pb-3 font-medium">العميلة</th>
                <th className="pb-3 font-medium">الخدمة</th>
                <th className="pb-3 font-medium">التاريخ</th>
                <th className="pb-3 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['ريم القحطاني', 'مكياج سهرة', '٢٨ نوفمبر', 'مؤكد'], 
                ['هند الزهراني', 'عناية بالبشرة', '٣٠ نوفمبر', 'بانتظار التأكيد'], 
                ['جود العتيبي', 'تصفيف شعر', '١ ديسمبر', 'مؤكد']
              ].map((row) => (
                <tr key={row[0]} className="border-b border-border last:border-0">
                  <td className="py-4 font-semibold">{row[0]}</td>
                  <td className="py-4 text-muted-foreground">{row[1]}</td>
                  <td className="py-4 text-muted-foreground">{row[2]}</td>
                  <td className="py-4">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] text-primary">{row[3]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrap>
  )
}
