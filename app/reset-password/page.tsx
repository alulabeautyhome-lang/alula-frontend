'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle, Eye, EyeOff, Lock, LockKeyhole } from 'lucide-react'
import { authService } from '@/lib/api/services/auth/auth.service'
import { getArabicErrorMessage } from '@/lib/utils'
import { getPasswordPolicyError } from '@/lib/auth/password-policy'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string; general?: string }>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const validate = () => {
    const errs: typeof errors = {}
    const passwordError = getPasswordPolicyError(newPassword)
    if (passwordError) errs.newPassword = passwordError
    if (newPassword !== confirmPassword) {
      errs.confirmPassword = 'كلمتا المرور غير متطابقتين'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    if (!token) {
      setErrors({ general: 'رابط إعادة التعيين غير صالح أو منتهي الصلاحية' })
      return
    }

    setLoading(true)
    try {
      await authService.resetPassword({ token, newPassword })
      setSuccess(true)
    } catch (err) {
      setErrors({ general: getArabicErrorMessage(err, 'حدث خطأ، يرجى المحاولة مرة أخرى') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 py-14 lg:px-10">
      <div className="w-full max-w-md rounded-[32px] border border-border bg-card p-8 shadow-xl">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          {success ? (
            <CheckCircle className="size-8 text-primary" />
          ) : (
            <LockKeyhole className="size-8 text-primary" />
          )}
        </div>

        {success ? (
          <>
            <h1 className="text-center font-serif text-2xl font-bold">تم التغيير! ✨</h1>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              تم تعيين كلمة المرور الجديدة بنجاح. يمكنكِ الآن تسجيل الدخول.
            </p>
            <button
              id="go-to-login"
              type="button"
              onClick={() => router.push('/login')}
              className="mt-8 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
            >
              تسجيل الدخول
            </button>
          </>
        ) : (
          <>
            <h1 className="text-center font-serif text-2xl font-bold">كلمة مرور جديدة</h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              الرجاء إدخال كلمة المرور الجديدة وتأكيدها.
            </p>

            {errors.general && (
              <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
                {errors.general}
              </p>
            )}

            <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
              <div className="space-y-2">
                <label htmlFor="new-password" className="text-sm font-medium">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="new-password"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={`w-full rounded-xl border bg-background py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${
                      errors.newPassword ? 'border-destructive' : 'border-border'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(v => !v)}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-destructive">{errors.newPassword}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="confirm-password" className="text-sm font-medium">
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={`w-full rounded-xl border bg-background py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${
                      errors.confirmPassword ? 'border-destructive' : 'border-border'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(v => !v)}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive">{errors.confirmPassword}</p>
                )}
              </div>

              <button
                id="reset-password-submit"
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V4l3 3-3 3V6a6 6 0 100 12v-2l3 3-3 3v-2a8 8 0 01-8-8z" />
                    </svg>
                    جاري الحفظ...
                  </span>
                ) : (
                  'حفظ التغييرات'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[75vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  )
}
