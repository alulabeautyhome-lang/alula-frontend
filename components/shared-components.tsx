'use client'

import React, { useState } from 'react'
import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  Clock3,
  CreditCard,
  Heart,
  MapPin,
  Moon,
  Send,
  Smartphone,
  Star,
  Wallet,
  X,
} from 'lucide-react'
import { providers, alulaAreas, getMockDates } from '@/lib/data'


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

// ─── ProviderCard ───────────────────────────────────────────────────────────

type ProviderType = (typeof providers)[number]

export function ProviderCard({
  provider,
  onBook,
  onViewProfile,
  priceOverride,
  durationOverride,
}: {
  provider: ProviderType
  onBook: () => void
  onViewProfile?: () => void
  priceOverride?: string   // e.g. "٥٠٠ ر.س" – shown instead of provider.price
  durationOverride?: string
}) {
  const displayPrice = priceOverride ?? provider.price

  return (
    <article className="group overflow-hidden rounded-[26px] border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
      <div className="relative h-56 w-full overflow-hidden bg-muted">
        <img
          src={provider.image.startsWith('/') ? provider.image : '/def.png'}
          alt={provider.name}
          onError={(e) => {
            const t = e.currentTarget as HTMLImageElement
            if (!t.src.endsWith('/def.png')) t.src = '/def.png'
          }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <button
          className="absolute end-4 top-4 z-10 rounded-full bg-background/80 p-2.5 text-primary backdrop-blur-md transition-colors hover:bg-background"
          aria-label="إضافة للمفضلة"
        >
          <Heart className="size-4" />
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-serif text-xl font-semibold">{provider.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{provider.role}</p>
          </div>
          <span className="flex items-center gap-1 text-sm font-semibold">
            <Star className="size-4 fill-primary text-primary" />
            {provider.rating}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="size-3.5" />
          {provider.location}
          <span className="mx-0.5">•</span>
          {provider.reviews} تقييم
          {durationOverride && (
            <>
              <span className="mx-0.5">•</span>
              <Clock3 className="size-3.5" />
              {durationOverride}
            </>
          )}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-sm font-medium text-primary">{displayPrice}</span>
          <div className="flex items-center gap-2">
            {onViewProfile && (
              <button
                onClick={onViewProfile}
                className="rounded-full border border-primary/30 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
              >
                عرض الملف
              </button>
            )}
            <button
              onClick={onBook}
              className="rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              اختيار الخبيرة
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

// ─── BookingModal ───────────────────────────────────────────────────────────

export interface BookingSelection {
  serviceId: string
  serviceName: string
  providerId: string
  providerName: string
  price: number
  duration: string
}

interface BookingModalProps {
  selection: BookingSelection
  onClose: () => void
  onDone: () => void
}

const STEPS = ['التاريخ', 'الوقت', 'الموقع', 'الدفع', 'المراجعة']

type PaymentMethod = 'bank' | 'cash' | 'mada' | 'apple'

export function BookingModal({ selection, onClose, onDone }: BookingModalProps) {
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)

  // Step 1 — Date
  const dates = getMockDates()
  const [selectedDate, setSelectedDate] = useState<{ label: string; iso: string; dayOfWeek: number; dayName: string } | null>(null)

  // Step 2 — Time
  const provider = providers.find(p => p.id === selection.providerId)
  const availableTimes = provider?.availableTimes ?? ['09:00', '11:00', '13:00', '15:00', '17:00']
  const offDays: number[] = (provider as any)?.offDays ?? []
  const blocked = (selectedDate && provider?.blockedTimes[selectedDate.iso]) ?? []
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const isSelectedDayOff = selectedDate ? offDays.includes(selectedDate.dayOfWeek) : false

  // Step 3 — Location
  const [selectedArea, setSelectedArea] = useState(alulaAreas[0])
  const [addressDetail, setAddressDetail] = useState('')

  // Step 4 — Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank')

  const canProceed = () => {
    if (step === 1) return selectedDate !== null && !isSelectedDayOff
    if (step === 2) return selectedTime !== null
    return true
  }

  const handleNext = () => {
    if (step < 5) setStep(s => s + 1)
    else setDone(true)
  }

  const formatTime = (t: string) => {
    const [hStr] = t.split(':')
    const h = parseInt(hStr, 10)
    const suffix = h < 12 ? 'صباحاً' : 'مساءً'
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h
    return `${h12}:00 ${suffix}`
  }

  const priceDisplay = `${selection.price} ر.س`

  // ── Success screen ──────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-md sm:items-center sm:p-5">
        <div className="w-full max-w-md overflow-hidden rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px]">
          {/* Success gradient header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/70 px-8 py-12 text-center">
            <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 30% 50%, white 0%, transparent 60%)'}} />
            <div className="relative mx-auto grid size-20 place-items-center rounded-full bg-white/20 ring-4 ring-white/30 backdrop-blur-sm">
              <Check className="size-10 text-white" strokeWidth={2.5} />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-white">تم إرسال الطلب!</h2>
            <p className="mt-2 text-sm text-white/80">سيتم إشعارك فور موافقة الخبيرة</p>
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-md sm:items-center sm:p-5">
      <div className="max-h-[94vh] w-full max-w-lg overflow-auto rounded-t-[32px] bg-background shadow-2xl sm:rounded-[32px]">

        {/* Decorative top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-primary/0 via-primary to-primary/0" />

        <div className="p-6 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{step}</span>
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
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                  i + 1 < step ? 'bg-primary' : i + 1 === step ? 'bg-primary/70' : 'bg-border'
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
                <p className="mb-3 text-xs text-muted-foreground">اختاري تاريخ الموعد — الأيام المظللة عطلة رسمية</p>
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
                        className={`relative flex flex-col items-start gap-0.5 rounded-2xl border px-4 py-3.5 text-start transition-all ${
                          isOff
                            ? 'cursor-not-allowed border-border/40 bg-muted/30 opacity-60'
                            : isSelected
                            ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25'
                            : 'border-border hover:border-primary/60 hover:bg-primary/5'
                        }`}
                      >
                        <span className={`text-xs font-medium ${
                          isOff ? 'text-muted-foreground' : isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
                        }`}>{d.dayName}</span>
                        <span className={`text-base font-bold ${
                          isOff ? 'text-muted-foreground/60' : isSelected ? 'text-primary-foreground' : 'text-foreground'
                        }`}>
                          {new Date(d.iso + 'T00:00:00').getDate()}
                        </span>
                        {isOff && (
                          <span className="absolute end-2 top-2 flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
                            <Moon className="size-2.5" /> عطلة
                          </span>
                        )}
                        {isSelected && <Check className="absolute end-2 top-2 size-3.5 text-primary-foreground/80" />}
                      </button>
                    )
                  })}
                </div>
                {offDays.length > 0 && (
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
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {availableTimes.map((t) => {
                    const isBlocked = blocked.includes(t)
                    const isSelected = selectedTime === t
                    return (
                      <button
                        key={t}
                        disabled={isBlocked}
                        onClick={() => setSelectedTime(t)}
                        className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl border py-3.5 text-sm font-medium transition-all ${
                          isBlocked
                            ? 'cursor-not-allowed border-border/40 bg-muted/40 opacity-60'
                            : isSelected
                            ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25'
                            : 'border-border hover:border-primary/60 hover:bg-primary/5'
                        }`}
                      >
                        <span className={isBlocked ? 'line-through' : ''}>{formatTime(t)}</span>
                        {isBlocked && (
                          <span className="text-[9px] font-semibold text-muted-foreground/70">محجوز</span>
                        )}
                        {isSelected && <Check className="absolute end-1.5 top-1.5 size-3 text-primary-foreground/70" />}
                      </button>
                    )
                  })}
                </div>
                {blocked.length > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">• الأوقات المشطوبة محجوزة مسبقاً</p>
                )}
              </div>
            )}

            {/* Step 3 — Location */}
            {step === 3 && (
              <div className="flex flex-col gap-3">
                {/* City fixed */}
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/30 px-4 py-3">
                  <MapPin className="size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-[11px] text-muted-foreground">المدينة</p>
                    <p className="text-sm font-semibold">العلا</p>
                  </div>
                </div>

                {/* Area grid */}
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">الحي / المنطقة</p>
                  <div className="grid grid-cols-2 gap-2">
                    {alulaAreas.map((area) => (
                      <button
                        key={area}
                        onClick={() => setSelectedArea(area)}
                        className={`rounded-xl border px-3 py-2.5 text-start text-sm transition-all ${
                          selectedArea === area
                            ? 'border-primary bg-primary/8 font-semibold text-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Address detail */}
                <textarea
                  rows={3}
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  placeholder="تفاصيل العنوان (اختياري) — رقم البناية، الطابق..."
                  className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />

                <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary/70">
                  <MapPin className="size-4 shrink-0" />
                  <span>سيتم إضافة خريطة تفاعلية قريباً</span>
                </div>
              </div>
            )}

            {/* Step 4 — Payment */}
            {step === 4 && (
              <div className="flex flex-col gap-2.5">
                {(
                  [
                    { id: 'bank',  label: 'تحويل بنكي', sub: 'بنك الراجحي', icon: Building2 },
                    { id: 'mada',  label: 'مدى',          sub: 'بطاقة مدى',   icon: CreditCard },
                    { id: 'apple', label: 'Apple Pay',    sub: 'السداد الفوري', icon: Smartphone },
                    { id: 'cash',  label: 'كاش',           sub: 'عند الوصول',  icon: Wallet },
                  ] as const
                ).map(({ id, label, sub, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setPaymentMethod(id)}
                    className={`flex items-center gap-3.5 rounded-2xl border px-5 py-4 transition-all ${
                      paymentMethod === id
                        ? 'border-primary bg-primary/8'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                      paymentMethod === id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}>
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1 text-start">
                      <p className={`text-sm font-semibold ${paymentMethod === id ? 'text-primary' : ''}`}>{label}</p>
                      <p className="text-xs text-muted-foreground">{sub}</p>
                    </div>
                    <div className={`size-5 rounded-full border-2 transition-colors ${
                      paymentMethod === id ? 'border-primary bg-primary' : 'border-border'
                    }`}>
                      {paymentMethod === id && <Check className="size-full p-0.5 text-primary-foreground" />}
                    </div>
                  </button>
                ))}

                {paymentMethod === 'bank' && (
                  <div className="mt-1 rounded-2xl bg-secondary/60 p-4 text-sm">
                    <p className="font-semibold">تفاصيل التحويل البنكي</p>
                    <div className="mt-3 flex flex-col gap-1.5 text-xs text-muted-foreground">
                      <p>البنك: بنك الراجحي</p>
                      <p>اسم المستفيد: منصة العلا بيوتي هوم</p>
                      <p>رقم الحساب: SA12 3456 7890 1234 5678 90</p>
                      <p className="mt-2 text-sm font-bold text-foreground">المبلغ: {priceDisplay}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5 — Review */}
            {step === 5 && (
              <div>
                <div className="overflow-hidden rounded-2xl border border-border">
                  {[
                    { label: 'الخدمة',       value: selection.serviceName },
                    { label: 'الخبيرة',      value: selection.providerName },
                    { label: 'التاريخ',      value: selectedDate?.label ?? '—' },
                    { label: 'الوقت',        value: selectedTime ? formatTime(selectedTime) : '—' },
                    { label: 'الحي',         value: selectedArea },
                    ...(addressDetail ? [{ label: 'العنوان', value: addressDetail }] : []),
                    { label: 'طريقة الدفع', value: { bank: 'تحويل بنكي', cash: 'كاش', mada: 'مدى', apple: 'Apple Pay' }[paymentMethod] },
                    { label: 'السعر',        value: priceDisplay, highlight: true },
                  ].map(({ label, value, highlight }, i, arr) => (
                    <div
                      key={label}
                      className={`flex items-start justify-between px-5 py-3.5 ${
                        i < arr.length - 1 ? 'border-b border-border' : ''
                      } ${highlight ? 'bg-primary/5' : ''}`}
                    >
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <span className={`text-sm font-semibold ${highlight ? 'text-primary' : ''}`}>{value}</span>
                    </div>
                  ))}
                </div>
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
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {step === 5 ? 'تأكيد وإرسال الطلب ✨' : 'متابعة'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
