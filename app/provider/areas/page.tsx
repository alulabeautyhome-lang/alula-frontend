'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  getMyProviderProfile,
  updateMyProviderProfile,
} from '@/lib/api/services/providers/providers.service'
import { getCities } from '@/lib/api/services/cities/cities.service'
import type { ServiceMode, ProviderProfile } from '@/lib/api/services/providers/providers.type'
import type { City } from '@/lib/api/services/cities/cities.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'
import {
  Loader2,
  Save,
  CheckCircle2,
  MapPin,
  Home,
  Building2,
  Crosshair,
  ChevronDown,
} from 'lucide-react'

/* ─── ServiceMode options ─────────────────────────────── */
const SERVICE_MODES: { value: ServiceMode; label: string; desc: string; icon: React.ElementType }[] = [
  {
    value: 'CLIENT_HOME',
    label: 'منزل العميلة',
    desc: 'تنتقلين إلى منزل العميلة لتقديم الخدمة',
    icon: Home,
  },
  {
    value: 'HOME',
    label: 'منزل الخبيرة',
    desc: 'تستقبلين العميلات في منزلك',
    icon: Home,
  },
  {
    value: 'SALON',
    label: 'الصالون',
    desc: 'تقديم الخدمة في صالون محدد',
    icon: Building2,
  },
  {
    value: 'HOME_AND_CLIENT_HOME',
    label: 'منزل الخبيرة ومنزل العميلة',
    desc: 'تقدمين الخدمة في منزلك أو عند العميلة',
    icon: MapPin,
  },
]

/* Whether this mode requires a fixed location on the map */
function requiresLocation(mode: ServiceMode | null): boolean {
  return mode !== null && mode !== 'CLIENT_HOME'
}

