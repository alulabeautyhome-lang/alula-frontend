'use client'

import Link from 'next/link'
import { ArrowRight, KeyRound } from 'lucide-react'

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 py-14 lg:px-10">
      <div className="w-full max-w-md rounded-[32px] border border-border bg-card p-8 shadow-xl">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <KeyRound className="size-8 text-primary" />
        </div>
        
        <h1 className="text-center font-serif text-2xl font-bold">نسيت كلمة المرور؟</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          أدخلي بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.
        </p>

        <form className="mt-8 space-y-5" onSubmit={(e) => e.preventDefault()}>
          <div className="space-y-2">
            <label className="text-sm font-medium">البريد الإلكتروني</label>
            <input 
              type="email" 
              placeholder="example@domain.com"
              className="w-full rounded-xl border border-border bg-background px-4 py-3.5 text-sm transition-colors focus:border-primary focus:outline-none" 
            />
          </div>

          <button 
            type="submit" 
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
          >
            إرسال رابط الاستعادة
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
            <ArrowRight className="size-4" />
            العودة لتسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  )
}
