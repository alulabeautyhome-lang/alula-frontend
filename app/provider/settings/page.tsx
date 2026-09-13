'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProviderStore } from '@/lib/providers/provider-context'
import { mockTermsInfo } from '@/lib/mock/data'
import {
  Settings,
  Lock,
  Bell,
  FileText,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Mail,
  Phone,
} from 'lucide-react'

export default function ProviderSettingsPage() {
  const router = useRouter()
  const { provider, showToast } = useProviderStore()

  // Change password form state
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Notification toggles state
  const [notifySms, setNotifySms] = useState(true)
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyNewBooking, setNotifyNewBooking] = useState(true)

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPassword || newPassword.length < 8) {
      showToast('كلمة المرور يجب أن تكون ٨ أحرف على الأقل')
      return
    }
    if (newPassword !== confirmPassword) {
      showToast('كلمتا المرور غير متطابقتين')
      return
    }
    showToast('تم تغيير كلمة المرور بنجاح')
    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const handleLogout = () => {
    router.push('/')
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="border-b border-border/80 pb-6">
        <h1 className="font-serif text-3xl font-bold text-foreground">إعدادات الحساب والأمان</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          إدارة تفاصيل الدخول، تفضيلات التنبيهات، والشروط والأحكام الخاصة بالخبيرة
        </p>
      </div>

      {/* Account Info Card */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h3 className="font-serif text-xl font-bold flex items-center gap-2">
          <Mail className="size-5 text-primary" />
          معلومات الحساب والتواصل
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl bg-muted/40 p-4 border border-border space-y-1">
            <span className="text-muted-foreground block text-[11px]">البريد الإلكتروني المسجّل:</span>
            <span className="font-bold text-foreground text-sm">{provider.email}</span>
          </div>

          <div className="rounded-2xl bg-muted/40 p-4 border border-border space-y-1">
            <span className="text-muted-foreground block text-[11px]">رقم الجوال لتلقي التنبيهات:</span>
            <span className="font-bold text-foreground text-sm" dir="ltr">{provider.phone}</span>
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <form onSubmit={handleChangePasswordSubmit} className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h3 className="font-serif text-xl font-bold flex items-center gap-2">
          <Lock className="size-5 text-primary" />
          تغيير كلمة المرور
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1">كلمة المرور الحالية</label>
            <input
              type="password"
              value={oldPassword}
              onChange={e => setOldPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-border bg-card p-3 text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1">كلمة المرور الجديدة</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="٨ أحرف على الأقل"
              className="w-full rounded-2xl border border-border bg-card p-3 text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1">تأكيد كلمة المرور</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="أعيدي الكتابة"
              className="w-full rounded-2xl border border-border bg-card p-3 text-xs focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-sm"
        >
          تحديث كلمة المرور
        </button>
      </form>

      {/* Preferences Section (Notifications placeholder) */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h3 className="font-serif text-xl font-bold flex items-center gap-2">
          <Bell className="size-5 text-primary" />
          تفضيلات التنبيهات والرسائل
        </h3>

        <div className="space-y-3 text-xs">
          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-border bg-muted/20 cursor-pointer">
            <div>
              <span className="font-bold text-foreground block">تنبيهات SMS للحجوزات الجديدة</span>
              <span className="text-muted-foreground text-[11px]">إرسال رسالة نصية قصيرة فور تلقي طلب حجز في العلا</span>
            </div>
            <input
              type="checkbox"
              checked={notifySms}
              onChange={e => setNotifySms(e.target.checked)}
              className="size-4 text-primary rounded border-border focus:ring-primary"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-2xl border border-border bg-muted/20 cursor-pointer">
            <div>
              <span className="font-bold text-foreground block">إشعارات البريد الإلكتروني</span>
              <span className="text-muted-foreground text-[11px]">استلام ملخص الحجوزات والفواتير عبر الإيميل</span>
            </div>
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={e => setNotifyEmail(e.target.checked)}
              className="size-4 text-primary rounded border-border focus:ring-primary"
            />
          </label>
        </div>
      </div>

      {/* Terms Info Section */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-3">
        <h3 className="font-serif text-xl font-bold flex items-center gap-2">
          <FileText className="size-5 text-primary" />
          الشروط والأحكام الموافَق عليها
        </h3>

        <div className="rounded-2xl bg-secondary/50 p-4 border border-border text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-foreground">إصدار الشروط الأحكام: v{provider.termsAcceptedVersion}</span>
            <span className="text-emerald-700 bg-emerald-50 font-semibold px-2.5 py-0.5 rounded-full">
              موافق عليها ✓
            </span>
          </div>
          <p className="text-muted-foreground text-[11px]">تاريخ الموافقة: {provider.termsAcceptedDate}</p>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-3xl border border-rose-200 bg-rose-50 dark:bg-rose-950/20 p-6 space-y-4">
        <h3 className="font-serif text-xl font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <AlertTriangle className="size-5" />
          منطقة الحساب الخطر
        </h3>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-bold text-rose-800 dark:text-rose-300">تسجيل الخروج من الجلسة</p>
            <p className="text-rose-600/80 text-[11px]">سيتم توجيهك للصفحة الرئيسية للمنصة</p>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-xs font-bold text-white hover:bg-rose-700"
          >
            <LogOut className="size-4" />
            تسجيل الخروج
          </button>
        </div>
      </div>
    </div>
  )
}
