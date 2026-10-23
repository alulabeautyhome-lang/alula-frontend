import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Search,
  CalendarCheck2,
  Send,
  ClipboardList,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Info,
  CheckCircle2,
  Clock,
  HeartHandshake,
} from 'lucide-react'
import { PageWrap } from '@/components/shared-components'

export const metadata: Metadata = {
  title: 'كيف تعمل المنصة؟ | العلا بيوتي هوم',
  description:
    'تعرفي على خطوات حجز خدمات التجميل والعناية المنزلية في العلا بكل سهولة ويسر من البداية وحتى اكتمال الخدمة.',
}

export default function HowItWorksPage() {
  const steps = [
    {
      stepNumber: '١',
      icon: Search,
      title: 'استعراض الخدمات والخبيرات',
      description:
        'تصفحي قائمة الخدمات المتنوعة (مكياج، عناية بالشعر، العناية بالبشرة والجسم، الحناء وغيرها) أو تصفحي ملفات خبيرات التجميل المعتمدات في العلا للاطلاع على تقييماتهن، ومناطق الخدمة المغطاة، وتفاصيل الأعمال السابقة.',
    },
    {
      stepNumber: '٢',
      icon: CalendarCheck2,
      title: 'اختيار الخدمة والموعد المناسب',
      description:
        'حددي الخدمة التي ترغبين في الحصول عليها مع الاطلاع على السعر والمدة التقديرية بدقة، ثم اختاري التاريخ وساعة الزيارة المنزلية المناسبة لك وفق المواعيد المتاحة لدى الخبيرة.',
    },
    {
      stepNumber: '٣',
      icon: Send,
      title: 'إرسال طلب الحجز',
      description:
        'أدخلي عنوانك في العلا وتفاصيل التواصل وأي ملاحظات خاصة، ثم أرسلي طلب الحجز مباشرة للخبيرة لاستلامه ومراجعته.',
    },
    {
      stepNumber: '٤',
      icon: ClipboardList,
      title: 'متابعة حالة الحجز وتأكيده',
      description:
        'تابعي حالة طلبك لحظة بلحظة عبر صفحة «حجوزاتي». فور قبول الخبيرة للموعد، ستتلقين تأكيد الحجز، وتصل الخبيرة إلى منزلك في الموعد المحدد لتقديم الخدمة.',
    },
  ]

  const tips = [
    {
      title: 'الدقة في تحديد الموقع',
      text: 'احرصي على كتابة العنوان بوضوح لضمان وصول الخبيرة في الوقت المحدد.',
    },
    {
      title: 'خيارات الدفع المعتمدة',
      text: 'يتم سداد قيمة الخدمة وفق الخيارات المعتمدة والمحددة عند تأكيد حجزك أو نقداً عند تقديم الخدمة المنزلية.',
    },
    {
      title: 'سياسة الإلغاء والتعديل',
      text: 'يمكنك إدارة حجزك أو إلغاؤه وفق الشروط المحددة قبل الموعد لإتاحة الفرصة للخبيرات لتنظيم أوقاتهن.',
    },
    {
      title: 'التقييم بعد الخدمة',
      text: 'مشاركتك لتقييمك الصادق بعد الانتهاء من الخدمة تساعدنا على الحفاظ على أعلى معايير الجودة وتدعم الخبيرات.',
    },
  ]

  return (
    <PageWrap eyebrow="دليل الاستخدام" title="كيف تعمل المنصة؟">
      <div className="mx-auto max-w-5xl space-y-12">
        {/* Intro Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <div className="pointer-events-none absolute -start-16 -top-16 size-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary">
              <Sparkles className="size-3.5" />
              <span>خطوات بسيطة وميسرة</span>
            </div>
            <h2 className="font-serif text-2xl font-bold leading-snug sm:text-3xl text-foreground">
              أربع خطوات تفصلكِ عن تجربة تجميل منزلية راقية
            </h2>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
              صممنا تجربة الحجز في «العلا بيوتي هوم» لتكون في غاية السلاسة والوضوح، مما يمنحك الراحة التامة في جدولة مواعيدك ومتابعتها باطمئنان.
            </p>
          </div>
        </div>

        {/* Steps Grid */}
        <div className="space-y-6">
          <div className="text-center sm:text-start">
            <p className="text-xs font-bold tracking-[0.16em] text-primary">رحلة الحجز</p>
            <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl text-foreground">
              مسار حجز خدمتك خطوة بخطوة
            </h3>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="relative flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-8"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <step.icon className="size-6" />
                    </div>
                    <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary font-serif text-lg font-bold text-foreground">
                      {step.stepNumber}
                    </span>
                  </div>

                  <h4 className="font-serif text-xl font-bold text-foreground">
                    {step.title}
                  </h4>

                  <p className="text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-primary pt-4 border-t border-border/60">
                  <CheckCircle2 className="size-4" />
                  <span>خطوة مؤكدة وسلسة</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Useful Information & Guidelines */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Info className="size-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-foreground">
                إرشادات ومعلومات تهمكِ
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                ملاحظات مهمة لضمان أفضل تجربة حجز وزيارة منزلية
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {tips.map((tip, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border/70 bg-background/50 p-5 space-y-2"
              >
                <h4 className="text-sm font-bold text-foreground">{tip.title}</h4>
                <p className="text-xs leading-6 text-muted-foreground">{tip.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA section */}
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8 text-center sm:p-12">
          <h3 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            ابدئي باختيار خدمتكِ الآن
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
            استعرضي قائمة الخدمات المنزلية المتوفرة واختاري الموعد الأنسب لكِ مع خبيرات العلا.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95"
            >
              <span>استعراض الخدمات</span>
              <ArrowRight className="size-4 rotate-180" />
            </Link>
            <Link
              href="/providers"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-all hover:bg-secondary active:scale-95"
            >
              <span>استكشاف الخبيرات</span>
            </Link>
          </div>
        </div>
      </div>
    </PageWrap>
  )
}
