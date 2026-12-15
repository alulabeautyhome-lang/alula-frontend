
'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User2,
} from 'lucide-react'

import { authService } from '@/lib/api/services/auth/auth.service'
import { getCities } from '@/lib/api/services/cities/cities.service'
import type { City } from '@/lib/api/services/cities/cities.type'
import { getCurrentTerms } from '@/lib/api/services/terms/terms-service'
import type { Terms } from '@/lib/api/services/terms/terms-type'
import { useProviderStore } from '@/lib/providers/provider-context'
import { getArabicErrorMessage } from '@/lib/utils'
import { getPasswordPolicyError } from '@/lib/auth/password-policy'

const STEPS = [
  { step: 1, label: 'معلومات الحساب', icon: Mail },
  { step: 2, label: 'البيانات الشخصية', icon: User2 },
  { step: 3, label: 'مدينة الخدمة', icon: MapPin },
]

export function RegistrationWizard() {
  const router = useRouter()

  const {
    registrationData,
    updateRegistrationData,
  } = useProviderStore()

  const [cities, setCities] = useState<City[]>([])
  const [citiesLoading, setCitiesLoading] = useState(true)
  const [citiesError, setCitiesError] = useState('')

  const [currentTerms, setCurrentTerms] = useState<Terms | null>(null)
  const [termsLoading, setTermsLoading] = useState(true)
  const [termsError, setTermsError] = useState('')

  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    const loadCities = async () => {
      try {
        setCitiesLoading(true)
        setCitiesError('')

        const data = await getCities()

        setCities(data.filter((city) => city.isActive))
      } catch (error) {
        console.error('Failed to load cities:', error)

        setCitiesError(
          getArabicErrorMessage(error, 'تعذر تحميل المدن. يرجى المحاولة مرة أخرى.'),
        )
      } finally {
        setCitiesLoading(false)
      }
    }

    const loadTerms = async () => {
      try {
        setTermsLoading(true)
        setTermsError('')

        const data = await getCurrentTerms()

        setCurrentTerms(data)
        updateRegistrationData({ termsAccepted: false })
      } catch (error) {
        console.error('Failed to load current terms:', error)

        setTermsError('تعذر تحميل الشروط والأحكام الحالية.')
      } finally {
        setTermsLoading(false)
      }
    }

    loadCities()
    loadTerms()
  }, [])

  const validateStep = (): boolean => {
    const errs: Record<string, string> = {}

    if (step === 1) {
      if (
        !registrationData.email ||
        !/\S+@\S+\.\S+/.test(registrationData.email)
      ) {
        errs.email = 'يرجى إدخال بريد إلكتروني صحيح'
      }

      const passwordError = getPasswordPolicyError(registrationData.password)
      if (passwordError) errs.password = passwordError

      if (
        !registrationData.confirmPassword ||
        registrationData.password !==
        registrationData.confirmPassword
      ) {
        errs.confirmPassword =
          'كلمتا المرور غير متطابقتين'
      }
    }

    if (step === 2) {
      if (registrationData.name.trim().split(/\s+/u).filter(Boolean).length < 2) {
        errs.name = 'أدخلي الاسم من مقطعين على الأقل'
      }

      if (
        registrationData.phone &&
        !/^05\d{8}$/.test(registrationData.phone)
      ) {
        errs.phone =
          'يرجى إدخال رقم جوال صحيح (05XXXXXXXX)'
      }

      if (
        !registrationData.bio.trim() ||
        registrationData.bio.trim().length < 20
      ) {
        errs.bio =
          'النبذة يجب أن تكون ٢٠ حرفاً على الأقل'
      }
    }

    if (step === 3) {
      if (!registrationData.serviceCityId) {
        errs.city = 'يرجى اختيار مدينة الخدمة'
      }

      if (!registrationData.termsAccepted) {
        errs.terms = 'يجب الموافقة على الشروط والأحكام للإكمال'
      }
      if (termsLoading) errs.terms = 'يرجى الانتظار حتى يتم تحميل الشروط الحالية.'
      else if (termsError || (!currentTerms?.pdfUrl && !currentTerms?.content)) errs.terms = 'تعذر تحميل الشروط الحالية. أُعيدي المحاولة لاحقًا قبل إكمال التسجيل.'
    }

    setErrors(errs)

    return Object.keys(errs).length === 0
  }

  const handleNext = async () => {
    if (!validateStep()) {
      return
    }

    if (step < STEPS.length) {
      setStep((currentStep) => currentStep + 1)
      return
    }

    const serviceCityId = registrationData.serviceCityId

    if (!serviceCityId) {
      setErrors({
        submit: 'يرجى اختيار مدينة الخدمة قبل إرسال الطلب.',
      })
      return
    }

    if (termsLoading || termsError || (!currentTerms?.pdfUrl && !currentTerms?.content)) {
      setErrors({ submit: 'لا يمكن إرسال الطلب قبل تحميل الشروط والأحكام الحالية بنجاح.' })
      return
    }

    if (!registrationData.termsAccepted) {
      setErrors({
        submit: 'يرجى الموافقة على الشروط والأحكام قبل إرسال الطلب.',
      })
      return
    }

    setLoading(true)
    setErrors({})

    try {
      await authService.registerProvider({
        name: registrationData.name.trim(),
        email: registrationData.email.trim(),
        password: registrationData.password,
        ...(registrationData.phone.trim() && {
          phone: registrationData.phone.trim(),
        }),
        bio: registrationData.bio.trim(),
        serviceMode: 'HOME',
        serviceCityId,
        acceptedTerms: true,
      })

      setRegistered(true)
    } catch (error) {
      console.error('Provider registration failed:', error)

      setErrors({
        submit: getArabicErrorMessage(error, 'حدث خطأ أثناء إرسال طلب الانضمام. يرجى المحاولة مرة أخرى.'),
      })
    } finally {
      setLoading(false)
    }
  }

  const handleResendVerification = async () => {
    setResending(true)
    setResendMessage('')
    try {
      await authService.resendEmailVerification(registrationData.email.trim())
      setResendMessage('إذا كان الحساب بحاجة إلى تأكيد، فسنرسل رابطًا إلى البريد الإلكتروني.')
    } catch (error) {
      setResendMessage((error as { status?: number }).status === 429
        ? 'تم طلب رابط مؤخرًا. يرجى الانتظار قليلًا قبل المحاولة مجددًا.'
        : 'تعذر إرسال الطلب الآن. يرجى المحاولة لاحقًا.')
    } finally {
      setResending(false)
    }
  }

  const handleBack = () => {
    if (loading) {
      return
    }

    if (step > 1) {
      setStep((currentStep) => currentStep - 1)
      return
    }

    router.push('/register')
  }

  if (registered) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-5 py-16 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-primary/10 text-primary"><Mail className="size-9" /></div>
        <h1 className="mt-6 font-serif text-3xl font-bold">أكّدي بريدك الإلكتروني</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">تم استلام طلب التسجيل كخبيرة. إذا لم تصلك رسالة تأكيد إلى <span dir="ltr" className="font-medium">{registrationData.email}</span>، استخدمي إعادة الإرسال. بعد تأكيد البريد، تراجع الإدارة طلب الانضمام.</p>
        <button type="button" onClick={handleResendVerification} disabled={resending} className="mt-6 w-full rounded-2xl border border-primary/30 bg-primary/5 py-3.5 text-sm font-semibold text-primary disabled:opacity-60">{resending ? 'جارٍ الإرسال…' : 'إعادة إرسال رسالة التأكيد'}</button>
        {resendMessage && <p role="status" className="mt-3 text-xs text-muted-foreground">{resendMessage}</p>}
        <button type="button" onClick={() => router.push('/login')} className="mt-4 text-sm font-semibold text-primary hover:underline">الانتقال إلى تسجيل الدخول</button>
      </div>
    )
  }

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={handleBack}
        disabled={loading}
        className="mb-6 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ArrowRight className="size-4" />

        {step > 1
          ? `العودة للخطوة ${step - 1}`
          : 'العودة لاختيار نوع الحساب'}
      </button>

      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
          الخطوة {step} من {STEPS.length}
        </span>

        <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">
          {STEPS[step - 1].label}
        </h1>

        <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">
          أكملي البيانات المطلوبة للتقديم كخبيرة تجميل
          <br />
          في العلا بيوتي هوم
        </p>
      </div>

      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          {STEPS.map((currentStep, index) => {
            const Icon = currentStep.icon
            const isDone = index + 1 < step
            const isActive = index + 1 === step

            return (
              <div
                key={currentStep.step}
                className="flex flex-col items-center gap-1 text-center"
              >
                <div
                  className={`grid size-9 place-items-center rounded-full border-2 text-xs font-bold transition-all ${isDone
                    ? 'border-primary bg-primary text-primary-foreground'
                    : isActive
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-muted text-muted-foreground'
                    }`}
                >
                  {isDone ? (
                    <Check
                      className="size-4"
                      strokeWidth={3}
                    />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </div>

                <span
                  className={`hidden text-2xs font-semibold sm:block ${isActive
                    ? 'text-primary'
                    : 'text-muted-foreground'
                    }`}
                >
                  {currentStep.label}
                </span>
              </div>
            )
          })}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{
              width: `${((step - 1) / (STEPS.length - 1)) * 100
                }%`,
            }}
          />
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                البريد الإلكتروني
              </label>

              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="email"
                  dir="ltr"
                  value={registrationData.email}
                  onChange={(e) =>
                    updateRegistrationData({
                      email: e.target.value,
                    })
                  }
                  placeholder="example@alulabeauty.sa"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-xs placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.email
                    ? 'border-destructive'
                    : 'border-border'
                    }`}
                />
              </div>

              {errors.email && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                كلمة المرور
              </label>

              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={registrationData.password}
                  onChange={(e) =>
                    updateRegistrationData({
                      password: e.target.value,
                    })
                  }
                  placeholder="٨ أحرف على الأقل"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-xs placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.password
                    ? 'border-destructive'
                    : 'border-border'
                    }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                تأكيد كلمة المرور
              </label>

              <div className="relative">
                <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={registrationData.confirmPassword}
                  onChange={(e) =>
                    updateRegistrationData({
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="أعيدي كتابة كلمة المرور"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-xs placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.confirmPassword
                    ? 'border-destructive'
                    : 'border-border'
                    }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirm((current) => !current)
                  }
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                الاسم الكامل
              </label>

              <div className="relative">
                <User2 className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="text"
                  value={registrationData.name}
                  onChange={(e) =>
                    updateRegistrationData({
                      name: e.target.value,
                    })
                  }
                  placeholder="الاسم الثلاثي أو الرباعي"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-xs placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.name
                    ? 'border-destructive'
                    : 'border-border'
                    }`}
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                رقم الجوال (05XXXXXXXX) (اختياري)
              </label>

              <div className="relative">
                <Phone className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  value={registrationData.phone}
                  onChange={(e) =>
                    updateRegistrationData({
                      phone: e.target.value,
                    })
                  }
                  placeholder="0555123456"
                  className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-xs placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.phone
                    ? 'border-destructive'
                    : 'border-border'
                    }`}
                />
              </div>

              {errors.phone && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                نبذة تعريفية مختصرة
              </label>

              <textarea
                rows={5}
                value={registrationData.bio}
                onChange={(e) =>
                  updateRegistrationData({
                    bio: e.target.value,
                  })
                }
                placeholder="تحدثي عن تخصصك وخبرتك في مجال التجميل..."
                className={`w-full resize-none rounded-2xl border bg-card p-4 text-xs placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${errors.bio
                  ? 'border-destructive'
                  : 'border-border'
                  }`}
              />

              {errors.bio && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.bio}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                مدينة الخدمة
              </label>

              {citiesLoading ? (
                <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                  جاري تحميل المدن...
                </div>
              ) : citiesError ? (
                <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-xs text-destructive">
                  {citiesError}
                </div>
              ) : cities.length === 0 ? (
                <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                  لا توجد مدن متاحة حاليًا.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {cities.map((city) => {
                    const isSelected =
                      registrationData.serviceCityId === city.id

                    return (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() =>
                          updateRegistrationData({
                            serviceCityId: city.id,
                          })
                        }
                        className={`flex items-center gap-2 rounded-2xl border p-3 text-start text-xs transition-all ${isSelected
                          ? 'border-primary bg-primary/10 font-bold text-primary'
                          : 'border-border text-foreground hover:border-primary/40'
                          }`}
                      >
                        <MapPin className="size-3.5 shrink-0" />

                        <span className="truncate">
                          {city.name}
                        </span>

                        {isSelected && (
                          <Check
                            className="ms-auto size-4 shrink-0"
                            strokeWidth={3}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}

              {errors.city && (
                <p className="mt-2 text-xs text-destructive">
                  {errors.city}
                </p>
              )}
            </div>

            {/* Terms and Conditions agreement checkbox */}
            <div className="mt-6 pt-6 border-t border-border space-y-3">
              {termsLoading && <p role="status" className="rounded-xl bg-muted px-4 py-3 text-xs text-muted-foreground">جارٍ تحميل الشروط والأحكام الحالية…</p>}
              {termsError && <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive">{termsError}<button type="button" className="ms-2 font-bold underline" onClick={() => { setTermsError(''); setTermsLoading(true); getCurrentTerms().then(setCurrentTerms).catch(() => setTermsError('تعذر تحميل الشروط والأحكام الحالية. يرجى المحاولة مجددًا.')).finally(() => setTermsLoading(false)) }}>إعادة المحاولة</button></div>}
              {!termsLoading && !termsError && !currentTerms?.pdfUrl && !currentTerms?.content && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive">الشروط الحالية لا تحتوي على نص أو ملف متاح، لذلك لا يمكن تسجيل الموافقة.</p>}
              <label className="flex items-start gap-3 rounded-2xl border border-border bg-muted/20 p-4 cursor-pointer hover:bg-muted/40 transition-colors">
                <input
                  type="checkbox"
                  checked={registrationData.termsAccepted}
                  disabled={termsLoading || Boolean(termsError) || (!currentTerms?.pdfUrl && !currentTerms?.content)}
                  onChange={(e) =>
                    updateRegistrationData({
                      termsAccepted: e.target.checked,
                    })
                  }
                  className="mt-0.5 size-4 accent-primary rounded cursor-pointer shrink-0"
                />
                <div className="flex-1 text-xs leading-5 text-foreground font-medium">
                  أقر وأوافق على جميع الشروط والأحكام الخاصة بتقديم الخدمات عبر منصة العلا بيوتي هوم {currentTerms ? `(الإصدار ${currentTerms.version})` : ''}.
                  {currentTerms?.content && <a href="/terms" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="ms-2 inline-flex items-center gap-1 font-bold text-primary hover:underline underline-offset-4"><FileText className="size-3.5" /><span>قراءة الشروط</span></a>}
                  {currentTerms?.pdfUrl && (
                    <a
                      href={currentTerms.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="ms-2 inline-flex items-center gap-1 font-bold text-primary hover:underline underline-offset-4"
                    >
                      <FileText className="size-3.5" />
                      <span>عرض الشروط والأحكام (PDF)</span>
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                  <a href="/privacy" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="ms-2 inline-flex items-center font-bold text-primary hover:underline underline-offset-4">سياسة الخصوصية</a>
                </div>
              </label>

              {errors.terms && (
                <p className="text-xs text-destructive font-semibold">{errors.terms}</p>
              )}
            </div>

            {errors.submit && (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {errors.submit}
              </div>
            )}

            <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs leading-5 text-muted-foreground">
              سيتم إرسال طلب الانضمام كخبيرة خدمة منزلية
              بعد إكمال التسجيل، وسيتم مراجعة الطلب من
              قبل الإدارة.
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 1 && (
          <button
            type="button"
            onClick={() =>
              setStep((currentStep) => currentStep - 1)
            }
            disabled={loading}
            className="rounded-2xl border border-border px-6 py-3.5 text-xs font-bold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            السابق
          </button>
        )}

        <button
          type="button"
          onClick={handleNext}
          disabled={loading || (step === STEPS.length && (!registrationData.termsAccepted || termsLoading || Boolean(termsError) || (!currentTerms?.pdfUrl && !currentTerms?.content)))}
          className="ms-auto flex items-center gap-2 rounded-2xl bg-primary px-8 py-3.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
        >
          <span>
            {loading
              ? 'جاري إرسال الطلب...'
              : step === STEPS.length
                ? 'إرسال طلب الانضمام ✨'
                : 'التالي'}
          </span>
        </button>
      </div>
    </div>
  )
}
