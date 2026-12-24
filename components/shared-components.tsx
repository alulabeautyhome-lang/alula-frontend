'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  Clock3,
  CreditCard,
  MapPin,
  Moon,
  Send,
  Smartphone,
  Star,
  Wallet,
  X,
  Copy,
} from 'lucide-react'
import { bookingsService } from '@/lib/api/services/bookings/bookings.service'
import type { WorkingHour } from '@/lib/api/services/providers/providers.type'
import { getArabicErrorMessage } from '@/lib/utils'
import { platformSettingsService } from '@/lib/api/services/platform-settings/platform-settings.service'
import type { PublicPlatformSettings, PaymentMethod } from '@/lib/api/services/platform-settings/platform-settings.type'
import { toast } from 'sonner'


// ─── PageWrap ───────────────────────────────────────────────────────────────

export function PageWrap({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mx-auto min-h-[680px] max-w-[1440px] px-5 py-14 lg:px-10 lg:py-20">
      <p className="text-xs font-semibold tracking-[0.18em] text-primary">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">{title}</h1>
      <div className="mt-10">{children}</div>
    </section>
  )
}

// ─── BookingModal ───────────────────────────────────────────────────────────

export interface BookingSelection {
  providerServiceId: string
  serviceName: string
  providerId: string
  providerName: string
  price: number
  duration: string
  workingHours?: Omit<WorkingHour, 'id'>[]
}

interface BookingModalProps {
  selection: BookingSelection
  onClose: () => void
  onDone: () => void
}

const STEPS = ['التاريخ', 'الوقت', 'المراجعة']

function getBookingDates() {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  const out: { label: string; iso: string; dayOfWeek: number; dayName: string }[] = []

  for (let i = 0; i < 10; i++) {
    const date = new Date()
    date.setDate(date.getDate() + i)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const dayOfWeek = date.getDay()

    out.push({
      label: `${days[dayOfWeek]}، ${date.getDate()} ${months[date.getMonth()]}`,
      iso: `${year}-${month}-${day}`,
      dayOfWeek,
      dayName: days[dayOfWeek],
    })
  }

  return out
}

