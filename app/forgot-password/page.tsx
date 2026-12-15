'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle, KeyRound, Mail } from 'lucide-react'
import { authService } from '@/lib/api/services/auth/auth.service'
import { getArabicErrorMessage } from '@/lib/utils'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('أدخلي بريداً إلكترونياً صحيحاً')
      return
    }

    setLoading(true)
    try {
      await authService.forgotPassword({ email: email.trim() })
      setSent(true)
    } catch (err) {
      setError(getArabicErrorMessage(err, 'حدث خطأ، يرجى المحاولة مرة أخرى'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 py-14 lg:px-10">
      <div className="w-full max-w-md rounded-[32px] border border-border bg-card p-8 shadow-xl">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          {sent ? (
            <CheckCircle className="size-8 text-primary" />
          ) : (
            <KeyRound className="size-8 text-primary" />
          )}
        </div>

        {sent ? (
          <>
            <h1 className="text-center font-serif text-2xl font-bold">تم الإرسال! ✨</h1>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              أرسلنا رابط إعادة تعيين كلمة المرور إلى{' '}
              <span className="font-semibold text-foreground">{email}</span>
              . تحققي من بريدك الوارد.
            </p>

            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <ArrowRight className="size-4" />
                العودة لتسجيل الدخول
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-center font-serif text-2xl font-bold">نسيتِ كلمة المرور؟</h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              أدخلي بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
              <div className="space-y-2">
                <label htmlFor="forgot-email" className="text-sm font-medium">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@domain.com"
                    dir="ltr"
                    autoComplete="email"
                    className={`w-full rounded-xl border bg-background py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${
                      error ? 'border-destructive' : 'border-border'
                    }`}
                  />
                </div>
                {error && (
                  <p className="text-xs text-destructive">{error}</p>
                )}
              </div>

              <button
                id="forgot-password-submit"
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V4l3 3-3 3V6a6 6 0 100 12v-2l3 3-3 3v-2a8 8 0 01-8-8z" />
                    </svg>
                    جاري الإرسال...
                  </span>
                ) : (
                  'إرسال رابط الاستعادة'
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <ArrowRight className="size-4" />
                العودة لتسجيل الدخول
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
