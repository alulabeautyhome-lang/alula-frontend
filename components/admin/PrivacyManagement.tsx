'use client'

import { useCallback, useEffect, useState } from 'react'
import { Clock, FileText, RefreshCw, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { createPrivacyVersion, getPrivacyVersions } from '@/lib/api/services/privacy/privacy.service'
import type { PrivacyPolicyVersion } from '@/lib/api/services/privacy/privacy.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'

export function PrivacyManagement() {
  const [versions, setVersions] = useState<PrivacyPolicyVersion[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getPrivacyVersions({ page })
      setVersions(response.items)
      setMeta(response.meta)
    } catch (err) {
      setError(getErrorMessage(err, 'تعذر تحميل نسخ سياسة الخصوصية'))
    } finally { setLoading(false) }
  }, [page])

  useEffect(() => { void load() }, [load])

  const active = versions.find((version) => version.isActive)

  const handleSave = async () => {
    if (content.trim().length < 20) {
      toast.error('اكتبي نصاً لا يقل عن 20 حرفاً')
      return
    }
    if (!window.confirm('سيصبح النص إصدار سياسة الخصوصية النشط الجديد. هل تريدين المتابعة؟')) return
    setSaving(true)
    try {
      const created = await createPrivacyVersion(content)
      setContent('')
      setPage(1)
      toast.success(`تم إنشاء وتفعيل سياسة الخصوصية v${created.version}`)
      if (page === 1) await load()
    } catch (err) { toast.error(getErrorMessage(err, 'تعذر حفظ سياسة الخصوصية')) }
    finally { setSaving(false) }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6" dir="rtl">
      <header>
        <p className="text-xs font-semibold tracking-[0.16em] text-primary">المحتوى القانوني</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold">سياسة الخصوصية</h1>
        <p className="mt-2 text-sm text-muted-foreground">أضيفي إصداراً نصياً جديداً؛ يبقى الإصدار السابق محفوظاً في سجل النسخ.</p>
      </header>

      {active && <section className="rounded-3xl border border-success/20 bg-success/5 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-success"><ShieldCheck className="size-4" />الإصدار النشط v{active.version}</div>
        <p className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap text-sm leading-7">{active.content}</p>
        <p className="mt-3 text-xs text-muted-foreground">آخر تحديث: {new Date(active.updatedAt).toLocaleDateString('ar-SA')}</p>
      </section>}

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><FileText className="size-5 text-primary" /><h2 className="font-serif text-lg font-bold">إضافة إصدار جديد</h2></div>
        <textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={100000} rows={10} placeholder="اكتبي سياسة الخصوصية هنا…" className="w-full resize-y rounded-2xl border border-border bg-background p-4 text-sm leading-7 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span className="text-xs text-muted-foreground">{content.length} / 100000 حرف</span>
          <button type="button" disabled={saving || content.trim().length < 20} onClick={() => void handleSave()} className="rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'جارٍ الحفظ…' : `حفظ وتفعيل الإصدار التالي (v${(meta?.total ?? 0) + 1})`}</button>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 font-serif text-lg font-bold"><Clock className="size-5 text-primary" />سجل الإصدارات</h2><button type="button" onClick={() => void load()} disabled={loading} aria-label="تحديث السجل" className="rounded-lg p-2 hover:bg-muted"><RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} /></button></div>
        {loading ? <p className="py-8 text-center text-sm text-muted-foreground">جارٍ تحميل سجل الإصدارات…</p> : error ? <div className="py-8 text-center"><p className="text-sm text-destructive">{error}</p><button type="button" onClick={() => void load()} className="mt-3 rounded-lg border px-4 py-2 text-sm">إعادة المحاولة</button></div> : versions.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">لا توجد سياسة خصوصية مضافة بعد.</p> : <div className="space-y-3">{versions.map((version) => <article key={version.id} className="rounded-2xl border border-border p-4"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">الإصدار v{version.version}</h3><span className={`rounded-full px-3 py-1 text-xs ${version.isActive ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>{version.isActive ? 'نشط' : 'أرشيف'}</span></div><p className="mt-3 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{version.content}</p><p className="mt-3 text-xs text-muted-foreground">{new Date(version.createdAt).toLocaleString('ar-SA')}</p></article>)}</div>}
        {!loading && !error && <PaginationControls meta={meta} onPageChange={setPage} />}
      </section>
    </div>
  )
}