export function BookingModal({ selection, onClose, onDone }: BookingModalProps) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const [publicSettings, setPublicSettings] = useState<PublicPlatformSettings | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH')

  React.useEffect(() => {
    void platformSettingsService.getPublic()
      .then((settings) => {
        setPublicSettings(settings)
        if (settings.cashEnabled) setPaymentMethod('CASH')
        else if (settings.bankTransferEnabled) setPaymentMethod('BANK_TRANSFER')
      })
      .catch(() => setPublicSettings({ cashEnabled: true, bankTransferEnabled: true }))
  }, [])

  // Step 1 — Date
  const dates = getBookingDates()
  const [selectedDate, setSelectedDate] = useState<{ label: string; iso: string; dayOfWeek: number; dayName: string } | null>(null)

  // Step 2 — Time
  const [timeSlots, setTimeSlots] = useState<{ time: string; available: boolean }[]>([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)

  const hasWorkingHours = Boolean(selection.workingHours?.length)
  const offDays: number[] = [0, 1, 2, 3, 4, 5, 6].filter(day => {
    if (!hasWorkingHours) return true
    const dayData = selection.workingHours?.find(w => w.dayOfWeek === day)
    return !dayData || !dayData.isActive
  })

  const isSelectedDayOff = selectedDate ? offDays.includes(selectedDate.dayOfWeek) : false

  React.useEffect(() => {
    if (selectedDate && !isSelectedDayOff) {
      fetchSlots(selectedDate.iso)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, isSelectedDayOff, selection.providerServiceId])

  const canProceed = () => {
    if (step === 1) return selectedDate !== null && !isSelectedDayOff
    if (step === 2) return selectedTime !== null && timeSlots.some(slot => slot.time === selectedTime && slot.available)
    return true
  }

  const [bookingError, setBookingError] = useState<string | null>(null)
  const [slotsError, setSlotsError] = useState<{ message: string; action?: { label: string; href: string } } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch slots from the backend. The backend is the single source of truth
  // for available times — no local generation, no duration/buffer math.
  const fetchSlots = (date: string) => {
    setIsLoadingSlots(true)
    setSelectedTime(null)
    setSlotsError(null)
    bookingsService.getAvailableSlots(selection.providerServiceId, date)
      .then(res => {
        // Prefer the API's status for each slot; legacy responses list available slots only.
        setTimeSlots(res.slotAvailability ?? (res.slots || []).map(time => ({ time, available: true })))
      })
      .catch(err => {
        console.error('Failed to fetch available slots:', err)
        setTimeSlots([])
        const error = err as { status?: number; message?: string }
        if (error.status === 401) {
          setSlotsError({
            message: 'لإكمال حجز موعد، يرجى تسجيل الدخول أولًا.',
            action: { label: 'تسجيل الدخول', href: '/login' },
          })
        } else if (error.status === 403 && error.message?.includes('Only customers can view available slots')) {
          setSlotsError({
            message: 'الحجز متاح لحسابات العميلات فقط. يمكنك إنشاء حساب عميلة لحجز موعد.',
            action: { label: 'إنشاء حساب عميلة', href: '/register/customer' },
          })
        } else {
          setSlotsError({ message: getArabicErrorMessage(err, 'تعذر تحميل الأوقات المتاحة لهذا اليوم') })
        }
      })
      .finally(() => {
        setIsLoadingSlots(false)
      })
  }

  const handleNext = async () => {
    if (step === 1 && !hasWorkingHours) return
    if (step === 2 && (!selectedTime || !timeSlots.some(slot => slot.time === selectedTime && slot.available))) return
    if (step < 3) {
      setBookingError(null)
      setStep(s => s + 1)
    } else {
      // Final step: submit booking via API.
      // Send only the startTime chosen from the backend slots — no client-side computation.
      if (!selectedDate || !selectedTime || !timeSlots.some(slot => slot.time === selectedTime && slot.available)) return
      try {
        setBookingError(null)
        setIsSubmitting(true)
        await bookingsService.createBooking({
          providerServiceId: selection.providerServiceId,
          date: selectedDate.iso,
          startTime: selectedTime, // pass the raw slot string as-is from the API
          paymentMethod,
        })
        // After successful booking, refresh slots so the UI reflects the new booking.
        fetchSlots(selectedDate.iso)
        setDone(true)
        onDone()
      } catch (err: any) {
        console.error('Booking creation failed:', err)
        const msg = getArabicErrorMessage(err, 'فشل إنشاء الحجز، يرجى المحاولة مرة أخرى')
        setBookingError(msg)
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  // Display the slot time exactly as returned from the backend (HH:mm).
  // No timezone conversion, no rounding — the backend owns this value.
  const formatTime = (t: string) => {
    const parts = t.split(':')
    const h = parseInt(parts[0], 10)
    const minutes = parts[1] ?? '00'
    const suffix = h < 12 ? 'صباحاً' : 'مساءً'
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h
    return `${h12}:${minutes} ${suffix}`
  }

  const priceDisplay = `${selection.price} ر.س`

  // ── Success screen ──────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-md sm:items-center sm:p-5">
        <div className="w-full max-w-md overflow-hidden rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px]">
          {/* Success gradient header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/70 px-8 py-12 text-center">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, white 0%, transparent 60%)' }} />
            <div className="relative mx-auto grid size-20 place-items-center rounded-full bg-card/20 ring-4 ring-card/30 backdrop-blur-sm">
              <Check className="size-10 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-primary-foreground">تم إرسال الطلب!</h2>
            <p className="mt-2 text-sm text-primary-foreground/80">سيتم إشعارك فور موافقة الخبيرة</p>
          </div>
          <div className="p-7">
            <div className="rounded-2xl border border-border bg-secondary/40 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10">
                  <Clock3 className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الحالة</p>
                  <p className="mt-0.5 text-sm font-semibold">بانتظار موافقة الخبيرة</p>
                  {paymentMethod === 'BANK_TRANSFER' && (
                    <p className="mt-1 text-xs text-warning">الدفع: بانتظار تأكيد التحويل البنكي</p>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => { onDone() }}
              className="mt-5 w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
            >
              عرض حجوزاتي
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-md sm:items-center sm:p-5">
      <div className="max-h-[94vh] w-full max-w-lg overflow-auto rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px]">

        {/* Decorative top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-primary/0 via-primary to-primary/0" />

        <div className="p-6 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-2xs font-bold text-primary-foreground">{step}</span>
                <p className="text-xs font-semibold text-muted-foreground">من {STEPS.length} خطوات</p>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold">{STEPS[step - 1]}</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-full bg-secondary p-2.5 text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground"
              aria-label="إغلاق"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Step dots */}
          <div className="mt-5 flex items-center gap-1.5">
            {STEPS.map((s, i) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i + 1 < step ? 'bg-primary' : i + 1 === step ? 'bg-primary/70' : 'bg-border'
                  }`}
              />
            ))}
          </div>

          {/* Booking pill */}
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/15">
              <CalendarDays className="size-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{selection.serviceName}</p>
              <p className="text-xs text-muted-foreground">{selection.providerName} • {selection.duration}</p>
            </div>
            <span className="shrink-0 text-sm font-bold text-primary">{priceDisplay}</span>
          </div>

          {/* ─── Step Content ─── */}
          <div className="mt-6 min-h-52">

            {/* Step 1 — Date Calendar */}
            {step === 1 && (
              <div>
                {!hasWorkingHours ? (
                  <div className="mb-4 rounded-2xl border border-border bg-muted/30 p-4 text-center text-sm text-muted-foreground">
                    <p>لا توجد أيام عمل محددة لهذه الخبيرة حاليًا.</p>
                    <p className="mt-1">لم تحدد الخبيرة أيام وساعات عملها بعد. يرجى المحاولة لاحقًا.</p>
                  </div>
                ) : (
                  <p className="mb-3 text-xs text-muted-foreground">اختاري تاريخ الموعد — الأيام المظللة عطلة رسمية</p>
                )}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {dates.map((d) => {
                    const isOff = offDays.includes(d.dayOfWeek)
                    const isSelected = selectedDate?.iso === d.iso
                    return (
                      <button
                        key={d.iso}
                        onClick={() => {
                          if (!isOff) {
                            setSelectedDate(d)
                            setSelectedTime(null)
                          }
                        }}
                        disabled={isOff}
                        className={`relative flex flex-col items-start gap-0.5 rounded-2xl border px-4 py-3.5 text-start transition-all ${isOff
                            ? 'cursor-not-allowed border-border bg-muted/30 opacity-60'
                            : isSelected
                              ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25'
                              : 'border-border hover:border-primary/60 hover:bg-primary/5'
                          }`}
                      >
                        <span className={`text-xs font-medium ${isOff ? 'text-muted-foreground' : isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
                          }`}>{d.dayName}</span>
                        <span className={`text-base font-bold ${isOff ? 'text-muted-foreground/60' : isSelected ? 'text-primary-foreground' : 'text-foreground'
                          }`}>
                          {new Date(d.iso + 'T00:00:00').getDate()}
                        </span>
                        {isOff && (
                          <span className="absolute end-2 top-2 flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-2xs font-semibold text-muted-foreground">
                            <Moon className="size-2.5" /> عطلة
                          </span>
                        )}
                        {isSelected && <Check className="absolute end-2 top-2 size-3.5 text-primary-foreground/80" />}
                      </button>
                    )
                  })}
                </div>
                {hasWorkingHours && offDays.length > 0 && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Moon className="size-3.5" /> الأيام المظللة عطلة ولا يمكن الحجز فيها
                  </p>
                )}
              </div>
            )}

            {/* Step 2 — Time */}
            {step === 2 && (
              <div>
                <p className="mb-4 text-xs text-muted-foreground">
                  {selectedDate?.label} • المدة التقريبية: {selection.duration}
                </p>
                {isLoadingSlots ? (
                  <div className="flex justify-center p-4 text-muted-foreground text-sm">جاري تحميل الأوقات المتاحة...</div>
                ) : slotsError ? (
                  <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-center text-xs font-semibold text-destructive">
                    <p>{slotsError.message}</p>
                    {slotsError.action && (
                      <button
                        type="button"
                        onClick={() => router.push(slotsError.action!.href)}
                        className="mt-3 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        {slotsError.action.label}
                      </button>
                    )}
                  </div>
                ) : timeSlots.length === 0 ? (
                  <div className="flex justify-center p-4 text-muted-foreground text-sm">لا توجد أوقات متاحة في هذا اليوم</div>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {timeSlots.map(({ time, available }) => {
                      const isSelected = selectedTime === time
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={!available}
                          onClick={() => {
                            if (available) setSelectedTime(time)
                          }}
                          className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl border py-3.5 text-sm font-medium transition-all ${!available
                              ? 'cursor-not-allowed border-border bg-muted/40 text-muted-foreground opacity-60'
                              : isSelected
                                ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25'
                                : 'border-border hover:border-primary/60 hover:bg-primary/5'
                            }`}
                        >
                          <span>{formatTime(time)}</span>
                          {isSelected && <Check className="absolute end-1.5 top-1.5 size-3 text-primary-foreground/70" />}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step 3 — Review */}
            {step === 3 && (
              <div>
                <div className="overflow-hidden rounded-2xl border border-border">
                  {[
                    { label: 'الخدمة', value: selection.serviceName },
                    { label: 'الخبيرة', value: selection.providerName },
                    { label: 'التاريخ', value: selectedDate?.label ?? '—' },
                    { label: 'الوقت', value: selectedTime ? formatTime(selectedTime) : '—' },
                    { label: 'السعر', value: priceDisplay, highlight: true },
                  ].map(({ label, value, highlight }, i, arr) => (
                    <div
                      key={label}
                      className={`flex items-start justify-between px-5 py-3.5 ${i < arr.length - 1 ? 'border-b border-border' : ''
                        } ${highlight ? 'bg-primary/5' : ''}`}
                    >
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <span className={`text-sm font-semibold ${highlight ? 'text-primary' : ''}`}>{value}</span>
                    </div>
                  ))}
                </div>

                {publicSettings && (publicSettings.cashEnabled || publicSettings.bankTransferEnabled) && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-semibold">طريقة الدفع</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {publicSettings.cashEnabled && (
                        <button type="button" onClick={() => setPaymentMethod('CASH')} className={`flex items-center gap-3 rounded-2xl border p-3 text-start transition-colors ${paymentMethod === 'CASH' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                          <Wallet className="size-5 text-primary" />
                          <span className="text-sm font-semibold">الدفع كاش عند الخدمة</span>
                        </button>
                      )}
                      {publicSettings.bankTransferEnabled && (
                        <button type="button" onClick={() => setPaymentMethod('BANK_TRANSFER')} className={`flex items-center gap-3 rounded-2xl border p-3 text-start transition-colors ${paymentMethod === 'BANK_TRANSFER' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                          <CreditCard className="size-5 text-primary" />
                          <span className="text-sm font-semibold">التحويل البنكي</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {paymentMethod === 'BANK_TRANSFER' && publicSettings?.bankTransferEnabled && (
                  <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <p className="font-semibold text-primary">بيانات التحويل البنكي</p>
                    {[
                      ['البنك', publicSettings.bankName],
                      ['رقم الحساب', publicSettings.bankAccountNumber],
                      ['الآيبان', publicSettings.bankIban],
                    ].map(([label, value]) => value ? (
                      <div key={label} className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2">
                        <div><p className="text-xs text-muted-foreground">{label}</p><p dir="ltr" className="mt-0.5 text-sm font-semibold">{value}</p></div>
                        {label !== 'البنك' && (
                          <button type="button" aria-label={`نسخ ${label}`} onClick={async () => { await navigator.clipboard.writeText(value); toast.success(`تم نسخ ${label}`) }} className="rounded-lg p-2 text-primary hover:bg-primary/10">
                            <Copy className="size-4" />
                          </button>
                        )}
                      </div>
                    ) : null)}
                    {publicSettings.bankQrUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={publicSettings.bankQrUrl} alt="رمز QR للتحويل البنكي" className="mt-3 max-h-52 w-full rounded-xl bg-card object-contain" />
                    )}
                    <p className="mt-3 text-xs font-semibold text-warning">حالة الحجز ستكون: بانتظار تأكيد التحويل</p>
                  </div>
                )}
                <p className="mt-3 text-center text-xs text-muted-foreground">بالمتابعة توافقين على شروط الحجز</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 flex gap-3">
            {step > 1 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-border px-5 py-3.5 text-sm font-semibold transition-colors hover:bg-secondary/50"
              >
                <ChevronLeft className="size-4" />
                رجوع
              </button>
            )}
            {bookingError && step === 3 && (
              <p className="w-full text-center text-xs font-semibold text-destructive">{bookingError}</p>
            )}
            <button
              onClick={handleNext}
              disabled={!canProceed() || isSubmitting}
              className="flex-1 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? 'جاري الإرسال...' : step === 3 ? 'تأكيد وإرسال الطلب ✨' : 'متابعة'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
