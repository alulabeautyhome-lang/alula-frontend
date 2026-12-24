'use client'

import { useEffect, useRef, useState } from 'react'
import { Image as ImageIcon, Loader2, Save, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { platformSettingsService } from '@/lib/api/services/platform-settings/platform-settings.service'
import type { AdminPlatformSettings, UpdatePlatformSettingsRequest } from '@/lib/api/services/platform-settings/platform-settings.type'
import { updateMyProfileImage } from '@/lib/api/services/users/users.service'
import { getArabicErrorMessage } from '@/lib/utils'

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full border-2 border-transparent transition-colors ${checked ? 'bg-success' : 'bg-muted-foreground/30'}`}
    >
      <span className={`block size-5 rounded-full bg-card shadow transition-transform ${checked ? '-translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5 rtl:translate-x-0.5'}`} />
    </button>
  )
}

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState<UpdatePlatformSettingsRequest>({
    contactEmail: '',
    contactPhone: '',
    cashEnabled: true,
    bankTransferEnabled: true,
    bankName: '',
    bankAccountNumber: '',
    bankIban: '',
    bankQrUrl: '',
  })
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void platformSettingsService.getAdmin()
      .then((settings: AdminPlatformSettings) => {
        setForm({
          contactEmail: settings.contactEmail || '',
          contactPhone: settings.contactPhone || '',
          cashEnabled: settings.cashEnabled,
          bankTransferEnabled: settings.bankTransferEnabled,
          bankName: settings.bankName || '',
          bankAccountNumber: settings.bankAccountNumber || '',
          bankIban: settings.bankIban || '',
          bankQrUrl: settings.bankQrUrl || '',
        })
      })
      .catch((err) => setError(getArabicErrorMessage(err, 'تعذر تحميل إعدادات المنصة')))
      .finally(() => setLoading(false))
  }, [])

  const setField = (key: keyof UpdatePlatformSettingsRequest, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
      next.contactEmail = 'البريد الإلكتروني للتواصل غير صالح'
    }
    if (form.contactPhone && !/^\+?[0-9\s\-()]{7,20}$/.test(form.contactPhone)) {
      next.contactPhone = 'رقم الهاتف غير صالح'
    }
    if (form.bankAccountNumber && !/^[0-9]{10,30}$/.test(form.bankAccountNumber)) {
      next.bankAccountNumber = 'رقم الحساب البنكي يجب أن يحتوي على 10 إلى 30 رقمًا'
    }
    if (form.bankIban && !/^SA[0-9]{22}$/.test(form.bankIban)) {
      next.bankIban = 'رقم الآيبان يجب أن يبدأ بـ SA ويتبعته 22 رقمًا'
    }
    if (form.bankQrUrl) {
      try {
        const url = new URL(form.bankQrUrl)
        if (!['http:', 'https:'].includes(url.protocol)) next.bankQrUrl = 'رابط QR غير صالح'
      } catch {
        next.bankQrUrl = 'رابط QR غير صالح'
      }
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('يرجى اختيار ملف صورة')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('حجم الصورة يجب ألا يتجاوز 10 ميجابايت')
      return
    }
    setUploading(true)
    try {
      const user = await updateMyProfileImage(file)
      if (!user.profileImage) throw new Error('لم يُرجع الخادم رابط الصورة')
      setField('bankQrUrl', user.profileImage)
      toast.success('تم رفع صورة QR بنجاح')
    } catch (err) {
      toast.error(getArabicErrorMessage(err, 'تعذر رفع صورة QR'))
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleSave = async () => {
    if (!validate()) {
      toast.error('يرجى تصحيح الحقول المحددة')
      return
    }
    setSaving(true)
    try {
      const payload: UpdatePlatformSettingsRequest = {
        cashEnabled: form.cashEnabled,
        bankTransferEnabled: form.bankTransferEnabled,
      }
      if (form.contactEmail?.trim()) payload.contactEmail = form.contactEmail.trim()
      if (form.contactPhone?.trim()) payload.contactPhone = form.contactPhone.trim()
      if (form.bankName?.trim()) payload.bankName = form.bankName.trim()
      if (form.bankAccountNumber?.trim()) payload.bankAccountNumber = form.bankAccountNumber.trim()
      if (form.bankIban?.trim()) payload.bankIban = form.bankIban.trim()
      if (form.bankQrUrl?.trim()) payload.bankQrUrl = form.bankQrUrl.trim()
      await platformSettingsService.update(payload)
      toast.success('تم حفظ إعدادات المنصة بنجاح')
    } catch (err) {
      toast.error(getArabicErrorMessage(err, 'تعذر حفظ إعدادات المنصة'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex min-h-72 items-center justify-center"><Loader2 className="size-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6" dir="rtl">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-primary">الإعدادات العامة</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold">إعدادات المنصة والدفع</h1>
      </div>

      {error && <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}

      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-serif text-xl font-semibold">بيانات التواصل</h2>
        <p className="mt-2 rounded-xl bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
          هذا البريد للعرض للعملاء فقط ولا يغيّر بريد إرسال رسائل النظام
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">البريد الإلكتروني للتواصل
            <input dir="ltr" type="email" value={form.contactEmail || ''} onChange={(e) => setField('contactEmail', e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 font-normal" />
            {errors.contactEmail && <span className="mt-1 block text-xs font-normal text-destructive">{errors.contactEmail}</span>}
          </label>
          <label className="text-sm font-semibold">رقم الهاتف للتواصل
            <input dir="ltr" value={form.contactPhone || ''} onChange={(e) => setField('contactPhone', e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 font-normal" />
            {errors.contactPhone && <span className="mt-1 block text-xs font-normal text-destructive">{errors.contactPhone}</span>}
          </label>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-serif text-xl font-semibold">طرق الدفع</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-border p-4">
            <div><p className="font-semibold">الدفع كاش عند الخدمة</p><p className="mt-1 text-xs text-muted-foreground">CASH</p></div>
            <Toggle checked={Boolean(form.cashEnabled)} onChange={(value) => setField('cashEnabled', value)} label="تفعيل الدفع كاش" />
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-border p-4">
            <div><p className="font-semibold">التحويل البنكي</p><p className="mt-1 text-xs text-muted-foreground">BANK_TRANSFER</p></div>
            <Toggle checked={Boolean(form.bankTransferEnabled)} onChange={(value) => setField('bankTransferEnabled', value)} label="تفعيل التحويل البنكي" />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-serif text-xl font-semibold">بيانات الحساب البنكي</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {([
            ['bankName', 'اسم البنك'],
            ['bankAccountNumber', 'رقم الحساب البنكي'],
            ['bankIban', 'رقم الآيبان'],
            ['bankQrUrl', 'رابط صورة QR'],
          ] as const).map(([key, label]) => (
            <label key={key} className="text-sm font-semibold">{label}
              <input dir={key === 'bankName' ? 'rtl' : 'ltr'} value={form[key] || ''} onChange={(e) => setField(key, e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 font-normal" />
              {errors[key] && <span className="mt-1 block text-xs font-normal text-destructive">{errors[key]}</span>}
            </label>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_240px]">
          <div className="rounded-2xl border border-dashed border-border p-4">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && void handleUpload(e.target.files[0])} />
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {uploading ? 'جارٍ رفع الصورة...' : 'رفع صورة QR مباشرة'}
            </button>
            <p className="mt-2 text-xs text-muted-foreground">PNG أو JPG أو WEBP بحد أقصى 10 ميجابايت</p>
          </div>
          <div className="grid min-h-40 place-items-center overflow-hidden rounded-2xl border border-border bg-muted/30">
            {form.bankQrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.bankQrUrl} alt="معاينة QR البنكي" className="max-h-52 w-full object-contain" />
            ) : (
              <div className="text-center text-xs text-muted-foreground"><ImageIcon className="mx-auto mb-2 size-7" />لا توجد معاينة حالياً</div>
            )}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="button" disabled={saving} onClick={handleSave} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
        </button>
      </div>
    </div>
  )
}
