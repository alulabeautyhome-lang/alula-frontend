'use client'

import React, { useEffect, useState } from 'react'
import { getMyProviderProfile, updateMyProviderProfile } from '@/lib/api/services/providers/providers.service'
import { getCities } from '@/lib/api/services/cities/cities.service'
import type { ProviderProfile } from '@/lib/api/services/providers/providers.type'
import { Loader2, CheckCircle2, MapPin, Map as MapIcon, AlertCircle } from 'lucide-react'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'

export function LocationTab() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [cities, setCities] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Form states
  const [serviceCityId, setServiceCityId] = useState('')
  const [locationAddress, setLocationAddress] = useState('')
  const [locationLatitude, setLocationLatitude] = useState<string>('')
  const [locationLongitude, setLocationLongitude] = useState<string>('')

  useEffect(() => {
    async function loadData() {
      try {
        const [profileData, citiesData] = await Promise.all([
          getMyProviderProfile(),
          getCities()
        ])
        setProfile(profileData)
        setCities(citiesData)
        
        setServiceCityId(profileData.serviceCityId || '')
        setLocationAddress(profileData.locationAddress || '')
        setLocationLatitude(profileData.locationLatitude?.toString() || '')
        setLocationLongitude(profileData.locationLongitude?.toString() || '')
      } catch (error) {
        console.error('Failed to load location data:', error)
        setErrorMsg(getErrorMessage(error, 'تعذّر تحميل بيانات الموقع'))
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
        serviceCityId,
        locationAddress,
        locationLatitude: locationLatitude ? parseFloat(locationLatitude) : undefined,
        locationLongitude: locationLongitude ? parseFloat(locationLongitude) : undefined,
      })
      setSuccessMsg('تم تحديث بيانات الموقع بنجاح!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) {
      console.error('Failed to update location:', error)
      setErrorMsg(getErrorMessage(error, 'فشل تحديث بيانات الموقع'))
    } finally {
      setSaving(false)
    }
  }

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationLatitude(position.coords.latitude.toString())
          setLocationLongitude(position.coords.longitude.toString())
        },
        (error) => {
          console.error("Error getting location", error)
          alert("لا يمكن تحديد الموقع. يرجى التأكد من إعطاء الصلاحيات اللازمة.")
        }
      )
    }
  }

  if (loading) {
    return <div className="flex justify-center p-10"><Loader2 className="size-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold font-serif mb-6 text-foreground flex items-center gap-2">
        <MapPin className="size-5 text-primary" />
        المدينة وتحديد الموقع
      </h2>
      
      {errorMsg && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive flex items-center gap-3">
          <AlertCircle className="size-5" />
          <span className="font-semibold text-sm">{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 bg-success/10 border border-success/20 rounded-xl text-success flex items-center gap-3">
          <CheckCircle2 className="size-5" />
          <span className="font-semibold text-sm">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">مدينة تقديم الخدمة</label>
          <select
            value={serviceCityId}
            onChange={(e) => setServiceCityId(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            required
          >
            <option value="">اختاري المدينة...</option>
            {cities.map(city => (
              <option key={city.id} value={city.id}>{city.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">العنوان بالتفصيل</label>
          <input
            type="text"
            value={locationAddress}
            onChange={(e) => setLocationAddress(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            placeholder="مثال: شارع الملك عبدالله، بجوار..."
          />
        </div>

        <div className="p-5 border border-border rounded-2xl bg-muted/30 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <MapIcon className="size-4" />
              تحديد الإحداثيات (لخرائط جوجل)
            </label>
            <button
              type="button"
              onClick={handleGetCurrentLocation}
              className="text-xs font-bold text-primary hover:underline"
            >
              استخدام موقعي الحالي
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">خط العرض (Latitude)</span>
              <input
                type="text"
                value={locationLatitude}
                onChange={(e) => setLocationLatitude(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all dir-ltr"
                placeholder="26.xxxxxx"
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">خط الطول (Longitude)</span>
              <input
                type="text"
                value={locationLongitude}
                onChange={(e) => setLocationLongitude(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all dir-ltr"
                placeholder="37.xxxxxx"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all disabled:opacity-70 flex items-center gap-2"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          حفظ الموقع
        </button>
      </form>
    </div>
  )
}
