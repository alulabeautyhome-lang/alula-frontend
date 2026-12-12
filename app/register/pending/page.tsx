'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, Home, Mail, Phone, Sparkles } from 'lucide-react'
import { useAuth } from '@/lib/context/auth-context'

const REVIEW_STEPS = [
  {
    icon: '📋',
    title: 'مراجعة البيانات',
    desc: 'يراجع الفريق معلوماتك الشخصية والمهنية',
    time: 'خلال ٢٤ ساعة',
  },
  {
    icon: '🖼️',
    title: 'تقييم ملف الأعمال',
    desc: 'يتحقق الفريق من جودة صور أعمالك وشهاداتك',
    time: 'خلال ٤٨ ساعة',
  },
  {
    icon: '✅',
    title: 'القرار النهائي',
    desc: 'ستصلك رسالة بالقبول أو بطلب تعديل المعلومات',
    time: 'خلال ٣ أيام',
  },
]

export default function PendingPage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!user) router.replace('/login')
    else if (user.role?.toUpperCase() !== 'PROVIDER') router.replace('/')
    else if (user.providerStatus?.toUpperCase() === 'APPROVED') router.replace('/provider/dashboard')
    else if (['REJECTED', 'SUSPENDED'].includes(user.providerStatus?.toUpperCase() ?? '')) router.replace('/provider/profile')
  }, [user, isLoading, router])

  if (isLoading || !user || user.role?.toUpperCase() !== 'PROVIDER' || user.providerStatus?.toUpperCase() !== 'PENDING') {
    return <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">جارٍ التحقق من حالة طلبك…</div>
  }

  return (
    <div className="relative min-h-[80vh] overflow-hidden">
      {/* Background */}
      <div className="pointer-events-none absolute -top-20 start-1/2 size-[600px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto flex min-h-[80vh] max-w-2xl flex-col items-center justify-center px-5 py-20 text-center">

        {/* Icon */}
        <div className="relative">
          <div className="grid size-28 place-items-center rounded-full bg-gradient-to-br from-secondary to-secondary/60 shadow-xl">
            <Clock className="size-14 text-primary" strokeWidth={1.5} />
          </div>
          {/* Pulse rings */}
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/10" style={{ animationDuration: '2s' }} />
          <div className="absolute -inset-2 animate-ping rounded-full bg-primary/5" style={{ animationDuration: '3s' }} />
        </div>

        {/* Header */}
        <div className="mt-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            تم استلام طلبك بنجاح
          </span>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
            طلبك قيد المراجعة
          </h1>
          <p className="mt-4 max-w-md mx-auto text-sm leading-7 text-muted-foreground">
            شكراً لتسجيلك في العلا بيوتي هوم. يقوم فريقنا حالياً بمراجعة طلبك للتأكد من مطابقة معاييرنا،
            وسيتم إشعارك فور اتخاذ القرار.
          </p>
        </div>

        {/* Review Steps */}
        <div className="mt-12 w-full max-w-md">
          <p className="mb-5 text-xs font-bold tracking-widest text-muted-foreground uppercase">مراحل المراجعة</p>
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute start-5 top-5 h-[calc(100%-2.5rem)] w-px bg-border" />

            <div className="space-y-6">
              {REVIEW_STEPS.map((s, i) => (
                <div key={i} className="relative flex items-start gap-4 text-start">
                  {/* Step circle */}
                  <div className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 text-base shadow-sm ${
                    i === 0
                      ? 'border-primary bg-primary/10 animate-pulse'
                      : 'border-border bg-card'
                  }`}>
                    {s.icon}
                  </div>

                  <div className="flex-1 rounded-2xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold">{s.title}</p>
                      <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-2xs font-medium text-muted-foreground">
                        {s.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact & Note */}
        <div className="mt-10 w-full max-w-sm rounded-3xl border border-primary/20 bg-primary/5 p-6 text-start">
          <p className="text-xs font-bold text-primary">📬 كيف ستصلك النتيجة؟</p>
          <div className="mt-3 space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="size-3.5 text-primary" />
              <span>بريد إلكتروني على الإيميل المسجّل</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="size-3.5 text-primary" />
              <span>رسالة SMS على رقم جوالك</span>
            </div>
          </div>
          <p className="mt-3 text-2xs text-muted-foreground/70 leading-4">
            إذا لم تصلك رسالة خلال ٣ أيام تواصلي معنا عبر واتساب.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-10 flex w-full max-w-sm flex-col gap-3">
          <button
            id="pending-go-home"
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
          >
            <Home className="size-4" />
            العودة للصفحة الرئيسية
          </button>
          <button
            onClick={() => router.push('/services')}
            className="rounded-2xl border border-border py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            تصفحي خدمات المنصة
          </button>
        </div>

      </div>
    </div>
  )
}
