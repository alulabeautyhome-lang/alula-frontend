
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react'
import { getArabicErrorMessage } from '@/lib/utils'
import { authService } from '@/lib/api/services/auth/auth.service'
import { HttpError } from '@/lib/api/http/http.error'
import { useAuth } from '@/lib/context/auth-context'
import { getAuthenticatedHomePath } from '@/lib/auth/auth-redirect'

export default function LoginPage() {
  const router = useRouter()
  const { login, user, isLoading: isAuthLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    if (!isAuthLoading && user) router.replace(getAuthenticatedHomePath(user))
  }, [isAuthLoading, router, user])

  const validate = () => {
    const errs: { email?: string; password?: string } = {}

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'أدخلي بريد إلكتروني صحيح'
    }

    if (!password || password.length < 8) {
      errs.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setLoading(true)
    setNeedsVerification(false)
    setResendMessage('')

    try {
      const response = await authService.login({
        email: email.trim(),
        password,
      })

      const { user } = response.data
      await login(user)

      router.replace(getAuthenticatedHomePath(user))
    } catch (error) {
      console.error('Login failed')

      if (error instanceof HttpError && error.status === 403 && error.code === 'EMAIL_NOT_VERIFIED') {
        setNeedsVerification(true)
        setErrors({ email: 'يحتاج بريدك الإلكتروني إلى التأكيد قبل تسجيل الدخول.' })
        return
      }

      setErrors({
        email: getArabicErrorMessage(error, 'البريد الإلكتروني أو كلمة المرور غير صحيحة'),
      })
    } finally {
      setLoading(false)
    }
  }

  if (isAuthLoading || user) {
    return <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">{isAuthLoading ? 'جارٍ التحقق من الجلسة…' : 'جارٍ تحويلك إلى الصفحة المناسبة…'}</div>
  }

  const handleResendVerification = async () => {
    setResending(true)
    setResendMessage('')
    try {
      await authService.resendEmailVerification(email.trim())
      setResendMessage('إذا كان الحساب بحاجة إلى تأكيد، فسنرسل رابطًا إلى البريد الإلكتروني.')
    } catch (error) {
      setResendMessage(error instanceof HttpError && error.status === 429
        ? 'تم طلب رابط مؤخرًا. يرجى الانتظار قليلًا قبل المحاولة مجددًا.'
        : 'تعذر إرسال الطلب الآن. يرجى المحاولة لاحقًا.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="relative min-h-[85vh] overflow-hidden">
      <div className="pointer-events-none absolute -top-32 end-0 size-[500px] rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 start-0 size-[400px] rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto flex min-h-[85vh] max-w-md flex-col justify-center px-5 py-16">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            العلا بيوتي هوم
          </span>

          <h1 className="mt-4 font-serif text-4xl font-bold">
            أهلاً بعودتك ✨
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            سجّلي دخولك للمتابعة
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
          <div className="space-y-4 rounded-3xl border border-border bg-card p-7 shadow-sm">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-foreground/80"
              >
                البريد الإلكتروني
              </label>

              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  dir="ltr"
                  autoComplete="email"
                  className={`w-full rounded-2xl border bg-background py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.email ? 'border-destructive' : 'border-border'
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
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-foreground/80"
                >
                  كلمة المرور
                </label>

                <button
                  type="button"
                  onClick={() => router.push('/forgot-password')}
                  className="text-xs font-medium text-primary underline-offset-2 hover:underline"
                >
                  نسيتِ كلمة المرور؟
                </button>
              </div>

              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="أدخلي كلمة المرور"
                  autoComplete="current-password"
                  className={`w-full rounded-2xl border bg-background py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.password ? 'border-destructive' : 'border-border'
                    }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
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
          </div>

          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="size-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V4l3 3-3 3V6a6 6 0 100 12v-2l3 3-3 3v-2a8 8 0 01-8-8z"
                  />
                </svg>

                جاري التحقق...
              </span>
            ) : (
              'تسجيل الدخول'
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex-1 border-t border-border" />
          <span className="text-xs text-muted-foreground">
            ليس لديكِ حساب؟
          </span>
          <div className="flex-1 border-t border-border" />
        </div>

        <button
          id="go-to-register"
          type="button"
          onClick={() => router.push('/register')}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/5 py-3.5 text-sm font-semibold text-primary transition-all hover:bg-primary/10"
        >
          <Sparkles className="size-4" />
          إنشاء حساب جديد
        </button>

        {needsVerification && (
          <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-center">
            <p className="text-sm text-foreground">أكّدي بريدك الإلكتروني قبل تسجيل الدخول.</p>
            <button type="button" onClick={handleResendVerification} disabled={resending} className="mt-2 text-sm font-semibold text-primary underline-offset-2 hover:underline disabled:opacity-60">
              {resending ? 'جارٍ الإرسال…' : 'إعادة إرسال رسالة التأكيد'}
            </button>
            {resendMessage && <p role="status" className="mt-2 text-xs text-muted-foreground">{resendMessage}</p>}
          </div>
        )}

        <button
          type="button"
          onClick={() => router.push('/')}
          className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowRight className="size-3.5" />
          العودة للصفحة الرئيسية
        </button>
      </div>
    </div>
  )
}
