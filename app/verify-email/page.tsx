'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Mail, Sparkles } from 'lucide-react'
import { authService } from '@/lib/api/services/auth/auth.service'
import { HttpError } from '@/lib/api/http/http.error'
import { getEmailVerificationCleanUrl, getEmailVerificationToken } from '@/lib/email-verification'

type Result = 'checking' | 'success' | 'invalid' | 'missing' | 'rate-limited'

export default function VerifyEmailPage() {
  const router = useRouter()
  const [result, setResult] = useState<Result>('checking')
  const [email, setEmail] = useState('')
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const confirmationStarted = useRef(false)

  useEffect(() => {
    if (confirmationStarted.current) return
    confirmationStarted.current = true
    const token = getEmailVerificationToken(window.location.hash)
    window.history.replaceState(null, '', getEmailVerificationCleanUrl(window.location.pathname, window.location.search))

    if (!token) {
      setResult('missing')
      return
    }

    authService.confirmEmail(token)
      .then(() => setResult('success'))
      .catch((error: unknown) => {
        setResult(error instanceof HttpError && error.status === 429 ? 'rate-limited' : 'invalid')
      })
  }, [])

  const resend = async (event: React.FormEvent) => {
    event.preventDefault()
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
    <main className="mx-auto flex min-h-[75vh] max-w-lg items-center px-5 py-16">
      <section className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
          {result === 'success' ? <CheckCircle2 className="size-8" /> : <Mail className="size-8" />}
        </div>
        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary"><Sparkles className="size-3.5" /> العلا بيوتي هوم</span>
        <h1 className="mt-4 font-serif text-3xl font-bold">
          {result === 'checking' ? 'جارٍ تأكيد البريد الإلكتروني…' : result === 'success' ? 'تم تأكيد بريدك الإلكتروني' : result === 'rate-limited' ? 'يرجى الانتظار قليلًا' : 'تعذر تأكيد البريد الإلكتروني'}
        </h1>
        {result === 'success' ? (
          <>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">أصبح بريدك الإلكتروني مؤكدًا. سجّلي الدخول للمتابعة.</p>
            <button onClick={() => router.replace('/login')} className="mt-7 w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground">الانتقال إلى تسجيل الدخول</button>
          </>
        ) : result !== 'checking' ? (
          <>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{result === 'rate-limited' ? 'تجاوزتِ الحد المسموح لمحاولات التأكيد. انتظري قليلًا ثم حاولي مجددًا.' : 'قد يكون الرابط غير صالح أو منتهي الصلاحية. يمكنك طلب رابط تأكيد جديد.'}</p>
            <form onSubmit={resend} className="mt-6 space-y-3 text-start">
              <label htmlFor="verification-email" className="text-xs font-semibold">البريد الإلكتروني</label>
              <input id="verification-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} dir="ltr" autoComplete="email" className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm" placeholder="example@email.com" />
              <button disabled={resending} className="w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">{resending ? 'جارٍ إرسال الطلب…' : 'إعادة إرسال رسالة التأكيد'}</button>
              {resendMessage && <p role="status" className="text-sm text-muted-foreground">{resendMessage}</p>}
            </form>
            <button onClick={() => router.push('/login')} className="mt-4 text-sm font-semibold text-primary hover:underline">العودة إلى تسجيل الدخول</button>
          </>
        ) : null}
      </section>
    </main>
  )
}
