'use client'

import { useState, useEffect } from 'react'
import {
  Clock,
  CalendarDays,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Save,
  ToggleLeft,
  ToggleRight,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react'
import {
  getMyWorkingHours,
  updateMyWorkingHours,
} from '@/lib/api/services/providers/providers.service'
import type { WorkingHour } from '@/lib/api/services/providers/providers.type'
import { getErrorMessage } from '@/lib/utils'

const DAY_NAMES: Record<number, string> = {
  0: 'الأحد',
  1: 'الإثنين',
  2: 'الثلاثاء',
  3: 'الأربعاء',
  4: 'الخميس',
  5: 'الجمعة',
  6: 'السبت',
}

const DAY_ABBR: Record<number, string> = {
  0: 'أحد',
  1: 'إثن',
  2: 'ثلا',
  3: 'أرب',
  4: 'خمي',
  5: 'جمع',
  6: 'سبت',
}

// Converts "HH:MM:SS" or "HH:MM" to "HH:MM"
function toTimeInput(val: string | null | undefined): string {
  if (!val) return ''
  return val.slice(0, 5)
}

// Converts 24h "HH:MM" to human-readable Arabic AM/PM string
function formatTime12h(val: string): string {
  if (!val) return ''
  const [hStr, mStr] = val.split(':')
  let h = parseInt(hStr, 10)
  const m = mStr || '00'
  const period = h < 12 ? 'صباحاً' : 'مساءً'
  if (h === 0) h = 12
  else if (h > 12) h -= 12
  return `${h}:${m} ${period}`
}

// Parses 24h "HH:MM" into 12h components for Arabic selectors
function parseTimeTo12h(timeStr: string) {
  if (!timeStr) return { hour: '09', minute: '00', period: 'ص' }
  const [hStr, mStr] = timeStr.split(':')
  let h = parseInt(hStr, 10)
  if (isNaN(h)) h = 9
  const m = mStr || '00'
  const period = h < 12 ? 'ص' : 'م'
  if (h === 0) h = 12
  else if (h > 12) h -= 12
  return {
    hour: String(h).padStart(2, '0'),
    minute: m,
    period,
  }
}

// Formats 12h Arabic choices back to 24h "HH:MM" string
function format12hTo24h(hourStr: string, minuteStr: string, period: string): string {
  let h = parseInt(hourStr, 10)
  if (isNaN(h)) h = 9
  if (period === 'م') {
    if (h < 12) h += 12
  } else {
    if (h === 12) h = 0
  }
  return `${String(h).padStart(2, '0')}:${minuteStr || '00'}`
}

interface ArabicTimePickerProps {
  label: string
  icon: typeof Sun
  value: string
  onChange: (val: string) => void
}

function PremiumTimePicker({ label, icon: Icon, value, onChange }: ArabicTimePickerProps) {
  const { hour, minute, period } = parseTimeTo12h(value)

  const handleHourChange = (newHour: string) => {
    onChange(format12hTo24h(newHour, minute, period))
  }

  const handleMinuteChange = (newMinute: string) => {
    onChange(format12hTo24h(hour, newMinute, period))
  }

  const handlePeriodChange = (newPeriod: string) => {
    onChange(format12hTo24h(hour, minute, newPeriod))
  }

  const hoursList = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
  const minutesList = ['00', '15', '30', '45']

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm space-y-3">
      {/* Label & Active Preview Badge */}
      <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
        <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Icon className="size-4 text-primary shrink-0" />
          {label}
        </span>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary border border-primary/20 shadow-xs">
          {formatTime12h(value)}
        </span>
      </div>

      {/* Select Controls Row */}
      <div className="flex items-center gap-2">
        {/* Hour Select */}
        <div className="flex-1 space-y-1">
          <span className="text-[10px] font-medium text-muted-foreground block">الساعة</span>
          <select
            value={hour}
            onChange={(e) => handleHourChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          >
            {hoursList.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <span className="text-muted-foreground font-bold text-sm self-end pb-2">:</span>

        {/* Minute Select */}
        <div className="flex-1 space-y-1">
          <span className="text-[10px] font-medium text-muted-foreground block">الدقيقة</span>
          <select
            value={minutesList.includes(minute) ? minute : minute}
            onChange={(e) => handleMinuteChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          >
            {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Segmented Period Toggle (صباحاً / مساءً) */}
        <div className="space-y-1">
          <span className="text-[10px] font-medium text-muted-foreground block">الفترة</span>
          <div className="flex rounded-xl border border-border bg-muted/40 p-1 gap-1">
            <button
              type="button"
              onClick={() => handlePeriodChange('ص')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                period === 'ص'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              صباحاً
            </button>
            <button
              type="button"
              onClick={() => handlePeriodChange('م')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                period === 'م'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              مساءً
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

type LocalHour = {
  dayOfWeek: number
  isActive: boolean
  startTime: string
  endTime: string
}

export default function WorkingHoursPage() {
  const [hours, setHours] = useState<LocalHour[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      setErrorMsg(null)
      try {
        const data: WorkingHour[] = await getMyWorkingHours()

        // Build a full 7-day array sorted by dayOfWeek
        const map = new Map(data.map((d) => [d.dayOfWeek, d]))
        const sorted: LocalHour[] = Array.from({ length: 7 }, (_, i) => {
          const entry = map.get(i)
          return {
            dayOfWeek: i,
            isActive: entry?.isActive ?? false,
            startTime: toTimeInput(entry?.startTime) || '09:00',
            endTime: toTimeInput(entry?.endTime) || '17:00',
          }
        })
        setHours(sorted)
      } catch (err) {
        console.error('Failed to load working hours:', err)
        setErrorMsg(getErrorMessage(err, 'تعذر تحميل أوقات الدوام. الرجاء المحاولة مرة أخرى.'))
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const toggleDay = (idx: number) => {
    setHours((prev) =>
      prev.map((h, i) => {
        if (i === idx) {
          const nextActive = !h.isActive
          return {
            ...h,
            isActive: nextActive,
            startTime: nextActive && !h.startTime ? '09:00' : h.startTime,
            endTime: nextActive && !h.endTime ? '17:00' : h.endTime,
          }
        }
        return h
      })
    )
  }

  const updateTime = (idx: number, field: 'startTime' | 'endTime', value: string) => {
    setHours((prev) =>
      prev.map((h, i) => (i === idx ? { ...h, [field]: value } : h))
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      const payload = {
        workingHours: hours.map((h) => ({
          dayOfWeek: h.dayOfWeek,
          isActive: h.isActive,
          ...(h.isActive && h.startTime ? { startTime: h.startTime } : {}),
          ...(h.isActive && h.endTime ? { endTime: h.endTime } : {}),
        })),
      }
      await updateMyWorkingHours(payload)
      setSuccessMsg('تم حفظ أوقات الدوام بنجاح ✓')
    } catch (err) {
      console.error('Failed to update working hours:', err)
      setErrorMsg(getErrorMessage(err, 'حدث خطأ أثناء حفظ البيانات. الرجاء المحاولة مرة أخرى.'))
    } finally {
      setIsSaving(false)
    }
  }

  // Active days count for the summary strip
  const activeDays = hours.filter((h) => h.isActive)

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
      {/* ── Main Card ────────────────────────────────────────────── */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-5 mb-6">
          <div>
            <h3 className="font-serif text-lg font-semibold flex items-center gap-2">
              <Sparkles className="size-5 text-primary" />
              أوقات وساعات العمل
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              حدّدي أيام وساعات دوامك الأسبوعي لاستقبال المواعيد والحجوزات
            </p>
          </div>
          <Clock className="size-5 text-primary shrink-0 mt-0.5" />
        </div>

        {/* Alerts */}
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

        {/* Loading */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm font-medium">جاري تحميل أوقات الدوام...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">

            {/* ── Quick Days Filter Chips ───────────────────────────── */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/30 p-3 rounded-2xl border border-border/50">
              <span className="text-xs font-semibold text-foreground">الأيام المفعلة:</span>
              <div className="flex flex-wrap gap-1.5">
                {hours.map((h) => (
                  <button
                    key={h.dayOfWeek}
                    type="button"
                    onClick={() => toggleDay(hours.indexOf(h))}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-200 border ${
                      h.isActive
                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                        : 'bg-background text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {DAY_ABBR[h.dayOfWeek]}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Days List ────────────────────────────────────────── */}
            <div className="space-y-4">
              {hours.map((h, idx) => (
                <div
                  key={h.dayOfWeek}
                  className={`rounded-3xl border transition-all duration-300 overflow-hidden ${
                    h.isActive
                      ? 'border-primary/40 bg-gradient-to-b from-primary/5 via-background to-background shadow-xs'
                      : 'border-border/60 bg-muted/10 opacity-75'
                  }`}
                >
                  {/* Row header: toggle + day name */}
                  <div className="flex items-center justify-between px-5 py-4 bg-background/50 border-b border-border/40">
                    <div className="flex items-center gap-3">
                      <CalendarDays
                        className={`size-5 ${
                          h.isActive ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      />
                      <span className="text-base font-semibold text-foreground">
                        {DAY_NAMES[h.dayOfWeek]}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          h.isActive
                            ? 'bg-emerald-500/10 text-emerald-600'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {h.isActive ? 'متاح للدوام' : 'عطلة مغلقة'}
                      </span>
                    </div>

                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                        h.isActive
                          ? 'bg-primary/15 text-primary hover:bg-primary/20'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {h.isActive ? (
                        <>
                          <ToggleRight className="size-5 text-primary" />
                          <span>مفعل</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="size-5" />
                          <span>تعطيل</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Active Day Time Pickers */}
                  {h.isActive && (
                    <div className="p-5 grid sm:grid-cols-2 gap-4">
                      <PremiumTimePicker
                        label="وقت بداية الدوام"
                        icon={Sun}
                        value={h.startTime}
                        onChange={(val) => updateTime(idx, 'startTime', val)}
                      />
                      <PremiumTimePicker
                        label="وقت نهاية الدوام"
                        icon={Moon}
                        value={h.endTime}
                        onChange={(val) => updateTime(idx, 'endTime', val)}
                      />
                    </div>
                  )}

                  {/* Closed Day Hint */}
                  {!h.isActive && (
                    <div className="px-5 py-3 text-xs text-muted-foreground flex items-center justify-between">
                      <span>هذا اليوم غير متاح لاستقبال الحجوزات.</span>
                      <button
                        type="button"
                        onClick={() => toggleDay(idx)}
                        className="text-primary font-semibold hover:underline"
                      >
                        تفعيل اليوم
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* ── Save Button ──────────────────────────────────────── */}
            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-2xl bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {isSaving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {isSaving ? 'جاري الحفظ...' : 'حفظ أوقات الدوام'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* ── Preview Summary Card ─────────────────────────────────── */}
      {!isLoading && activeDays.length > 0 && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-foreground">
            <Clock className="size-4 text-primary" />
            ملخص جدول التوفر الأسبوعي
          </h4>
          <div className="grid sm:grid-cols-2 gap-3">
            {activeDays.map((h) => (
              <div
                key={h.dayOfWeek}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3 text-xs"
              >
                <span className="font-semibold text-foreground flex items-center gap-2">
                  <CalendarDays className="size-3.5 text-primary" />
                  {DAY_NAMES[h.dayOfWeek]}
                </span>
                <span className="font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
                  {h.startTime && h.endTime
                    ? `${formatTime12h(h.startTime)} — ${formatTime12h(h.endTime)}`
                    : 'غير محدد'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
