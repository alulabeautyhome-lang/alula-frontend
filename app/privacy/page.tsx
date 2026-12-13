'use client'

import { useEffect, useState } from 'react'
import { getCurrentPrivacyPolicy } from '@/lib/api/services/privacy/privacy.service'
import type { PrivacyPolicyVersion } from '@/lib/api/services/privacy/privacy.type'
import { getErrorMessage } from '@/lib/utils'

export default function PrivacyPage() {
  const [policy, setPolicy] = useState<PrivacyPolicyVersion | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { getCurrentPrivacyPolicy().then(setPolicy).catch((cause) => setError(getErrorMessage(cause, 'تعذر تحميل سياسة الخصوصية'))) }, [])
  return <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:py-16" dir="rtl">
    <p className="text-xs font-semibold tracking-widest text-primary">العلا بيوتي هوم</p>
    <h1 className="mt-2 font-serif text-4xl font-semibold">سياسة الخصوصية</h1>
    {error ? <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{error}</p> : !policy ? <p className="mt-8 text-sm text-muted-foreground">جارٍ تحميل سياسة الخصوصية…</p> : <>
      <p className="mt-3 text-sm text-muted-foreground">الإصدار {policy.version} · {new Date(policy.createdAt).toLocaleDateString('ar-SA')}</p>
      <article className="mt-8 whitespace-pre-wrap rounded-3xl border border-border bg-card p-6 text-sm leading-8 shadow-sm">{policy.content}</article>
    </>}
  </main>
}
