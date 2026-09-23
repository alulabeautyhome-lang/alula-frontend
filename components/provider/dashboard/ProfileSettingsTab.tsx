'use client'

import React, { useEffect, useState } from 'react'
import { getMyProviderProfile, updateMyProviderProfile } from '@/lib/api/services/providers/providers.service'
import type { ProviderProfile } from '@/lib/api/services/providers/providers.type'
import { useAuth } from '@/lib/context/auth-context'
import { Loader2, CheckCircle2, User, FileText, AlertCircle } from 'lucide-react'
import { getErrorMessage } from '@/lib/utils'

export function ProfileSettingsTab() {
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Form states
  const [name, setName] = useState(user?.name || '')
  const [bio, setBio] = useState('')
  const [salonName, setSalonName] = useState('')
  const [serviceMode, setServiceMode] = useState<'HOME' | 'CLIENT_HOME' | 'SALON' | 'HOME_AND_CLIENT_HOME'>('CLIENT_HOME')

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getMyProviderProfile()
        setProfile(data)
        setBio(data.bio || '')
        setSalonName(data.salonName || '')
        setServiceMode(data.serviceMode || 'CLIENT_HOME')
      } catch (error) {
        console.error('Failed to load provider profile:', error)
        setErrorMsg(getErrorMessage(error, 'تعذّر تحميل بيانات الملف الشخصي'))
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccessMsg('')
    setErrorMsg('')
    try {
      await updateMyProviderProfile({
        bio,
        salonName,
        serviceMode
      })
      if (name !== user?.name) {
        updateUser({ name })
      }
      setSuccessMsg('تم حفظ التغييرات بنجاح!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) {
      console.error('Failed to update profile:', error)
      setErrorMsg(getErrorMessage(error, 'فشل حفظ التغييرات'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center p-10"><Loader2 className="size-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold font-serif mb-6 text-foreground flex items-center gap-2">
        <User className="size-5 text-primary" />
        المعلومات الشخصية
      </h2>
      
      {errorMsg && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive flex items-center gap-3">
          <AlertCircle className="size-5" />
          <span className="font-semibold text-sm">{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 flex items-center gap-3">
          <CheckCircle2 className="size-5" />
          <span className="font-semibold text-sm">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">الاسم</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FileText className="size-4" />
            نبذة تعريفية (Bio)
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all min-h-[100px]"
            placeholder="اكتبي نبذة مختصرة عن خبرتك وخدماتك..."
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">طريقة تقديم الخدمة</label>
          <select
            value={serviceMode}
            onChange={(e) => setServiceMode(e.target.value as any)}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          >
            <option value="CLIENT_HOME">منزل العميلة</option>
            <option value="HOME">منزلي</option>
            <option value="HOME_AND_CLIENT_HOME">منزلي ومنزل العميلة</option>
            <option value="SALON">صالون</option>
          </select>
        </div>

        {serviceMode === 'SALON' && (
          <div className="space-y-2 animate-fade-in">
            <label className="text-sm font-semibold text-foreground">اسم الصالون</label>
            <input
              type="text"
              value={salonName}
              onChange={(e) => setSalonName(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              placeholder="أدخلي اسم الصالون..."
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all disabled:opacity-70 flex items-center gap-2"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          حفظ التغييرات
        </button>
      </form>
    </div>
  )
}
