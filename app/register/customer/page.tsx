'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User2,
} from 'lucide-react'
import { authService } from '@/lib/api/services/auth/auth.service'
import { getArabicErrorMessage } from '@/lib/utils'
import { getPasswordPolicyError } from '@/lib/auth/password-policy'
import { useAuth } from '@/lib/context/auth-context'
import { getAuthenticatedHomePath } from '@/lib/auth/auth-redirect'

interface FormData {
  name: string
  phone: string
  email: string
  password: string
  confirmPassword: string
  agreeTerms: boolean
}

type FieldError = Partial<Record<keyof FormData, string>>

export default function CustomerRegisterPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  const [form, setForm] = useState<FormData>({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  })

  const [errors, setErrors] = useState<FieldError>({})

  useEffect(() => {
    if (!isAuthLoading && user) router.replace(getAuthenticatedHomePath(user))
  }, [isAuthLoading, router, user])

  const validate = (): boolean => {
    const errs: FieldError = {}

    if (form.name.trim().split(/\s+/u).filter(Boolean).length < 2) {
      errs.name = 'أدخلي الاسم من مقطعين على الأقل'
    }

    if (form.phone.trim() && !/^05\d{8}$/.test(form.phone.trim())) {
      errs.phone = 'أدخلي رقم جوال سعودي صحيح (05XXXXXXXX)'
    }

    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = 'أدخلي بريد إلكتروني صحيح'
    }

    const passwordError = getPasswordPolicyError(form.password)
    if (passwordError) errs.password = passwordError

    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'كلمتا المرور غير متطابقتين'
    }

    if (!form.agreeTerms) {
      errs.agreeTerms = 'يجب الموافقة على الشروط والأحكام'
    }

    setErrors(errs)

    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setServerError('')

    if (!validate()) {
      return
    }

    setLoading(true)

    try {
      await authService.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null
      })

      setSubmitted(true)
    } catch (error) {
      console.error('Customer registration failed:', error)

      setServerError(getArabicErrorMessage(error, 'حدث خطأ أثناء إنشاء الحساب'))
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    setResendMessage('')
    try {
      await authService.resendEmailVerification(form.email.trim())
      setResendMessage('إذا كان الحساب بحاجة إلى تأكيد، فسنرسل رابطًا إلى البريد الإلكتروني.')
    } catch (error) {
      setResendMessage((error as { status?: number }).status === 429
        ? 'تم طلب رابط مؤخرًا. يرجى الانتظار قليلًا قبل المحاولة مجددًا.'
        : 'تعذر إرسال الطلب الآن. يرجى المحاولة لاحقًا.')
    } finally {
      setResending(false)
    }
  }

  if (isAuthLoading || user) {
    return <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">{isAuthLoading ? 'جارٍ التحقق من الجلسة…' : 'جارٍ تحويلك إلى الصفحة المناسبة…'}</div>
  }

  if (submitted) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-5 py-20">
        <div className="w-full max-w-sm text-center">
          <div className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-primary to-primary/70 shadow-xl shadow-primary/30">
            <CheckCircle2
              className="size-12 text-primary-foreground"
              strokeWidth={1.8}
            />
          </div>

          <h1 className="mt-6 font-serif text-3xl font-bold">
            تحققي من بريدك الإلكتروني
          </h1>

          <p className="mt-3 text-sm text-muted-foreground">
            تم إنشاء الحساب. إذا لم تصلك رسالة تأكيد إلى <span dir="ltr" className="font-medium">{form.email}</span>، استخدمي إعادة الإرسال. أكّدي بريدك قبل تسجيل الدخول.
          </p>

          <button disabled={resending} onClick={handleResend} className="mt-5 w-full rounded-2xl border border-primary/30 bg-primary/5 py-3 text-sm font-semibold text-primary disabled:opacity-60">
            {resending ? 'جارٍ الإرسال…' : 'إعادة إرسال رسالة التأكيد'}
          </button>
          {resendMessage && <p role="status" className="mt-3 text-xs text-muted-foreground">{resendMessage}</p>}

          <button
            onClick={() => router.push('/login')}
            className="mt-8 w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
          >
            تسجيل الدخول بعد التأكيد
          </button>

          <button
            onClick={() => router.push('/services')}
            className="mt-3 w-full rounded-2xl border border-border py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            العودة إلى الصفحة الرئيسية
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 end-0 size-80 rounded-full bg-primary/6 blur-3xl" />

      <div className="mx-auto max-w-lg px-5 py-14 lg:py-20">
        <button
          onClick={() => router.push('/register')}
          className="mb-8 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowRight className="size-4" />
          العودة لاختيار نوع الحساب
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
          <User2 className="size-3.5" />
          تسجيل عميلة
        </span>

        <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
          إنشاء حسابك
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          انضمي وابدئي رحلتك في الجمال المنزلي بالعلا
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-9 space-y-4"
          noValidate
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
              الاسم الكامل
            </label>

            <div className="relative">
              <User2 className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                id="customer-name"
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="مثال: سارة الجهني"
                className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors ${errors.name ? 'border-destructive' : 'border-border'
                  }`}
              />
            </div>

            {errors.name && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
              رقم الجوال <span className="text-muted-foreground font-normal">(اختياري)</span>
            </label>

            <div className="relative">
              <Phone className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                id="customer-phone"
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                placeholder="05XXXXXXXX"
                dir="ltr"
                className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors ${errors.phone ? 'border-destructive' : 'border-border'
                  }`}
              />
            </div>

            {errors.phone && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
              البريد الإلكتروني
            </label>

            <div className="relative">
              <Mail className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                id="customer-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="example@email.com"
                dir="ltr"
                className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors ${errors.email ? 'border-destructive' : 'border-border'
                  }`}
              />
            </div>

            {errors.email && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
              كلمة المرور
            </label>

            <div className="relative">
              <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                id="customer-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                placeholder="٨ أحرف على الأقل"
                className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors ${errors.password ? 'border-destructive' : 'border-border'
                  }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
              تأكيد كلمة المرور
            </label>

            <div className="relative">
              <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                id="customer-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    confirmPassword: e.target.value,
                  }))
                }
                placeholder="أعيدي كتابة كلمة المرور"
                className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors ${errors.confirmPassword
                  ? 'border-destructive'
                  : 'border-border'
                  }`}
              />

              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showConfirm ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div>
            <label
              className={`flex cursor-pointer items-start gap-2.5 ${errors.agreeTerms ? 'text-destructive' : ''
                }`}
            >
              <div
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    agreeTerms: !f.agreeTerms,
                  }))
                }
                className={`mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border-2 transition-colors ${form.agreeTerms
                  ? 'border-primary bg-primary'
                  : 'border-border bg-card'
                  }`}
              >
                {form.agreeTerms && (
                  <Check
                    className="size-3 text-primary-foreground"
                    strokeWidth={3}
                  />
                )}
              </div>

              <span className="text-xs leading-5 text-muted-foreground">
                أوافق على{' '}
                <Link href="/terms" onClick={(event) => event.stopPropagation()} className="font-semibold text-primary underline-offset-2 hover:underline">
                  شروط الاستخدام
                </Link>{' '}
                و{' '}
                <Link href="/privacy" onClick={(event) => event.stopPropagation()} className="font-semibold text-primary underline-offset-2 hover:underline">
                  سياسة الخصوصية
                </Link>
              </span>
            </label>

            {errors.agreeTerms && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.agreeTerms}
              </p>
            )}
          </div>

          {serverError && (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {serverError}
            </div>
          )}

          <button
            id="customer-submit"
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
          </button>

          <p className="text-center text-xs text-muted-foreground">
            لديكِ حساب؟{' '}
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="font-semibold text-primary hover:underline"
            >
              تسجيل الدخول
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
