'use client'

import React, { useEffect, useState } from 'react'
import { getMyWorkingHours, updateMyWorkingHours } from '@/lib/api/services/providers/providers.service'
import type { WorkingHour } from '@/lib/api/services/providers/providers.type'
import { Loader2, CheckCircle2, Clock } from 'lucide-react'

const DAYS_OF_WEEK = [
  { value: 0, label: 'الأحد' },
  { value: 1, label: 'الإثنين' },
  { value: 2, label: 'الثلاثاء' },
  { value: 3, label: 'الأربعاء' },
  { value: 4, label: 'الخميس' },
  { value: 5, label: 'الجمعة' },
  { value: 6, label: 'السبت' },
]

export function WorkingHoursTab() {
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getMyWorkingHours()
        setWorkingHours(data)
      } catch (error) {
        console.error('Failed to load working hours:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleToggleDay = (dayOfWeek: number) => {
    setWorkingHours(prev => {
      const exists = prev.find(wh => wh.dayOfWeek === dayOfWeek)
      if (exists) {
        return prev.map(wh => wh.dayOfWeek === dayOfWeek ? { ...wh, isActive: !wh.isActive } : wh)
      }
      return [...prev, { id: 'new', dayOfWeek, isActive: true, startTime: '09:00', endTime: '17:00' }]
    })
  }

  const handleTimeChange = (dayOfWeek: number, field: 'startTime' | 'endTime', value: string) => {
    setWorkingHours(prev => prev.map(wh => wh.dayOfWeek === dayOfWeek ? { ...wh, [field]: value } : wh))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccessMsg('')
    try {
      const dataToSubmit = workingHours.map(wh => ({
        dayOfWeek: wh.dayOfWeek,
        isActive: wh.isActive,
        startTime: wh.startTime || undefined,
        endTime: wh.endTime || undefined
      }))
      await updateMyWorkingHours({ workingHours: dataToSubmit })
      setSuccessMsg('تم حفظ أوقات العمل بنجاح!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (error) {
      console.error('Failed to update working hours:', error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center p-10"><Loader2 className="size-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-bold font-serif mb-6 text-foreground flex items-center gap-2">
        <Clock className="size-5 text-primary" />
        أوقات العمل الأسبوعية
      </h2>
      
      {successMsg && (
        <div className="mb-6 p-4 bg-success/10 border border-success/20 rounded-xl text-success flex items-center gap-3">
          <CheckCircle2 className="size-5" />
          <span className="font-semibold text-sm">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="divide-y divide-border border border-border rounded-2xl overflow-hidden">
          {DAYS_OF_WEEK.map(day => {
            const wh = workingHours.find(w => w.dayOfWeek === day.value) || {
              isActive: false, startTime: '', endTime: ''
            }

            return (
              <div key={day.value} className={`p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors ${wh.isActive ? 'bg-card' : 'bg-muted/30'}`}>
                <div className="flex items-center gap-3 w-40">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={wh.isActive}
                      onChange={() => handleToggleDay(day.value)}
                    />
                    <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-card after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-card after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary rtl:peer-checked:after:-translate-x-full"></div>
                  </label>
                  <span className={`text-sm font-semibold ${wh.isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {day.label}
                  </span>
                </div>

                {wh.isActive && (
                  <div className="flex items-center gap-3 flex-1 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">من:</span>
                      <input
                        type="time"
                        value={wh.startTime || ''}
                        onChange={(e) => handleTimeChange(day.value, 'startTime', e.target.value)}
                        className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all dir-ltr"
                        required={wh.isActive}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">إلى:</span>
                      <input
                        type="time"
                        value={wh.endTime || ''}
                        onChange={(e) => handleTimeChange(day.value, 'endTime', e.target.value)}
                        className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all dir-ltr"
                        required={wh.isActive}
                      />
                    </div>
                  </div>
                )}
                
                {!wh.isActive && (
                  <div className="flex-1 text-xs text-muted-foreground font-medium">
                    مغلق - يوم إجازة
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all disabled:opacity-70 flex items-center gap-2"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          حفظ أوقات العمل
        </button>
      </form>
    </div>
  )
}
