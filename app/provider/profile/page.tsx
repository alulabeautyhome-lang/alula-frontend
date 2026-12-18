'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  getMyProfile,
  updateMyProfile,
  updateMyProfileImage,
  removeMyProfileImage,
} from '@/lib/api/services/users/users.service'
import {
  getMyProviderProfile,
  updateMyProviderProfile,
  resubmitProviderApplication,
} from '@/lib/api/services/providers/providers.service'
import { certificatesService } from '@/lib/api/services/certificates/certificates.service'
import type { Certificate } from '@/lib/api/services/certificates/certificates.type'
import { experienceService } from '@/lib/api/services/experience/experience.service'
import type { User, UpdateUserProfileData } from '@/lib/api/services/users/users.type'
import type { ProviderProfile } from '@/lib/api/services/providers/providers.type'
import { useAuth } from '@/lib/context/auth-context'
import { getArabicErrorMessage } from '@/lib/utils'
import { getProfileImageErrorMessage, runProfileImageMutation } from '@/lib/profile-image-mutation'
import { toast } from 'sonner'
import {
  Loader2,
  Save,
  CheckCircle2,
  User as UserIcon,
  Camera,
  Trash2,
  Award,
  Briefcase,
  Plus,
  FileText,
  Upload,
  X,
  Eye,
  AlertCircle,
  Clock,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react'

const INPUT_CLS =
  'w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors'

/* ─── Section wrapper ─────────────────────────────────── */
function Section({ title, icon: Icon, children }: { title: string; icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 space-y-4 shadow-xs">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        {Icon && <Icon className="size-4 text-primary shrink-0" />}
        <h3 className="font-bold text-sm text-foreground">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      {children}
      {hint && <p className="text-2xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/* ─── Profile Image Uploader ──────────────────────────── */
function ProfileImageUploader({ user, onUpdated }: { user: User; onUpdated: (u: User) => void }) {
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const mutationInProgressRef = useRef(false)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || mutationInProgressRef.current) return
    try {
      await runProfileImageMutation(
        mutationInProgressRef,
        setUploading,
        () => updateMyProfileImage(file),
        updated => {
          onUpdated(updated)
          toast.success('تم رفع صورة الملف الشخصي بنجاح')
        },
        error => toast.error(getProfileImageErrorMessage(
          error,
          'تعذر رفع الصورة. تأكدي من نوع الملف وحجمه ثم حاولي مرة أخرى.',
          getArabicErrorMessage,
        )),
      )
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleRemove = async () => {
    await runProfileImageMutation(
      mutationInProgressRef,
      setUploading,
      removeMyProfileImage,
      updated => {
        onUpdated(updated)
        toast.success('تم حذف صورة الملف الشخصي بنجاح')
      },
      error => toast.error(getProfileImageErrorMessage(
        error,
        'تعذر حذف الصورة. يرجى المحاولة مرة أخرى.',
        getArabicErrorMessage,
      )),
    )
  }

  return (
    <div className="flex items-center gap-5">
      <div className="relative size-20 rounded-full overflow-hidden bg-secondary border-2 border-border shrink-0">
        {user.profileImage ? (
          <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <UserIcon className="size-8 text-muted-foreground" />
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/50">
            <Loader2 className="size-5 animate-spin text-primary-foreground" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-60"
        >
          <Camera className="size-3.5" />
          تغيير الصورة
        </button>
        {user.profileImage && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="flex items-center gap-1.5 rounded-xl border border-destructive/30 px-3.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/5 transition-colors disabled:opacity-60"
          >
            <Trash2 className="size-3.5" />
            حذف الصورة
          </button>
        )}
      </div>
    </div>
  )
}

/* ─── Experience Section ─────────────────────────────── */
function ExperienceSection() {
  const [years, setYears] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadExperience = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await experienceService.getMyExperience()
      if (res.data) {
        setYears(res.data.years !== null && res.data.years !== undefined ? String(res.data.years) : '')
        setDescription(res.data.description ?? '')
      }
    } catch {
      // Experience might not be set yet
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadExperience()
  }, [loadExperience])

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const parsedYears = years !== '' ? Number(years) : undefined
      await experienceService.upsertMyExperience({
        years: parsedYears,
        description: description.trim() || undefined,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      setError(getArabicErrorMessage(err, 'حدث خطأ أثناء حفظ سنوات الخبرة'))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteExperience = async () => {
    setDeleting(true)
    setError(null)
    try {
      await experienceService.deleteMyExperience()
      setYears('')
      setDescription('')
      setSaved(false)
    } catch (err: any) {
      setError(getArabicErrorMessage(err, 'حدث خطأ أثناء حذف بيانات الخبرة'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Section title="سنوات الخبرة والمهارات" icon={Briefcase}>
      {loading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="size-5 animate-spin text-primary" />
        </div>
      ) : (
        <form onSubmit={handleSaveExperience} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-destructive/5 border border-destructive/30 p-3 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="عدد سنوات الخبرة" hint="مثال: 5 سنوات">
              <input
                type="number"
                min="0"
                max="50"
                value={years}
                onChange={e => setYears(e.target.value)}
                placeholder="أدخلي عدد السنوات..."
                className={INPUT_CLS}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="وصف الخبرة المهنية (اختياري)" hint="اكتبي توضيحاً عن الدورات والدور العملي السابق">
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="مثال: عملت في مجال المكياج والعناية بالبشرة لأكثر من 5 سنوات..."
                  className={`${INPUT_CLS} resize-none`}
                />
              </Field>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 gap-3">
            {(years !== '' || description !== '') ? (
              <button
                type="button"
                onClick={handleDeleteExperience}
                disabled={deleting || saving}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-destructive/30 px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/5 transition-colors disabled:opacity-60 shrink-0"
              >
                {deleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                {deleting ? 'جاري الحذف...' : 'حذف الخبرة'}
              </button>
            ) : <div />}

            <button
              type="submit"
              disabled={saving || deleting}
              className="inline-flex items-center gap-2 rounded-2xl bg-secondary hover:bg-secondary/80 border border-border px-4 py-2.5 text-xs font-bold text-foreground transition-all disabled:opacity-60"
            >
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : saved ? <CheckCircle2 className="size-3.5 text-success" /> : <Save className="size-3.5 text-primary" />}
              {saving ? 'جاري الحفظ...' : saved ? 'تم حفظ الخبرة ✓' : 'حفظ بيانات الخبرة'}
            </button>
          </div>
        </form>
      )}
    </Section>
  )
}

/* ─── Certificates Section ────────────────────────────── */
function CertificatesSection() {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // New certificate form state
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewCertImage, setPreviewCertImage] = useState<string | null>(null)

  const certFileInputRef = useRef<HTMLInputElement>(null)

  const loadCertificates = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await certificatesService.getMyCertificates()
      setCertificates(res.data || [])
    } catch (err) {
      setError(getArabicErrorMessage(err, 'تعذّر تحميل الشهادات والاعتمادات'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCertificates()
  }, [loadCertificates])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) {
      setFile(selected)
      setPreviewUrl(URL.createObjectURL(selected))
    }
  }

  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('يرجى كتابة اسم الشهادة أولاً')
      return
    }

    setAdding(true)
    setError(null)

    try {
      const res = await certificatesService.create(name.trim(), file || undefined)
      setCertificates(prev => [res.data, ...prev])
      setName('')
      setFile(null)
      setPreviewUrl(null)
      if (certFileInputRef.current) certFileInputRef.current.value = ''
    } catch (err: any) {
      setError(getArabicErrorMessage(err, 'حدث خطأ أثناء إضافة الشهادة'))
    } finally {
      setAdding(false)
    }
  }

  const handleDeleteCertificate = async (id: string) => {
    setDeletingId(id)
    setError(null)
    try {
      await certificatesService.delete(id)
      setCertificates(prev => prev.filter(c => c.id !== id))
    } catch (err) {
      setError(getArabicErrorMessage(err, 'تعذّر حذف الشهادة'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Section title="الشهادات والاعتمادات" icon={Award}>
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-destructive/5 border border-destructive/30 p-3 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Existing Certificates Grid */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-foreground block">
          الشهادات الحالية ({certificates.length})
        </label>

        {loading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="size-5 animate-spin text-primary" />
          </div>
        ) : certificates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
            لا توجد شهادات مضافة حتى الآن. استخدم النموذج أدناه لإضافة أول شهادة.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {certificates.map(cert => (
              <div
                key={cert.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-3 shadow-xs hover:border-primary/40 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    onClick={() => cert.imageUrl && setPreviewCertImage(cert.imageUrl)}
                    className={`relative size-12 shrink-0 rounded-xl border border-border overflow-hidden bg-secondary flex items-center justify-center ${
                      cert.imageUrl ? 'cursor-pointer hover:opacity-90' : ''
                    }`}
                  >
                    {cert.imageUrl ? (
                      <img src={cert.imageUrl} alt={cert.name} className="h-full w-full object-cover" />
                    ) : (
                      <FileText className="size-6 text-muted-foreground" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="font-bold text-xs text-foreground truncate">{cert.name}</p>
                    <p className="text-2xs text-muted-foreground mt-0.5">
                      {cert.imageUrl ? 'تتضمن صورة إثبات' : 'شهادة موثقة بدون صورة'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {cert.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewCertImage(cert.imageUrl)}
                      className="rounded-xl p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                      title="معاينة الصورة"
                    >
                      <Eye className="size-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteCertificate(cert.id)}
                    disabled={deletingId === cert.id}
                    className="rounded-xl p-2 text-destructive hover:bg-destructive/5 transition-colors disabled:opacity-50"
                    title="حذف الشهادة"
                  >
                    {deletingId === cert.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Certificate Form */}
      <form onSubmit={handleAddCertificate} className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-4 mt-4">
        <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
          <Plus className="size-4 text-primary" />
          إضافة شهادة جديدة
        </h4>

        <div className="space-y-3">
          <Field label="اسم الشهادة أو الدورة التدريبية">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="مثال: شهادة دبلوم المكياج الاحترافي..."
              className={INPUT_CLS}
              required
            />
          </Field>

          <Field label="صورة الشهادة (اختياري)">
            <div className="flex items-center gap-3">
              <input
                ref={certFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={() => certFileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-colors shrink-0"
              >
                <Upload className="size-4 text-primary" />
                {file ? 'تغيير صورة الشهادة' : 'اختيار صورة للشهادة'}
              </button>

              {previewUrl && (
                <div className="relative size-10 rounded-xl overflow-hidden border border-border shrink-0">
                  <img src={previewUrl} alt="معاينة" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null)
                      setPreviewUrl(null)
                      if (certFileInputRef.current) certFileInputRef.current.value = ''
                    }}
                    className="absolute inset-0 bg-foreground/60 text-primary-foreground flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </Field>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all disabled:opacity-60"
          >
            {adding ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            {adding ? 'جاري الإضافة...' : 'إضافة الشهادة'}
          </button>
        </div>
      </form>

      {/* Certificate Image Preview Modal */}
      {previewCertImage && (
        <div
          onClick={() => setPreviewCertImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/80 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="relative max-w-3xl max-h-[85vh] w-full flex flex-col items-center justify-center"
          >
            <button
              onClick={() => setPreviewCertImage(null)}
              className="absolute -top-10 end-0 text-primary-foreground hover:text-primary-foreground/75"
            >
              <X className="size-6" />
            </button>
            <img
              src={previewCertImage}
              alt="صورة الشهادة"
              className="max-h-[80vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </Section>
  )
}

/* ─── Account Status Section ─────────────────────────── */
function AccountStatusSection({
  providerProfile,
  onResubmitted,
}: {
  providerProfile: ProviderProfile
  onResubmitted: (updated: ProviderProfile) => void
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleResubmit = async () => {
    setSubmitting(true)
    setError(null)
    setSuccessMsg(null)
    try {
      const res = await resubmitProviderApplication()
      onResubmitted(res)
      setSuccessMsg('تم إعادة إرسال طلب الانضمام إلى الإدارة بنجاح. الحساب الآن قيد المراجعة.')
    } catch (err: any) {
      setError(getArabicErrorMessage(err, 'حدث خطأ أثناء إعادة إرسال الطلب'))
    } finally {
      setSubmitting(false)
    }
  }

  const status = providerProfile.providerStatus || 'PENDING'

  return (
    <Section title="حالة الحساب" icon={ShieldAlert}>
      {successMsg && (
        <div className="rounded-xl border border-success/30 bg-success/5 p-3.5 text-xs font-semibold text-success flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0 text-success" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-xs text-destructive flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0 text-destructive" />
          <span>{error}</span>
        </div>
      )}

      {status === 'APPROVED' && (
        <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success/5 p-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-success/15 text-success shrink-0">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-foreground">
                {!providerProfile.isActive
                  ? 'الحساب مقبول لكنه معطّل'
                  : providerProfile.hasActiveContract === false
                    ? 'الحساب مقبول ولا يوجد عقد ساري'
                    : 'الحساب مقبول ومفعّل'}
              </span>
              <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-2xs font-bold text-success">
                مقبول
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {!providerProfile.isActive
                ? 'الحساب معطّل حالياً. أعيدي تفعيله لاستعادة استخدام خدمات المنصة.'
                : providerProfile.hasActiveContract === false
                  ? 'لن تظهر خدماتك للعميلات ولن تستقبلي حجوزات جديدة حتى يبدأ عقد سارٍ أو يتم تجديد العقد المنتهي.'
                  : 'يمكنك استقبال الحجوزات والخدمات على المنصة بشكل طبيعي.'}
            </p>
          </div>
        </div>
      )}

      {status === 'PENDING' && (
        <div className="flex items-center gap-3 rounded-2xl border border-warning/30 bg-warning/5 p-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-warning/15 text-warning shrink-0">
            <Clock className="size-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-foreground">الحساب قيد المراجعة</span>
              <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-2xs font-bold text-warning">
                قيد الانتظار
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              طلبك تحت المراجعة من قبل إدارة المنصة. سيتم إشعارك فور الموافقة والتفعيل.
            </p>
          </div>
        </div>
      )}

      {status === 'REJECTED' && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-destructive/15 text-destructive shrink-0">
                <XCircle className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-foreground">تم رفض طلب الانضمام</span>
                  <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-2xs font-bold text-destructive">
                    مرفوض
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  يرجى مراجعة سبب الرفض، وتعديل بياناتك، ثم إعادة إرسال الطلب للإدارة.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-background/80 border border-destructive/30 p-3 space-y-1 text-xs">
            <span className="font-bold text-destructive block">سبب الرفض:</span>
            <p className="text-foreground leading-6">
              {providerProfile.rejectionReason || 'يرجى استكمال بيانات الملف الشخصي وإضافة الخدمات المطلوبة.'}
            </p>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleResubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-xs transition-all disabled:opacity-60"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
              {submitting ? 'جاري إعادة الإرسال...' : 'إعادة إرسال الطلب للإدارة'}
            </button>
          </div>
        </div>
      )}

      {status === 'SUSPENDED' && (
        <div className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-destructive/15 text-destructive shrink-0">
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-foreground">الحساب معلّق</span>
              <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-2xs font-bold text-destructive">
                معلّق
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              تم إيقاف الحساب مؤقتاً. يرجى التواصل مع إدارة المنصة لمزيد من التفاصيل.
            </p>
          </div>
        </div>
      )}
    </Section>
  )
}

/* ─── Main Page ───────────────────────────────────────── */
export default function ProviderProfilePage() {
  const { updateUser } = useAuth()

  const [user, setUser] = useState<User | null>(null)
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form fields
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [bio, setBio] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [u, p] = await Promise.all([getMyProfile(), getMyProviderProfile()])
      setUser(u)
      setProviderProfile(p)
      setName(u.name)
      setPhone(u.phone ?? '')
      setBio(p.bio ?? '')
    } catch (err) {
      setError(getArabicErrorMessage(err, 'تعذّر تحميل بيانات الملف الشخصي'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    setError(null)
    try {
      // 1. Update user profile (name / phone)
      const userPayload: UpdateUserProfileData = {}
      if (name.trim() && name !== user.name) userPayload.name = name.trim()
      if (phone.trim() !== (user.phone ?? '')) userPayload.phone = phone.trim()

      if (Object.keys(userPayload).length > 0) {
        const updated = await updateMyProfile(userPayload)
        setUser(updated)
        updateUser({ name: updated.name, phone: updated.phone })
      }

      // 2. Update provider profile (bio)
      if (bio !== (providerProfile?.bio ?? '')) {
        await updateMyProviderProfile({ bio })
        setProviderProfile(prev => prev ? { ...prev, bio } : prev)
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(getArabicErrorMessage(err, 'حدث خطأ أثناء حفظ البيانات'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">جاري تحميل الملف الشخصي...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20 max-w-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">الملف الشخصي</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            تعديل بياناتك والخبرات والشهادات التي تظهر للعميلات في المنصة
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : saved ? <CheckCircle2 className="size-4" /> : <Save className="size-4" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ التغييرات'}
        </button>
      </div>

      {providerProfile && (
        <AccountStatusSection
          providerProfile={providerProfile}
          onResubmitted={updated => {
            setProviderProfile(prev =>
              prev
                ? {
                    ...prev,
                    providerStatus: (updated as any).providerStatus || 'PENDING',
                    rejectionReason: (updated as any).rejectionReason ?? null,
                  }
                : prev
            )
          }}
        />
      )}

      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {user && (
        <>
          {/* Profile image */}
          <Section title="صورة الملف الشخصي">
            <ProfileImageUploader
              user={user}
              onUpdated={u => {
                setUser(u)
                updateUser({ profileImage: u.profileImage ?? undefined })
              }}
            />
          </Section>

          {/* Personal + bio combined */}
          <Section title="البيانات الأساسية">
            <Field label="الاسم الكامل">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className={INPUT_CLS}
                placeholder="الاسم الكامل"
              />
            </Field>

            <Field label="البريد الإلكتروني" hint="تغيير البريد الإلكتروني غير متاح حالياً. يرجى التواصل مع الدعم الفني.">
              <input
                type="email"
                value={user.email}
                disabled
                className={`${INPUT_CLS} opacity-60 cursor-not-allowed`}
              />
            </Field>

            <Field label="رقم الجوال">
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className={INPUT_CLS}
                placeholder="+966 5x xxx xxxx"
                dir="ltr"
              />
            </Field>

            <Field label="نبذة تعريفية" hint="تظهر للعميلات في صفحتك الشخصية">
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={4}
                placeholder="اكتبي نبذة مختصرة عن خبرتك وخدماتك..."
                className={`${INPUT_CLS} resize-none`}
              />
            </Field>
          </Section>

          {/* Experience section */}
          <ExperienceSection />

          {/* Certificates section */}
          <CertificatesSection />
        </>
      )}
    </div>
  )
}
