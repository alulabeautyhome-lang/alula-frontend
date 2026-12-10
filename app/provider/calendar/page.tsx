'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { getMyWorkingHours, updateMyWorkingHours } from '@/lib/api/services/providers/providers.service'
import type { WorkingHour, UpdateWorkingHoursData } from '@/lib/api/services/providers/providers.type'
import { Loader2, Save, Clock, CheckCircle2 } from 'lucide-react'

const DAY_NAMES: Record<number, string> = {
  0: 'الأحد',
  1: 'الاثنين',
  2: 'الثلاثاء',
  3: 'الأربعاء',
  4: 'الخميس',
  5: 'الجمعة',
  6: 'السبت',
}

function buildFullWeek(hours: WorkingHour[]): WorkingHour[] {
  return Array.from({ length: 7 }, (_, i) => {
    const found = hours.find(h => h.dayOfWeek === i)
    return found ?? {
      id: `temp-${i}`,
      dayOfWeek: i,
      isActive: false,
      startTime: '09:00',
      endTime: '17:00',
    }
  })
}

export default function ProviderCalendarPage() {
  const [days, setDays] = useState<WorkingHour[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await getMyWorkingHours()
      setDays(buildFullWeek(data))
    } catch {
      setLoadError('تعذّر تحميل بيانات أوقات العمل')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const toggleDay = (index: number) => {
    setDays(prev =>
      prev.map(d => d.dayOfWeek === index ? { ...d, isActive: !d.isActive } : d)
    )
    setSaved(false)
  }

  const updateTime = (index: number, field: 'startTime' | 'endTime', value: string) => {
    setDays(prev =>
      prev.map(d => d.dayOfWeek === index ? { ...d, [field]: value } : d)
    )
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      const payload: UpdateWorkingHoursData = {
        workingHours: days.map(d => ({
          dayOfWeek: d.dayOfWeek,
          isActive: d.isActive,
          startTime: d.isActive ? (d.startTime ?? undefined) : undefined,
          endTime: d.isActive ? (d.endTime ?? undefined) : undefined,
        })),
      }
      const updated = await updateMyWorkingHours(payload)
      setDays(buildFullWeek(updated))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setSaveError('حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">جاري تحميل أوقات العمل...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">أوقات العمل الأسبوعية</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            فعّلي أيام عملك وحددي ساعات الدوام لكل يوم
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : saved ? <CheckCircle2 className="size-4" /> : <Save className="size-4" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ' : 'حفظ التغييرات'}
        </button>
      </div>

      {loadError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive flex items-center justify-between">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold underline ms-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {saveError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {saveError}
        </div>
      )}

      {/* Days */}
      <div className="space-y-3">
        {days.map(day => (
          <div
            key={day.dayOfWeek}
            className={`rounded-2xl border transition-all duration-200 ${
              day.isActive ? 'border-primary/30 bg-primary/5' : 'border-border bg-card'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5">

              {/* Day name + toggle */}
              <div className="flex items-center justify-between sm:justify-start sm:w-44 shrink-0 gap-4">
                <span className={`text-sm font-bold w-16 ${day.isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {DAY_NAMES[day.dayOfWeek]}
                </span>

                {/* Toggle switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={day.isActive}
                  onClick={() => toggleDay(day.dayOfWeek)}
                  className={`relative flex items-center h-7 w-14 shrink-0 cursor-pointer rounded-full transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    day.isActive ? 'bg-primary' : 'bg-muted-foreground/25'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-6 w-6 rounded-full bg-card shadow-md transition-all duration-300 ${
                      day.isActive ? 'translate-x-[1.75rem] rtl:-translate-x-[1.75rem]' : 'translate-x-0.5 rtl:-translate-x-0.5'
                    }`}
                  />
                  <span className={`absolute text-2xs font-bold transition-opacity ${day.isActive ? 'right-2 text-primary-foreground opacity-100' : 'opacity-0'}`}>
                    ON
                  </span>
                  <span className={`absolute text-2xs font-bold text-muted-foreground transition-opacity ${!day.isActive ? 'left-2 opacity-100' : 'opacity-0'}`}>
                    OFF
                  </span>
                </button>
              </div>

              {/* Hours or off-label */}
              <div className="flex-1">
                {day.isActive ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Clock className="size-3.5 text-muted-foreground shrink-0" />
                      <span className="text-xs text-muted-foreground">من</span>
                      <input
                        type="time"
                        value={day.startTime ?? '09:00'}
                        onChange={e => updateTime(day.dayOfWeek, 'startTime', e.target.value)}
                        className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">إلى</span>
                      <input
                        type="time"
                        value={day.endTime ?? '17:00'}
                        onChange={e => updateTime(day.dayOfWeek, 'endTime', e.target.value)}
                        className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground font-medium">
                    إجازة
                  </span>
                )}
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
