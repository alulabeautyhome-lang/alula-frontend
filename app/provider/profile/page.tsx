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
} from '@/lib/api/services/providers/providers.service'
import type { User, UpdateUserProfileData } from '@/lib/api/services/users/users.type'
import type { ProviderProfile } from '@/lib/api/services/providers/providers.type'
import { useAuth } from '@/lib/context/auth-context'
import {
  Loader2,
  Save,
  CheckCircle2,
  User as UserIcon,
  Camera,
  Trash2,
} from 'lucide-react'

const INPUT_CLS =
  'w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none transition-colors'

/* ─── Section wrapper ─────────────────────────────────── */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 space-y-4">
      <h3 className="font-bold text-sm text-foreground border-b border-border pb-3">{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

/* ─── Profile Image Uploader ──────────────────────────── */
function ProfileImageUploader({ user, onUpdated }: { user: User; onUpdated: (u: User) => void }) {
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const updated = await updateMyProfileImage(file)
      onUpdated(updated)
    } catch { /* silent */ } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleRemove = async () => {
    setUploading(true)
    try {
      const updated = await removeMyProfileImage()
      onUpdated(updated)
    } catch { /* silent */ } finally {
      setUploading(false)
    }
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
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Loader2 className="size-5 animate-spin text-white" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-60"
        >
          <Camera className="size-3.5" />
          تغيير الصورة
        </button>
        {user.profileImage && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="flex items-center gap-1.5 rounded-xl border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors disabled:opacity-60"
          >
            <Trash2 className="size-3.5" />
            حذف الصورة
          </button>
        )}
      </div>
    </div>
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
    } catch {
      setError('تعذّر تحميل بيانات الملف الشخصي')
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
    } catch {
      setError('حدث خطأ أثناء حفظ البيانات')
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">الملف الشخصي</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            تعديل بياناتك التي تظهر للعميلات في المنصة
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

      {error && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-400">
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

            <Field label="البريد الإلكتروني" hint="لا يمكن تغيير البريد الإلكتروني">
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
        </>
      )}
    </div>
  )
}
