'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { getCurrentPrivacyPolicy } from '@/lib/api/services/privacy/privacy.service'
import type { PrivacyPolicyVersion } from '@/lib/api/services/privacy/privacy.type'
import { getArabicErrorMessage } from '@/lib/utils'

export default function PrivacyPage() {
  const [policy, setPolicy] = useState<PrivacyPolicyVersion | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const loadPolicy = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setPolicy(await getCurrentPrivacyPolicy()) }
    catch (cause) { setError(getArabicErrorMessage(cause, 'تعذر تحميل سياسة الخصوصية. يرجى المحاولة مرة أخرى.')) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void loadPolicy() }, [loadPolicy])
  return <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:py-16" dir="rtl">
    <p className="text-xs font-semibold tracking-widest text-primary">العلا بيوتي هوم</p>
    <h1 className="mt-2 font-serif text-4xl font-semibold">سياسة الخصوصية</h1>
    {loading ? <div role="status" className="mt-8 flex items-center gap-3 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin text-primary" />جارٍ تحميل سياسة الخصوصية…</div> : error ? <div role="alert" className="mt-8 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive"><p>{error}</p><button type="button" onClick={() => void loadPolicy()} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-destructive/30 px-3 py-2 font-semibold"><RefreshCw className="size-4" />إعادة المحاولة</button></div> : !policy ? <p className="mt-8 text-sm text-muted-foreground">لا توجد سياسة خصوصية متاحة حاليًا.</p> : <>
      <p className="mt-3 text-sm text-muted-foreground">الإصدار {policy.version} · {new Date(policy.createdAt).toLocaleDateString('ar-SA')}</p>
      <article className="mt-8 whitespace-pre-wrap rounded-3xl border border-border bg-card p-6 text-sm leading-8 shadow-sm">{policy.content}</article>
    </>}
  </main>
}
