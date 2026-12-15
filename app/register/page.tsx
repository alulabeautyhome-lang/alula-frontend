'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CheckCircle2, ChevronLeft, Sparkles, User2, Users } from 'lucide-react'
import { useAuth } from '@/lib/context/auth-context'
import { getAuthenticatedHomePath } from '@/lib/auth/auth-redirect'

export default function RegisterPage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && user) router.replace(getAuthenticatedHomePath(user))
  }, [isLoading, router, user])

  if (isLoading || user) {
    return <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">{isLoading ? 'جارٍ التحقق من الجلسة…' : 'جارٍ تحويلك إلى الصفحة المناسبة…'}</div>
  }

  return (
    <div className="relative min-h-[80vh] overflow-hidden">
      {/* Background decorative blobs */}
      <div className="pointer-events-none absolute -top-32 end-0 size-[500px] rounded-full bg-primary/6 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 start-0 size-[400px] rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto flex min-h-[80vh] max-w-5xl flex-col items-center justify-center px-5 py-16 lg:px-10">

        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            انضمي إلى العلا بيوتي هوم
          </span>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
            أهلاً بك في منصتنا
          </h1>
          <p className="mt-3 text-base text-muted-foreground max-w-md mx-auto">
            أخبرينا عن نفسك — هل أنتِ تبحثين عن خدمات جمال في منزلك، أم خبيرة تودّين تقديم خدماتك؟
          </p>
        </div>

        {/* Account Type Cards */}
        <div className="mt-12 grid w-full max-w-3xl gap-5 sm:grid-cols-2">

          {/* Customer Card */}
          <button
            id="register-as-customer"
            onClick={() => router.push('/register/customer')}
            className="group relative flex flex-col items-start gap-5 overflow-hidden rounded-3xl border-2 border-border bg-card p-8 text-start shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
          >
            {/* Background glow on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 transition-all duration-500 group-hover:from-primary/5 group-hover:to-primary/0" />

            <div className="relative grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <User2 className="size-8" />
            </div>

            <div className="relative">
              <h2 className="font-serif text-2xl font-bold">عميلة</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                أبحث عن خدمات تجميل في منزلي — مكياج، شعر، عناية، وأكثر.
              </p>

              <ul className="mt-5 space-y-2">
                {[
                  'حجز فوري مع خبيرات موثوقات',
                  'متابعة الحجوزات والمواعيد',
                  'دفع آمن بطرق متعددة',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-auto flex w-full items-center justify-between">
              <span className="text-sm font-semibold text-primary">التسجيل كعميلة</span>
              <ChevronLeft className="size-5 text-primary transition-transform duration-300 group-hover:-translate-x-1" />
            </div>
          </button>

          {/* Provider Card */}
          <button
            id="register-as-provider"
            onClick={() => router.push('/register/provider')}
            className="group relative flex flex-col items-start gap-5 overflow-hidden rounded-3xl border-2 border-border bg-card p-8 text-start shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
          >
            {/* Ribbon */}
            <div className="absolute end-0 top-0 overflow-hidden rounded-bl-2xl rounded-tr-3xl bg-primary px-3 py-1 text-2xs font-bold text-primary-foreground">
              انضمي كخبيرة
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 transition-all duration-500 group-hover:from-primary/5 group-hover:to-primary/0" />

            <div className="relative grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <Users className="size-8" />
            </div>

            <div className="relative">
              <h2 className="font-serif text-2xl font-bold">خبيرة تجميل</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                لديّ خبرة في التجميل وأريد تقديم خدماتي للعميلات في العلا.
              </p>

              <ul className="mt-5 space-y-2">
                {[
                  'استقبال حجوزات من العميلات',
                  'إدارة جدولك وأوقاتك بسهولة',
                  'دعم التسويق والظهور الرقمي',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-auto flex w-full items-center justify-between">
              <span className="text-sm font-semibold text-primary">التسجيل كخبيرة</span>
              <ChevronLeft className="size-5 text-primary transition-transform duration-300 group-hover:-translate-x-1" />
            </div>
          </button>
        </div>

        {/* Already have account */}
        <p className="mt-10 text-sm text-muted-foreground">
          لديكِ حساب بالفعل؟{' '}
          <button
            onClick={() => router.push('/login')}
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            تسجيل الدخول
          </button>
        </p>
      </div>
    </div>
  )
}
