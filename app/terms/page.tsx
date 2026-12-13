'use client'

import { useEffect, useState } from 'react'
import { ExternalLink, FileText } from 'lucide-react'
import { getCurrentTerms } from '@/lib/api/services/terms/terms-service'
import type { Terms } from '@/lib/api/services/terms/terms-type'
import { getErrorMessage } from '@/lib/utils'

export default function TermsPage() {
  const [terms, setTerms] = useState<Terms | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { getCurrentTerms().then(setTerms).catch((cause) => setError(getErrorMessage(cause, 'تعذر تحميل شروط الاستخدام'))) }, [])
  return <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:py-16" dir="rtl">
    <p className="text-xs font-semibold tracking-widest text-primary">العلا بيوتي هوم</p>
    <h1 className="mt-2 font-serif text-4xl font-semibold">شروط الاستخدام</h1>
    {error ? <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{error}</p> : !terms ? <p className="mt-8 text-sm text-muted-foreground">جارٍ تحميل الشروط…</p> : <>
      <p className="mt-3 text-sm text-muted-foreground">الإصدار {terms.version} · {new Date(terms.createdAt).toLocaleDateString('ar-SA')}</p>
      {terms.pdfUrl && <a href={terms.pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"><FileText className="size-4" />فتح ملف الشروط<ExternalLink className="size-4" /></a>}
      {terms.content ? <article className="mt-8 whitespace-pre-wrap rounded-3xl border border-border bg-card p-6 text-sm leading-8 shadow-sm">{terms.content}</article> : !terms.pdfUrl && <p className="mt-8 text-sm text-muted-foreground">لا يوجد محتوى متاح لهذا الإصدار.</p>}
    </>}
  </main>
}
