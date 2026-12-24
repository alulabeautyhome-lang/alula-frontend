'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Image as ImageIcon, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { platformSettingsService } from '@/lib/api/services/platform-settings/platform-settings.service'
import type { AdminPlatformSettings, SocialLink, UpdatePlatformSettingsRequest } from '@/lib/api/services/platform-settings/platform-settings.type'
import { updateMyProfileImage } from '@/lib/api/services/users/users.service'
import { getArabicErrorMessage } from '@/lib/utils'

const presetPlatforms = [
  { platform: 'instagram', label: 'إنستغرام' },
  { platform: 'x', label: 'X' },
  { platform: 'facebook', label: 'فيسبوك' },
  { platform: 'youtube', label: 'يوتيوب' },
  { platform: 'tiktok', label: 'تيك توك' },
  { platform: 'snapchat', label: 'سناب شات' },
]

function platformLabel(platform: string) {
  return presetPlatforms.find((item) => item.platform === platform)?.label || platform || 'منصة مخصصة'
}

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
    socialLinks: [],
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
          socialLinks: Array.isArray(settings.socialLinks)
            ? settings.socialLinks.map((link, index) => ({
                platform: link.platform,
                url: link.url || '',
                isVisible: link.isVisible,
                order: typeof link.order === 'number' ? link.order : index,
              }))
            : [],
        })
      })
      .catch((err) => setError(getArabicErrorMessage(err, 'تعذر تحميل إعدادات المنصة')))
      .finally(() => setLoading(false))
  }, [])

  const setField = (key: keyof UpdatePlatformSettingsRequest, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const updateSocialLinks = (links: SocialLink[]) => {
    setForm((current) => ({
      ...current,
      socialLinks: links.map((link, index) => ({ ...link, order: index })),
    }))
  }

  const addPreset = (platform: string) => {
    const links = form.socialLinks || []
    if (links.some((link) => link.platform === platform)) {
      toast.info(`منصة ${platformLabel(platform)} موجودة بالفعل`)
      return
    }
    updateSocialLinks([...links, { platform, url: '', isVisible: false, order: links.length }])
  }

  const addCustom = () => {
    const links = form.socialLinks || []
    const index = links.filter((link) => link.platform.startsWith('custom-')).length + 1
    updateSocialLinks([...links, { platform: `custom-${index}`, url: '', isVisible: false, order: links.length }])
  }

  const updateSocialLink = (index: number, patch: Partial<SocialLink>) => {
    const links = [...(form.socialLinks || [])]
    links[index] = { ...links[index], ...patch }
    updateSocialLinks(links)
  }

  const removeSocialLink = (index: number) => {
    updateSocialLinks((form.socialLinks || []).filter((_, linkIndex) => linkIndex !== index))
  }

  const moveSocialLink = (index: number, direction: -1 | 1) => {
    const links = [...(form.socialLinks || [])]
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= links.length) return
    ;[links[index], links[nextIndex]] = [links[nextIndex], links[index]]
    updateSocialLinks(links)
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
    const links = form.socialLinks || []
    for (const link of links) {
      const url = link.url.trim()
      if (url) {
        try {
          const parsed = new URL(url)
          if (parsed.protocol !== 'https:' || parsed.hostname.length === 0) {
            toast.error(`رابط ${platformLabel(link.platform)} غير صالح. استخدم رابطًا يبدأ بـ https://`)
            setErrors(next)
            return false
          }
        } catch {
          toast.error(`رابط ${platformLabel(link.platform)} غير صالح. استخدم رابطًا يبدأ بـ https://`)
          setErrors(next)
          return false
        }
      } else if (link.isVisible) {
        toast.error(`يرجى إدخال رابط لـ ${platformLabel(link.platform)} أو إخفاء المنصة`)
        setErrors(next)
        return false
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
        socialLinks: (form.socialLinks || []).map((link, index) => ({
          platform: link.platform.trim(),
          url: link.url.trim(),
          isVisible: link.isVisible,
          order: index,
        })),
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
        <h2 className="font-serif text-xl font-semibold">منصات التواصل الاجتماعي</h2>
        <p className="mt-1 text-sm text-muted-foreground">أضيفي المنصة وحددي الرابط والترتيب وحالة ظهورها في الفوتر.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {presetPlatforms.map((preset) => (
            <button
              key={preset.platform}
              type="button"
              onClick={() => addPreset(preset.platform)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold transition-colors hover:border-primary hover:text-primary"
            >
              <Plus className="size-3.5" />
              {preset.label}
            </button>
          ))}
          <button type="button" onClick={addCustom} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-primary/50 px-3 text-xs font-semibold text-primary">
            <Plus className="size-3.5" />
            منصة مخصصة
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          {(form.socialLinks || []).map((link, index) => (
            <div key={`${link.platform}-${index}`} className="grid gap-3 rounded-2xl border border-border p-4 sm:grid-cols-[minmax(180px,0.35fr)_minmax(220px,1fr)_auto] sm:items-end">
              <label className="text-sm font-semibold">
                المنصة
                {link.platform.startsWith('custom-') ? (
                  <input
                    dir="rtl"
                    value={link.platform.startsWith('custom-') && link.platform.length > 7 ? link.platform.slice(7) : ''}
                    onChange={(e) => updateSocialLink(index, { platform: `custom-${e.target.value.trim().toLowerCase() || index + 1}` })}
                    placeholder="اسم المنصة"
                    className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 font-normal"
                  />
                ) : (
                  <div className="mt-2 flex h-11 items-center rounded-xl border border-input bg-muted/30 px-3">{platformLabel(link.platform)}</div>
                )}
              </label>
              <label className="text-sm font-semibold">
                رابط المنصة
                <input
                  dir="ltr"
                  type="url"
                  value={link.url}
                  onChange={(e) => updateSocialLink(index, { url: e.target.value })}
                  placeholder="https://"
                  className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 font-normal"
                />
              </label>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button type="button" onClick={() => moveSocialLink(index, -1)} disabled={index === 0} aria-label="تحريك لأعلى" className="grid size-9 place-items-center rounded-lg border border-border disabled:opacity-40"><ArrowUp className="size-4" /></button>
                <button type="button" onClick={() => moveSocialLink(index, 1)} disabled={index === (form.socialLinks || []).length - 1} aria-label="تحريك للأسفل" className="grid size-9 place-items-center rounded-lg border border-border disabled:opacity-40"><ArrowDown className="size-4" /></button>
                <Toggle checked={link.isVisible} onChange={(value) => updateSocialLink(index, { isVisible: value })} label={link.isVisible ? 'إخفاء المنصة' : 'إظهار المنصة'} />
                <button type="button" onClick={() => removeSocialLink(index)} aria-label="حذف المنصة" className="grid size-9 place-items-center rounded-lg border border-destructive/30 text-destructive"><Trash2 className="size-4" /></button>
              </div>
            </div>
          ))}
          {(form.socialLinks || []).length === 0 && (
            <div className="rounded-2xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">لا توجد منصات مضافة بعد.</div>
          )}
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
