'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/context/auth-context'
import { updateMyProfile, updateMyPassword } from '@/lib/api/services/users/users.service'
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  AlertCircle,
  Lock,
  Save,
  KeyRound,
  BadgeCheck,
  ShieldCheck
} from 'lucide-react'

export default function PersonalProfilePage() {
  const { user, isLoading: isAuthLoading, updateUser } = useAuth()

  // Personal Info Form State
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null)
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null)

  // Password Change Form State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null)
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string | null>(null)

  // Sync user state to inputs
  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setEmail(user.email || '')
      setPhone(user.phone || '')
    }
  }, [user])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSavingProfile(true)
    setProfileSuccessMsg(null)
    setProfileErrorMsg(null)

    try {
      const profilePayload: Parameters<typeof updateMyProfile>[0] = {
        name: name.trim(),
        email: email.trim(),
      }

      if (phone && phone.trim()) {
        profilePayload.phone = phone.trim()
      }

      const updatedUser = await updateMyProfile(profilePayload)

      // Sync updated profile to AuthContext state & LocalStorage
      updateUser({
        name: updatedUser.name || name,
        email: updatedUser.email || email,
        phone: updatedUser.phone !== undefined ? updatedUser.phone : (phone.trim() || null),
      })

      setProfileSuccessMsg('تم حفظ البيانات الشخصية بنجاح!')
    } catch (err: any) {
      console.error('Failed to update profile:', err)
      const msg = err.response?.data?.message || 'حدث خطأ أثناء حفظ التغييرات. يرجى المحاولة لاحقاً.'
      setProfileErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword || !newPassword) {
      setPasswordErrorMsg('يرجى ملء جميع حقول كلمة المرور.')
      return
    }

    setIsSavingPassword(true)
    setPasswordSuccessMsg(null)
    setPasswordErrorMsg(null)

    try {
      const res = await updateMyPassword({
        currentPassword,
        newPassword,
      })

      setPasswordSuccessMsg(res.message || 'تم تحديث كلمة المرور بنجاح!')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err: any) {
      console.error('Failed to update password:', err)
      const msg = err.response?.data?.message || 'فشل تحديث كلمة المرور. تحقق من كلمة المرور الحالية.'
      setPasswordErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setIsSavingPassword(false)
    }
  }

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'PROVIDER':
        return 'مقدمة خدمة (PROVIDER)'
      case 'ADMIN':
        return 'مدير المنصة (ADMIN)'
      case 'CUSTOMER':
      default:
        return 'عميل (CUSTOMER)'
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile Edit Form Card */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
          <div>
            <h3 className="font-serif text-lg font-semibold">تعديل المعلومات الشخصية</h3>
            <p className="text-xs text-muted-foreground mt-0.5">يمكنك تعديل بياناتك الشخصية وحفظ التغييرات</p>
          </div>
          <UserIcon className="size-5 text-primary" />
        </div>

        {isAuthLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            {profileSuccessMsg && (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-600">
                <CheckCircle2 className="size-5 shrink-0" />
                <span>{profileSuccessMsg}</span>
              </div>
            )}

            {profileErrorMsg && (
              <div className="flex items-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm font-medium text-destructive">
                <AlertCircle className="size-5 shrink-0" />
                <span>{profileErrorMsg}</span>
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Name (Editable) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <UserIcon className="size-3.5 text-primary" /> الاسم الكامل
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="أدخل الاسم الكامل"
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Email (Editable) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Mail className="size-3.5 text-primary" /> البريد الإلكتروني
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@domain.com"
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground dir-ltr text-right transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Phone (Editable & Optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Phone className="size-3.5 text-primary" /> رقم الجوال
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xxxxxxxx (اختياري)"
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground dir-ltr text-right transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Created At (Read-only) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-primary" /> تاريخ إنشاء الحساب
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ar-SA') : 'غير متوفر'}
                  className="w-full rounded-xl border border-border/80 bg-muted/40 px-4 py-2.5 text-sm font-medium text-muted-foreground cursor-not-allowed"
                />
              </div>

              {/* Role (Read-only - Requested strictly by user) */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <BadgeCheck className="size-3.5 text-primary" /> نوع الحساب / الرتبة (Role)
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground flex items-center gap-1 bg-muted/80 px-2.5 py-0.5 rounded-full border border-border">
                    <Lock className="size-3 text-muted-foreground" /> غير قابل للتعديل
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={getRoleLabel(user?.role)}
                    className="w-full rounded-xl border border-border/80 bg-muted/40 px-4 py-2.5 text-sm font-semibold text-foreground/80 cursor-not-allowed select-none"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/60" />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>جاري الحفظ...</span>
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    <span>حفظ التغييرات</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Password Change Card */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
          <div>
            <h3 className="font-serif text-lg font-semibold">تغيير كلمة المرور</h3>
            <p className="text-xs text-muted-foreground mt-0.5">تحديث كلمة المرور لحماية حسابك</p>
          </div>
          <KeyRound className="size-5 text-primary" />
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-6">
          {passwordSuccessMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-600">
              <CheckCircle2 className="size-5 shrink-0" />
              <span>{passwordSuccessMsg}</span>
            </div>
          )}

          {passwordErrorMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm font-medium text-destructive">
              <AlertCircle className="size-5 shrink-0" />
              <span>{passwordErrorMsg}</span>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">كلمة المرور الحالية</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">كلمة المرور الجديدة</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSavingPassword}
              className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-6 py-2.5 text-sm font-semibold text-primary transition-all hover:bg-primary/20 disabled:opacity-50"
            >
              {isSavingPassword ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>جاري التحديث...</span>
                </>
              ) : (
                <>
                  <KeyRound className="size-4" />
                  <span>تحديث كلمة المرور</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Account Status Card */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
          <div>
            <h3 className="font-serif text-lg font-semibold">حالة الحساب والأمان</h3>
            <p className="text-xs text-muted-foreground mt-0.5">تفاصيل صلاحيات الحساب والاعتماد الرسمي</p>
          </div>
          <ShieldCheck className="size-5 text-primary" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-5 space-y-2">
            <span className="text-xs text-muted-foreground font-medium">حالة تفعيل الحساب (isActive)</span>
            <div className="flex items-center gap-2">
              {user?.isActive !== false ? (
                <>
                  <CheckCircle2 className="size-5 text-emerald-500" />
                  <span className="font-bold text-emerald-600 text-sm">مفعل (Active)</span>
                </>
              ) : (
                <>
                  <XCircle className="size-5 text-destructive" />
                  <span className="font-bold text-destructive text-sm">غير مفعل (Inactive)</span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5 space-y-2">
            <span className="text-xs text-muted-foreground font-medium flex items-center justify-between">
              <span>نوع ورتبة الحساب (Role)</span>
              <Lock className="size-3.5 text-muted-foreground" />
            </span>
            <p className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <BadgeCheck className="size-4 text-primary" />
              {getRoleLabel(user?.role)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
