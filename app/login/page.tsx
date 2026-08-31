'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs: { email?: string; password?: string } = {}
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'أدخلي بريد إلكتروني صحيح'
    if (!password || password.length < 6) errs.password = 'أدخلي كلمة المرور'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      router.push('/')
    }, 1200)
  }

  return (
    <div className="relative min-h-[85vh] overflow-hidden">
      <div className="pointer-events-none absolute -top-32 end-0 size-[500px] rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 start-0 size-[400px] rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto flex min-h-[85vh] max-w-md flex-col justify-center px-5 py-16">

        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            العلا بيوتي هوم
          </span>
          <h1 className="mt-4 font-serif text-4xl font-bold">أهلاً بعودتك ✨</h1>
          <p className="mt-2 text-sm text-muted-foreground">سجّلي دخولك للمتابعة</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
          <div className="rounded-3xl border border-border bg-card p-7 shadow-sm space-y-4">

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-foreground/80">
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
                  className={`w-full rounded-2xl border bg-background py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground transition-colors focus:outline-none focus:border-primary ${
                    errors.email ? 'border-destructive' : 'border-border'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-destructive">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold text-foreground/80">
                  كلمة المرور
                </label>
                <button type="button" className="text-xs font-medium text-primary hover:underline underline-offset-2">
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
                  className={`w-full rounded-2xl border bg-background py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground transition-colors focus:outline-none focus:border-primary ${
                    errors.password ? 'border-destructive' : 'border-border'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-destructive">{errors.password}</p>}
            </div>

          </div>

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V4l3 3-3 3V6a6 6 0 100 12v-2l3 3-3 3v-2a8 8 0 01-8-8z" />
                </svg>
                جاري التحقق...
              </span>
            ) : 'تسجيل الدخول'}
          </button>
        </form>

        {/* Divider */}
        <div className="mt-6 flex items-center gap-3">
          <div className="flex-1 border-t border-border" />
          <span className="text-xs text-muted-foreground">ليس لديكِ حساب؟</span>
          <div className="flex-1 border-t border-border" />
        </div>

        {/* Register */}
        <button
          id="go-to-register"
          type="button"
          onClick={() => router.push('/register')}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/5 py-3.5 text-sm font-semibold text-primary transition-all hover:bg-primary/10"
        >
          <Sparkles className="size-4" />
          إنشاء حساب جديد
        </button>

        {/* Back */}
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