/* ─── Simple Leaflet map (loaded dynamically to avoid SSR issues) ─── */
function LocationPicker({
  lat,
  lng,
  onPick,
}: {
  lat: number | null
  lng: number | null
  onPick: (lat: number, lng: number) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null)
  // Keep a stable ref to onPick to avoid re-running the init effect
  const onPickRef = useRef(onPick)
  useEffect(() => { onPickRef.current = onPick }, [onPick])

  const DEFAULT_LAT = 26.6100
  const DEFAULT_LNG = 37.9222

  useEffect(() => {
    let isMounted = true

    if (!containerRef.current) return

    import('leaflet').then(L => {
      if (!isMounted || !containerRef.current) return

      // Guard: if Leaflet already initialised this exact DOM node or mapRef exists
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((containerRef.current as any)._leaflet_id) {
        if (mapRef.current) {
          mapRef.current.remove()
          mapRef.current = null
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (containerRef.current as any)._leaflet_id
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      const initLat = lat ?? DEFAULT_LAT
      const initLng = lng ?? DEFAULT_LNG

      const map = L.map(containerRef.current, { attributionControl: true }).setView([initLat, initLng], 14)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map)

      const marker = L.marker([initLat, initLng], { draggable: true }).addTo(map)

      marker.on('dragend', () => {
        const pos = marker.getLatLng()
        onPickRef.current(pos.lat, pos.lng)
      })

      map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
        marker.setLatLng([e.latlng.lat, e.latlng.lng])
        onPickRef.current(e.latlng.lat, e.latlng.lng)
      })

      mapRef.current = map
      markerRef.current = marker
    })

    return () => {
      isMounted = false
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // only on mount/unmount

  // Sync external lat/lng changes to the marker (e.g. geolocation, manual inputs)
  useEffect(() => {
    if (markerRef.current && lat !== null && lng !== null) {
      markerRef.current.setLatLng([lat, lng])
      mapRef.current?.setView([lat, lng], 14)
    }
  }, [lat, lng])

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        style={{ height: 320, borderRadius: '1rem', zIndex: 0 }}
        className="w-full border border-border overflow-hidden"
      />
      {lat !== null && lng !== null && (
        <p className="text-2xs text-muted-foreground text-center">
          الموقع المحدد: {Number(lat).toFixed(6)}, {Number(lng).toFixed(6)}
        </p>
      )}
    </div>
  )
}

/* ─── Main Page ───────────────────────────────────────── */
export default function ProviderAreasPage() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [selectedCityId, setSelectedCityId] = useState('')
  const [serviceMode, setServiceMode] = useState<ServiceMode | null>(null)
  const [salonName, setSalonName] = useState('')
  const [locationAddress, setLocationAddress] = useState('')
  const [locationLat, setLocationLat] = useState<number | null>(null)
  const [locationLng, setLocationLng] = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, c] = await Promise.all([getMyProviderProfile(), getCities()])
      setProfile(p)
      setCities(c)

      setSelectedCityId(p.serviceCityId ?? '')
      setServiceMode(p.serviceMode ?? null)
      setSalonName(p.salonName ?? '')
      setLocationAddress(p.locationAddress ?? '')
      const rawLat = p.locationLatitude
      const rawLng = p.locationLongitude
      setLocationLat(rawLat !== null && rawLat !== undefined ? Number(rawLat) : null)
      setLocationLng(rawLng !== null && rawLng !== undefined ? Number(rawLng) : null)
    } catch {
      setError('تعذّر تحميل البيانات، يرجى المحاولة مجدداً')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleGeolocate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(pos => {
      setLocationLat(pos.coords.latitude)
      setLocationLng(pos.coords.longitude)
    })
  }

  const handleSave = async () => {
    if (!serviceMode) { setError('يرجى تحديد مكان تقديم الخدمة'); return }
    if (!selectedCityId) { setError('يرجى اختيار المدينة'); return }

    // When mode requires location, ensure we have coordinates.
    // If user never touched the map we use the defaults (Al Ula city centre).
    const DEFAULT_LAT = 26.6100
    const DEFAULT_LNG = 37.9222

    const finalLat = requiresLocation(serviceMode) ? (locationLat ?? DEFAULT_LAT) : undefined
    const finalLng = requiresLocation(serviceMode) ? (locationLng ?? DEFAULT_LNG) : undefined

    setSaving(true)
    setError(null)
    try {
      await updateMyProviderProfile({
        serviceCityId: selectedCityId,
        serviceMode,
        salonName: salonName || undefined,
        locationAddress: locationAddress || undefined,
        locationLatitude: finalLat,
        locationLongitude: finalLng,
      })
      // Persist resolved coords back to state
      if (finalLat !== undefined) setLocationLat(finalLat)
      if (finalLng !== undefined) setLocationLng(finalLng)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">جاري تحميل البيانات...</p>
      </div>
    )
  }

  const showMap = serviceMode !== null && requiresLocation(serviceMode)

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">المدينة ومكان الخدمة</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            حددي المدينة التي تعملين فيها وطريقة تقديم خدماتك
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : saved ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ التغييرات'}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: City + Service Mode */}
        <div className="space-y-5">
          {/* City selector */}
          <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-foreground">المدينة</h2>
            <div className="relative">
              <select
                value={selectedCityId}
                onChange={e => setSelectedCityId(e.target.value)}
                className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                <option value="">— اختاري المدينة —</option>
                {cities
                  .filter(c => c.isActive)
                  .map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Service Mode */}
          <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-foreground">مكان تقديم الخدمة</h2>
            <div className="grid grid-cols-1 gap-2">
              {SERVICE_MODES.map(mode => {
                const Icon = mode.icon
                const isSelected = serviceMode === mode.value
                return (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() => {
                      setServiceMode(mode.value)
                      setSaved(false)
                      // Pre-fill default coordinates when switching to a mode that needs location
                      if (requiresLocation(mode.value) && locationLat === null) {
                        setLocationLat(26.6100)
                        setLocationLng(37.9222)
                      }
                    }}
                    className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-start transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <div
                      className={`rounded-xl p-2 shrink-0 mt-0.5 ${
                        isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                        {mode.label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{mode.desc}</p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="size-4 text-primary ms-auto shrink-0 mt-0.5" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Salon name */}
          {serviceMode === 'SALON' && (
            <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-foreground">
                اسم الصالون
              </h2>
              <input
                type="text"
                value={salonName}
                onChange={e => setSalonName(e.target.value)}
                placeholder="اسم الصالون"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Right: Map */}
        <div className="space-y-4">
          {showMap ? (
            <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">تحديد الموقع على الخريطة</h2>
                <button
                  type="button"
                  onClick={handleGeolocate}
                  className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <Crosshair className="size-3.5" />
                  موقعي الحالي
                </button>
              </div>

              <p className="text-xs text-muted-foreground">
                انقري على الخريطة أو اسحبي العلامة لتحديد موقع الخدمة بدقة
              </p>

              {/* Leaflet CSS */}
              <link
                rel="stylesheet"
                href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
              />

              <LocationPicker
                key={serviceMode}
                lat={locationLat}
                lng={locationLng}
                onPick={(lat, lng) => {
                  setLocationLat(lat)
                  setLocationLng(lng)
                  setSaved(false)
                }}
              />


              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">خط العرض (Latitude)</label>
                  <input
                    type="number"
                    step="any"
                    value={locationLat ?? ''}
                    onChange={e => setLocationLat(e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder="26.6100"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">خط الطول (Longitude)</label>
                  <input
                    type="number"
                    step="any"
                    value={locationLng ?? ''}
                    onChange={e => setLocationLng(e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder="37.9222"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : serviceMode === 'CLIENT_HOME' ? (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-8 flex flex-col items-center justify-center text-center gap-3 h-full min-h-[200px]">
              <Home className="size-8 text-muted-foreground" />
              <p className="text-sm font-bold text-foreground">الخدمة في منزل العميلة</p>
              <p className="text-xs text-muted-foreground max-w-xs">
                لا يلزم تحديد موقع ثابت — ستنتقلين إلى موقع العميلة عند الحجز
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-8 flex flex-col items-center justify-center text-center gap-3 h-full min-h-[200px]">
              <MapPin className="size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">اختاري مكان تقديم الخدمة أولاً</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
