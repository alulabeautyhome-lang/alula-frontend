'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProviderStore } from '@/lib/provider-context'
import { mockTermsInfo } from '@/lib/mock/data'
import {
  User2,
  Award,
  MapPin,
  Shield,
  Briefcase,
  Check,
  ArrowRight,
  Mail,
  Lock,
  Phone,
  Clock,
  Sparkles,
  FileText,
  Eye,
  EyeOff,
} from 'lucide-react'

const STEPS = [
  { step: 1, label: 'معلومات الحساب', icon: Mail },
  { step: 2, label: 'البيانات الشخصية', icon: User2 },
  { step: 3, label: 'الخدمات والأسعار', icon: Sparkles },
  { step: 4, label: 'المناطق وساعات العمل', icon: MapPin },
  { step: 5, label: 'الشروط والأحكام', icon: Shield },
]

export function RegistrationWizard() {
  const router = useRouter()
  const {
    categories,
    approvedCatalog,
    cities,
    registrationData,
    updateRegistrationData,
    submitRegistration,
  } = useProviderStore()

  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showSuggestModal, setShowSuggestModal] = useState(false)
  const [suggestName, setSuggestName] = useState('')
  const [suggestCategory, setSuggestCategory] = useState(categories[0]?.id || 'makeup')

  // Validation per step
  const validateStep = (): boolean => {
    const errs: Record<string, string> = {}

    if (step === 1) {
      if (!registrationData.email || !/\S+@\S+\.\S+/.test(registrationData.email)) {
        errs.email = 'يرجى إدخال بريد إلكتروني صحيح'
      }
      if (!registrationData.password || registrationData.password.length < 8) {
        errs.password = 'كلمة المرور يجب أن تكون ٨ أحرف على الأقل'
      }
      if (registrationData.password !== registrationData.confirmPassword) {
        errs.confirmPassword = 'كلمتا المرور غير متطابقتين'
      }
    }

    if (step === 2) {
      if (!registrationData.name.trim()) errs.name = 'الاسم الكامل مطلوب'
      if (!registrationData.phone || !/^05\d{8}$/.test(registrationData.phone)) {
        errs.phone = 'رقم جوال صحيح (05XXXXXXXX)'
      }
      if (!registrationData.bio.trim() || registrationData.bio.length < 20) {
        errs.bio = 'النبذة يجب أن تكون ٢٠ حرفاً على الأقل'
      }
    }

    if (step === 3) {
      if (registrationData.selectedServices.length === 0) {
        errs.services = 'يرجى اختيار خدمة واحدة على الأقل وتحديد سعرها'
      }
    }

    if (step === 4) {
      if (registrationData.selectedAreas.length === 0) {
        errs.areas = 'يرجى اختيار منطقة تخدمينها واحدة على الأقل'
      }
    }

    if (step === 5) {
      if (!registrationData.termsAccepted) {
        errs.terms = 'يجب الموافقة على شروط وقوانين العمل قبل إرسال الطلب'
      }
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (!validateStep()) return

    if (step < 5) {
      setStep(s => s + 1)
    } else {
      submitRegistration()
      router.push('/provider/pending')
    }
  }

  const handleBack = () => {
    if (step > 1) setStep(s => s - 1)
    else router.push('/register')
  }

  // Toggle selected service in Step 3
  const toggleService = (serviceId: string, defaultPrice: number, duration: string) => {
    const existing = registrationData.selectedServices.find(s => s.serviceId === serviceId)
    let updated
    if (existing) {
      updated = registrationData.selectedServices.filter(s => s.serviceId !== serviceId)
    } else {
      updated = [
        ...registrationData.selectedServices,
        { serviceId, price: defaultPrice, duration },
      ]
    }
    updateRegistrationData({ selectedServices: updated })
  }

  // Update service price in Step 3
  const updateServicePrice = (serviceId: string, price: number) => {
    const updated = registrationData.selectedServices.map(s =>
      s.serviceId === serviceId ? { ...s, price } : s
    )
    updateRegistrationData({ selectedServices: updated })
  }

  // Toggle area in Step 4
  const toggleArea = (areaName: string) => {
    const exists = registrationData.selectedAreas.includes(areaName)
    const updated = exists
      ? registrationData.selectedAreas.filter(a => a !== areaName)
      : [...registrationData.selectedAreas, areaName]
    updateRegistrationData({ selectedAreas: updated })
  }

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Back Button */}
      <button
        onClick={handleBack}
        className="mb-6 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowRight className="size-4" />
        {step > 1 ? `العودة للخطوة ${step - 1}` : 'العودة لاختيار نوع الحساب'}
      </button>

      {/* Title & Header */}
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
          الخطوة {step} من {STEPS.length}
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl text-foreground">
          {STEPS[step - 1].label}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
          أكملي كافة البيانات المطلوبة للتقديم كخبيرة تجميل معتمدة في العلا بيوتي هوم
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const isDone = i + 1 < step
            const isActive = i + 1 === step
            return (
              <div key={s.step} className="flex flex-col items-center gap-1 text-center">
                <div
                  className={`grid size-9 place-items-center rounded-full border-2 text-xs font-bold transition-all ${
                    isDone
                      ? 'border-primary bg-primary text-primary-foreground'
                      : isActive
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-muted text-muted-foreground'
                  }`}
                >
                  {isDone ? <Check className="size-4" strokeWidth={3} /> : <Icon className="size-4" />}
                </div>
                <span className={`hidden sm:block text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                  {s.label}
                </span>
              </div>
            )
          })}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Card Content */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">

        {/* ── STEP 1: Account Info ────────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  dir="ltr"
                  value={registrationData.email}
                  onChange={e => updateRegistrationData({ email: e.target.value })}
                  placeholder="example@alulabeauty.sa"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-xs placeholder:text-muted-foreground focus:border-primary focus:outline-none ${
                    errors.email ? 'border-rose-500' : 'border-border'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={registrationData.password}
                  onChange={e => updateRegistrationData({ password: e.target.value })}
                  placeholder="٨ أحرف على الأقل"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-xs placeholder:text-muted-foreground focus:border-primary focus:outline-none ${
                    errors.password ? 'border-rose-500' : 'border-border'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">تأكيد كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={registrationData.confirmPassword}
                  onChange={e => updateRegistrationData({ confirmPassword: e.target.value })}
                  placeholder="أعيدي كتابة كلمة المرور"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-xs placeholder:text-muted-foreground focus:border-primary focus:outline-none ${
                    errors.confirmPassword ? 'border-rose-500' : 'border-border'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword}</p>}
            </div>
          </div>
        )}

        {/* ── STEP 2: Personal Info ───────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">الاسم الكامل</label>
              <div className="relative">
                <User2 className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={registrationData.name}
                  onChange={e => updateRegistrationData({ name: e.target.value })}
                  placeholder="الاسم الثلاثي أو الرباعي كما في الهوية"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-xs focus:border-primary focus:outline-none ${
                    errors.name ? 'border-rose-500' : 'border-border'
                  }`}
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">رقم الجوال (05XXXXXXXX)</label>
              <div className="relative">
                <Phone className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  dir="ltr"
                  value={registrationData.phone}
                  onChange={e => updateRegistrationData({ phone: e.target.value })}
                  placeholder="0555123456"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-xs focus:border-primary focus:outline-none ${
                    errors.phone ? 'border-rose-500' : 'border-border'
                  }`}
                />
              </div>
              {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">سنوات الخبرة</label>
              <select
                value={registrationData.experience}
                onChange={e => updateRegistrationData({ experience: e.target.value })}
                className="w-full rounded-2xl border border-border bg-card px-4 py-3.5 text-xs font-medium focus:border-primary focus:outline-none"
              >
                <option value="سنة واحدة">سنة واحدة</option>
                <option value="١–٢ سنة">١–٢ سنة</option>
                <option value="٣–٥ سنوات">٣–٥ سنوات</option>
                <option value="٥–٨ سنوات">٥–٨ سنوات</option>
                <option value="أكثر من ٨ سنوات">أكثر من ٨ سنوات</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">نبذة تعريفية مختصرة</label>
              <textarea
                rows={4}
                value={registrationData.bio}
                onChange={e => updateRegistrationData({ bio: e.target.value })}
                placeholder="تحدثي عن تخصصك، خبرتك في مجال التجميل، واللمسات التي تميز عملك..."
                className={`w-full rounded-2xl border bg-card p-4 text-xs focus:border-primary focus:outline-none resize-none ${
                  errors.bio ? 'border-rose-500' : 'border-border'
                }`}
              />
              {errors.bio && <p className="mt-1 text-xs text-rose-500">{errors.bio}</p>}
            </div>
          </div>
        )}

        {/* ── STEP 3: Services & Prices ───────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  حدد الخيارات والأسعار
                </label>
                <button
                  type="button"
                  onClick={() => setShowSuggestModal(true)}
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <Sparkles className="size-3.5" />
                  اقتراح خدمة جديدة
                </button>
              </div>

              <div className="space-y-3">
                {approvedCatalog.map(serv => {
                  const selectedObj = registrationData.selectedServices.find(s => s.serviceId === serv.id)
                  const isSelected = !!selectedObj

                  return (
                    <div
                      key={serv.id}
                      className={`rounded-2xl border p-4 transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border bg-card hover:border-primary/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => toggleService(serv.id, serv.defaultPrice, serv.estimatedDuration)}
                            className={`grid size-6 shrink-0 place-items-center rounded-lg border transition-colors ${
                              isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-card'
                            }`}
                          >
                            {isSelected && <Check className="size-4" strokeWidth={3} />}
                          </button>
                          <div>
                            <h4 className="font-bold text-xs text-foreground">{serv.name}</h4>
                            <p className="text-[11px] text-muted-foreground">المدة: {serv.estimatedDuration}</p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="flex items-center gap-1 text-xs font-semibold">
                            <span className="text-muted-foreground text-[11px]">سعرك:</span>
                            <input
                              type="number"
                              value={selectedObj.price}
                              onChange={e => updateServicePrice(serv.id, Number(e.target.value))}
                              className="w-20 rounded-xl border border-border bg-card px-2.5 py-1 text-xs text-center font-bold text-primary focus:border-primary focus:outline-none"
                            />
                            <span>ر.س</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              {errors.services && <p className="mt-2 text-xs text-rose-500">{errors.services}</p>}
            </div>

            {/* Suggest New Service Inline Box */}
            {showSuggestModal && (
              <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-primary">اقتراح خدمة جديدة للإدارة</span>
                  <button onClick={() => setShowSuggestModal(false)} className="text-xs text-muted-foreground">إلغاء</button>
                </div>
                <input
                  type="text"
                  placeholder="اسم الخدمة المقترحة"
                  value={suggestName}
                  onChange={e => setSuggestName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (suggestName) {
                      alert('تم إرسال المقترح للإدارة، وسوف يظهر بالحساب بحالة بانتظار الموافقة')
                      setShowSuggestModal(false)
                      setSuggestName('')
                    }
                  }}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  إرسال المقترح
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── STEP 4: Areas & Hours ───────────────────────────────────── */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-3">
                مناطق التغطية في العلا
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {cities[0].areas.map(area => {
                  const isSelected = registrationData.selectedAreas.includes(area.name)
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => toggleArea(area.name)}
                      className={`flex items-center gap-2 rounded-2xl border p-3 text-start text-xs transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/10 font-bold text-primary'
                          : 'border-border hover:border-primary/40 text-foreground'
                      }`}
                    >
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">{area.name}</span>
                    </button>
                  )
                })}
              </div>
              {errors.areas && <p className="mt-2 text-xs text-rose-500">{errors.areas}</p>}
            </div>

            <div className="border-t border-border pt-5">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                أيام وساعات العمل المعتادة
              </label>
              <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground space-y-1">
                <p>📅 الأيام: طوال أيام الأسبوع (مع إمكانية تحديد الإجازات بعد التسجيل)</p>
                <p>🕐 الساعات: ٠٩:٠٠ صباحاً — ٠٩:٠٠ مساءً (متاحة للتعديل من لوحة التحكم)</p>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 5: Terms & Conditions ──────────────────────────────── */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-muted/30 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <span className="text-xs font-bold text-foreground">{mockTermsInfo.title}</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                  إصدار {mockTermsInfo.version}
                </span>
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground list-disc list-inside leading-5">
                {mockTermsInfo.summary.map((sum, i) => (
                  <li key={i}>{sum}</li>
                ))}
              </ul>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={registrationData.termsAccepted}
                onChange={e => updateRegistrationData({ termsAccepted: e.target.checked })}
                className="mt-0.5 size-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-xs leading-5 text-foreground font-medium">
                أوافق على شروط العمل والأحكام الخاصة بتبعية الخبيرات في منصة العلا بيوتي هوم، وأتعهد بتقديم الخدمات بنفسي وبأعلى معايير الجودة والأمان.
              </span>
            </label>
            {errors.terms && <p className="text-xs text-rose-500">{errors.terms}</p>}
          </div>
        )}

      </div>

      {/* Navigation Next/Submit Controls */}
      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(s => s - 1)}
            className="rounded-2xl border border-border px-6 py-3.5 text-xs font-bold transition-colors hover:bg-muted"
          >
            السابق
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          className="ms-auto flex items-center gap-2 rounded-2xl bg-primary px-8 py-3.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
        >
          <span>{step === 5 ? 'إرسال طلب الانضمام ✨' : 'التالي'}</span>
        </button>
      </div>

    </div>
  )
}
