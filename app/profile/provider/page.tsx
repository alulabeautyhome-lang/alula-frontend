'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { getCities } from '@/lib/api/services/cities/cities.service'
import { getMyProviderProfile, updateMyProviderProfile } from '@/lib/api/services/providers/providers.service'
import type { City } from '@/lib/api/services/cities/cities.type'
import type { UpdateProviderProfileData, ServiceMode } from '@/lib/api/services/providers/providers.type'
import {
  Building2,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

const MapLocationPicker = dynamic(() => import('../../../components/ui/map-location-picker'), { 
  ssr: false, 
  loading: () => <div className="h-[300px] w-full rounded-xl bg-muted animate-pulse flex items-center justify-center text-muted-foreground text-sm">جاري تحميل الخريطة...</div> 
})

export default function ProviderLocationPage() {
  const [cities, setCities] = useState<City[]>([])
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  
  const [profile, setProfile] = useState<UpdateProviderProfileData>({
    bio: '',
    serviceMode: 'SALON',
    serviceCityId: '',
    locationLatitude: undefined,
    locationLongitude: undefined,
    salonName: ''
  })
  
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      setErrorMsg(null)
      try {
        const [citiesRes, profileRes] = await Promise.all([
          getCities(),
          getMyProviderProfile().catch(() => null)
        ])
        setCities(citiesRes)
        
        if (profileRes) {
          setProfile({
            bio: profileRes.bio || '',
            serviceMode: profileRes.serviceMode || 'SALON',
            serviceCityId: profileRes.serviceCityId || (citiesRes[0]?.id ?? ''),
            locationLatitude: profileRes.locationLatitude ? Number(profileRes.locationLatitude) : undefined,
            locationLongitude: profileRes.locationLongitude ? Number(profileRes.locationLongitude) : undefined,
            salonName: profileRes.salonName || ''
          })
        } else if (citiesRes.length > 0) {
          setProfile(p => ({ ...p, serviceCityId: citiesRes[0].id }))
        }
      } catch (err) {
        console.error('Failed to load data:', err)
        setErrorMsg('تعذر تحميل البيانات. الرجاء المحاولة مرة أخرى.')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      const payload = { ...profile }
      if (payload.serviceMode === 'CLIENT_HOME') {
        payload.locationLatitude = undefined
        payload.locationLongitude = undefined
      }

      await updateMyProviderProfile(payload)
      setSuccessMsg('تم حفظ بيانات مزود الخدمة بنجاح.')
    } catch (err) {
      console.error('Failed to update profile:', err)
      setErrorMsg('حدث خطأ أثناء حفظ البيانات.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Provider Profile Form Card */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
          <div>
            <h3 className="font-serif text-lg font-semibold">بيانات مزود الخدمة</h3>
            <p className="text-xs text-muted-foreground mt-0.5">تحديث معلومات الحساب الخاصة بتقديم الخدمات</p>
          </div>
          <Building2 className="size-5 text-primary" />
        </div>

        {errorMsg && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="size-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        
        {successMsg && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-600">
            <CheckCircle2 className="size-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium">نمط تقديم الخدمة <span className="text-destructive">*</span></label>
                <select
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={profile.serviceMode || 'SALON'}
                  onChange={(e) => setProfile({ ...profile, serviceMode: e.target.value as ServiceMode })}
                  required
                >
                  <option value="SALON">صالون / مركز (SALON)</option>
                  <option value="HOME">خدمة منزلية للخبيرة (HOME)</option>
                  <option value="CLIENT_HOME">زيارة منزلية للعميلة (CLIENT_HOME)</option>
                  <option value="HOME_AND_CLIENT_HOME">منزلي وزيارة (HOME_AND_CLIENT_HOME)</option>
                </select>
              </div>

              {profile.serviceMode === 'SALON' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">اسم الصالون (إن وجد)</label>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={profile.salonName || ''}
                    onChange={(e) => setProfile({ ...profile, salonName: e.target.value })}
                    placeholder="ادخلي اسم الصالون"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">مدينة تقديم الخدمة <span className="text-destructive">*</span></label>
                <select
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={profile.serviceCityId || ''}
                  onChange={(e) => setProfile({ ...profile, serviceCityId: e.target.value })}
                  required
                >
                  <option value="" disabled>اختاري المدينة</option>
                  {cities.map(city => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {profile.serviceMode !== 'CLIENT_HOME' && (
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="size-4 text-primary" /> تحديد موقع تقديم الخدمة على الخريطة
                </label>
                <p className="text-xs text-muted-foreground pb-2">انقري على الخريطة لتحديد موقع تقديم الخدمة الخاص بك بشكل دقيق.</p>
                <MapLocationPicker 
                  position={
                    profile.locationLatitude && profile.locationLongitude 
                      ? { lat: Number(profile.locationLatitude), lng: Number(profile.locationLongitude) } 
                      : null
                  }
                  onChange={({ lat, lng }: { lat: number, lng: number }) => {
                    setProfile(prev => ({
                      ...prev,
                      locationLatitude: lat,
                      locationLongitude: lng
                    }))
                  }}
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">نبذة تعريفية (Bio)</label>
              <textarea
                className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none min-h-[100px]"
                value={profile.bio || ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                placeholder="تحدثي عن خبراتك وخدماتك..."
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSaving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                حفظ البيانات
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
