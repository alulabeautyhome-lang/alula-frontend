'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Lock,
  Mail,
  MapPin,
  Phone,
  Shield,
  Sparkles,
  Upload,
  User2,
  Users,
  X,
} from 'lucide-react'
import { services, alulaAreas } from '@/lib/data'

// ─── Step titles & icons ───────────────────────────────────────────────────

const STEPS = [
  { label: 'المعلومات الشخصية', icon: User2 },
  { label: 'التخصص والخبرة', icon: Award },
  { label: 'المناطق والأوقات', icon: MapPin },
  { label: 'الملف المهني', icon: Briefcase },
  { label: 'الأمان والتأكيد', icon: Shield },
]

// ─── Types ────────────────────────────────────────────────────────────────

interface ProviderForm {
  // Step 1 – Personal
  name: string
  phone: string
  email: string
  city: string
  idNumber: string

  // Step 2 – Specialty
  selectedServices: string[]
  experience: string
  bio: string
  priceFrom: string

  // Step 3 – Areas & Hours
  selectedAreas: string[]
  workingDays: string[]
  workStart: string
  workEnd: string

  // Step 4 – Portfolio & Certificates
  hasPortfolio: boolean
  hasCertificates: boolean

  // Step 5 – Security
  password: string
  confirmPassword: string
  agreeTerms: boolean
}

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

// ─── Main Component ────────────────────────────────────────────────────────

export default function ProviderRegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [form, setForm] = useState<ProviderForm>({
    name: '', phone: '', email: '', city: 'العلا', idNumber: '',
    selectedServices: [], experience: '', bio: '', priceFrom: '',
    selectedAreas: [], workingDays: [], workStart: '09:00', workEnd: '18:00',
    hasPortfolio: false, hasCertificates: false,
    password: '', confirmPassword: '', agreeTerms: false,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = <K extends keyof ProviderForm>(key: K, val: ProviderForm[K]) =>
    setForm(f => ({ ...f, [key]: val }))

  const toggleArr = (key: 'selectedServices' | 'selectedAreas' | 'workingDays', val: string) => {
    const arr = form[key]
    setForm(f => ({ ...f, [key]: arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val] }))
  }

  const validateStep = (): boolean => {
    const errs: Record<string, string> = {}
    if (step === 1) {
      if (!form.name.trim()) errs.name = 'الاسم مطلوب'
      if (!/^05\d{8}$/.test(form.phone)) errs.phone = 'رقم جوال صحيح (05XXXXXXXX)'
      if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'بريد إلكتروني صحيح'
      if (!form.idNumber.trim() || form.idNumber.length < 10) errs.idNumber = 'رقم الهوية يجب أن يكون ١٠ أرقام'
    }
    if (step === 2) {
      if (form.selectedServices.length === 0) errs.selectedServices = 'اختاري خدمة واحدة على الأقل'
      if (!form.experience) errs.experience = 'اختاري سنوات الخبرة'
      if (!form.bio.trim() || form.bio.length < 30) errs.bio = 'النبذة يجب أن تكون ٣٠ حرفاً على الأقل'
    }
    if (step === 3) {
      if (form.selectedAreas.length === 0) errs.selectedAreas = 'اختاري منطقة واحدة على الأقل'
      if (form.workingDays.length === 0) errs.workingDays = 'اختاري يوم عمل واحد على الأقل'
    }
    if (step === 5) {
      if (!form.password || form.password.length < 8) errs.password = 'كلمة المرور ٨ أحرف على الأقل'
      if (form.password !== form.confirmPassword) errs.confirmPassword = 'كلمتا المرور غير متطابقتين'
      if (!form.agreeTerms) errs.agreeTerms = 'يجب الموافقة على الشروط'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (!validateStep()) return
    if (step < 5) setStep(s => s + 1)
    else router.push('/register/pending')
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 end-0 size-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 start-0 size-80 rounded-full bg-primary/4 blur-3xl" />

      <div className="relative mx-auto max-w-2xl px-5 py-12 lg:py-16">

        {/* Back */}
        <button
          onClick={() => step > 1 ? setStep(s => s - 1) : router.push('/register')}
          className="mb-8 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowRight className="size-4" />
          {step > 1 ? `العودة للخطوة ${step - 1}` : 'العودة لاختيار نوع الحساب'}
        </button>

        {/* Header */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Users className="size-3.5" />
            تسجيل خبيرة — خطوة {step} من {STEPS.length}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">{STEPS[step - 1].label}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">أكملي معلوماتك لمراجعة طلب انضمامك كخبيرة معتمدة</p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-10 flex items-center gap-1.5">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const done = i + 1 < step
            const active = i + 1 === step
            return (
              <div key={s.label} className="flex flex-1 flex-col items-center gap-1.5">
                <div className={`grid size-9 place-items-center rounded-full border-2 transition-all duration-300 ${
                  done ? 'border-primary bg-primary text-primary-foreground' :
                  active ? 'border-primary bg-primary/10 text-primary' :
                  'border-border bg-muted text-muted-foreground'
                }`}>
                  {done ? <Check className="size-4" strokeWidth={2.5} /> : <Icon className="size-4" />}
                </div>
                <span className={`hidden text-[9px] font-medium sm:block ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`absolute hidden`} />
                )}
              </div>
            )
          })}
        </div>
        {/* Progress bar */}
        <div className="mb-8 h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>

        {/* ── Card wrapper ── */}
        <div className="rounded-3xl border border-border bg-card p-7 shadow-sm">

          {/* ── STEP 1: Personal Info ─────────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-4">
              <FieldInput id="p-name" label="الاسم الكامل" icon={User2}
                value={form.name} onChange={v => set('name', v)}
                placeholder="الاسم كما يظهر في الهوية" error={errors.name} />

              <FieldInput id="p-phone" label="رقم الجوال" icon={Phone}
                value={form.phone} onChange={v => set('phone', v)}
                placeholder="05XXXXXXXX" dir="ltr" error={errors.phone} />

              <FieldInput id="p-email" label="البريد الإلكتروني" icon={Mail} type="email"
                value={form.email} onChange={v => set('email', v)}
                placeholder="example@email.com" dir="ltr" error={errors.email} />

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground/80">المدينة</label>
                <div className="flex items-center gap-2 rounded-2xl border border-border bg-muted/40 px-4 py-3.5">
                  <MapPin className="size-4 text-primary" />
                  <span className="text-sm font-medium">العلا</span>
                  <span className="ms-auto text-xs text-muted-foreground">الخدمة متاحة حالياً في العلا فقط</span>
                </div>
              </div>

              <FieldInput id="p-id" label="رقم الهوية الوطنية" icon={FileText}
                value={form.idNumber} onChange={v => set('idNumber', v)}
                placeholder="١٠ أرقام" dir="ltr" error={errors.idNumber}
                helpText="يُستخدم فقط لتوثيق الحساب ولن يُشارك مع أحد" />
            </div>
          )}

          {/* ── STEP 2: Specialty & Experience ───────────────────────────── */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Services */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-foreground/80">الخدمات التي تقدمينها</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {services.map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleArr('selectedServices', s.id)}
                      className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-start text-xs font-medium transition-all ${
                        form.selectedServices.includes(s.id)
                          ? 'border-primary bg-primary/8 text-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className={`grid size-7 shrink-0 place-items-center rounded-xl overflow-hidden ${
                        form.selectedServices.includes(s.id) ? 'ring-2 ring-primary/30' : ''
                      }`}>
                        <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
                      </div>
                      <span>{s.name}</span>
                      {form.selectedServices.includes(s.id) && <Check className="ms-auto size-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
                {errors.selectedServices && <p className="mt-1.5 text-xs text-destructive">{errors.selectedServices}</p>}
              </div>

              {/* Experience */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-foreground/80">سنوات الخبرة</label>
                <div className="flex flex-wrap gap-2">
                  {['أقل من سنة', '١–٢ سنة', '٣–٥ سنوات', '٥–٨ سنوات', 'أكثر من ٨ سنوات'].map(exp => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => set('experience', exp)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                        form.experience === exp
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {exp}
                    </button>
                  ))}
                </div>
                {errors.experience && <p className="mt-1.5 text-xs text-destructive">{errors.experience}</p>}
              </div>

              {/* Price from */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground/80">السعر يبدأ من (ر.س)</label>
                <div className="relative">
                  <input
                    id="p-price"
                    type="number"
                    value={form.priceFrom}
                    onChange={e => set('priceFrom', e.target.value)}
                    placeholder="مثال: 200"
                    min={50}
                    className="w-full rounded-2xl border border-border bg-card py-3.5 ps-4 pe-16 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                  <span className="absolute end-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">ر.س</span>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground/80">
                  نبذة تعريفية{' '}
                  <span className="font-normal text-muted-foreground">({form.bio.length}/30 حرف كحد أدنى)</span>
                </label>
                <textarea
                  id="p-bio"
                  rows={4}
                  value={form.bio}
                  onChange={e => set('bio', e.target.value)}
                  placeholder="أخبري العميلات عن نفسك — تخصصك، أسلوبك، وما الذي يميزك..."
                  className={`w-full resize-none rounded-2xl border bg-card px-4 py-3.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors ${errors.bio ? 'border-destructive' : 'border-border'}`}
                />
                {errors.bio && <p className="mt-1.5 text-xs text-destructive">{errors.bio}</p>}
              </div>
            </div>
          )}

          {/* ── STEP 3: Areas & Hours ─────────────────────────────────────── */}
          {step === 3 && (
            <div className="space-y-6">
              {/* Service Areas */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-foreground/80">المناطق التي تخدمينها في العلا</label>
                <div className="grid grid-cols-2 gap-2">
                  {alulaAreas.map(area => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleArr('selectedAreas', area)}
                      className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-start text-xs font-medium transition-all ${
                        form.selectedAreas.includes(area)
                          ? 'border-primary bg-primary/8 text-primary'
                          : 'border-border hover:border-primary/40'
                      }`}
                    >
                      <MapPin className="size-3.5 shrink-0" />
                      {area}
                      {form.selectedAreas.includes(area) && <Check className="ms-auto size-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
                {errors.selectedAreas && <p className="mt-1.5 text-xs text-destructive">{errors.selectedAreas}</p>}
              </div>

              {/* Working Days */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-foreground/80">أيام العمل</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleArr('workingDays', day)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                        form.workingDays.includes(day)
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
                {errors.workingDays && <p className="mt-1.5 text-xs text-destructive">{errors.workingDays}</p>}
              </div>

              {/* Working Hours */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground/80">وقت البداية</label>
                  <div className="relative">
                    <Clock3 className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="p-work-start"
                      type="time"
                      value={form.workStart}
                      onChange={e => set('workStart', e.target.value)}
                      className="w-full rounded-2xl border border-border bg-card py-3.5 ps-10 pe-4 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground/80">وقت الانتهاء</label>
                  <div className="relative">
                    <Clock3 className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="p-work-end"
                      type="time"
                      value={form.workEnd}
                      onChange={e => set('workEnd', e.target.value)}
                      className="w-full rounded-2xl border border-border bg-card py-3.5 ps-10 pe-4 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Summary */}
              {(form.workingDays.length > 0 || form.selectedAreas.length > 0) && (
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs text-primary/80 space-y-1">
                  {form.workingDays.length > 0 && (
                    <p>📅 أيام العمل: {form.workingDays.join('، ')}</p>
                  )}
                  {form.selectedAreas.length > 0 && (
                    <p>📍 المناطق: {form.selectedAreas.join('، ')}</p>
                  )}
                  <p>🕐 الأوقات: {form.workStart} — {form.workEnd}</p>
                </div>
              )}
            </div>
          )}

          {/* ── STEP 4: Portfolio & Certificates ─────────────────────────── */}
          {step === 4 && (
            <div className="space-y-5">
              <p className="text-sm text-muted-foreground leading-6">
                أضيفي صور أعمالك وشهاداتك — هذا يعزز ثقة العميلات ويرفع فرص قبول طلبك.
              </p>

              {/* Portfolio Upload */}
              <div
                className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-all hover:border-primary/60 ${
                  form.hasPortfolio ? 'border-primary bg-primary/5' : 'border-border'
                }`}
                onClick={() => set('hasPortfolio', !form.hasPortfolio)}
              >
                {form.hasPortfolio ? (
                  <div className="flex flex-col items-center gap-2 text-primary">
                    <CheckCircle2 className="size-10" />
                    <p className="font-semibold">تم اختيار صور الأعمال ✓</p>
                    <p className="text-xs text-primary/70">اضغطي لإلغاء الاختيار</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="grid size-14 place-items-center rounded-2xl bg-muted">
                      <ImageIcon className="size-7" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">رفع صور الأعمال (Portfolio)</p>
                      <p className="mt-1 text-xs">JPG أو PNG — حتى ١٠ صور</p>
                    </div>
                    <span className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:border-primary/50">
                      اختيار الصور
                    </span>
                  </div>
                )}
              </div>

              {/* Certificate Upload */}
              <div
                className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-all hover:border-primary/60 ${
                  form.hasCertificates ? 'border-primary bg-primary/5' : 'border-border'
                }`}
                onClick={() => set('hasCertificates', !form.hasCertificates)}
              >
                {form.hasCertificates ? (
                  <div className="flex flex-col items-center gap-2 text-primary">
                    <CheckCircle2 className="size-10" />
                    <p className="font-semibold">تم اختيار الشهادات ✓</p>
                    <p className="text-xs text-primary/70">اضغطي لإلغاء الاختيار</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="grid size-14 place-items-center rounded-2xl bg-muted">
                      <FileText className="size-7" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">رفع الشهادات والدورات (اختياري)</p>
                      <p className="mt-1 text-xs">PDF أو صورة — شهادات التجميل والدورات</p>
                    </div>
                    <span className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:border-primary/50">
                      اختيار الملفات
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-secondary/60 p-4 text-xs text-muted-foreground leading-5">
                <p className="font-semibold text-foreground mb-1">💡 نصيحة</p>
                الخبيرات اللواتي يرفعن صور أعمال حقيقية يحصلن على قبول أسرع بنسبة ٣ أضعاف
              </div>
            </div>
          )}

          {/* ── STEP 5: Security & Confirmation ──────────────────────────── */}
          {step === 5 && (
            <div className="space-y-5">
              {/* Summary */}
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-2">
                <p className="text-xs font-bold text-primary tracking-wider uppercase">ملخص طلب الانضمام</p>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <SummaryRow label="الاسم" value={form.name || '—'} />
                  <SummaryRow label="الجوال" value={form.phone || '—'} />
                  <SummaryRow label="الخدمات" value={form.selectedServices.length + ' خدمة'} />
                  <SummaryRow label="الخبرة" value={form.experience || '—'} />
                  <SummaryRow label="المناطق" value={form.selectedAreas.length + ' منطقة'} />
                  <SummaryRow label="السعر من" value={form.priceFrom ? form.priceFrom + ' ر.س' : '—'} />
                </div>
              </div>

              {/* Password */}
              <PasswordField
                id="p-password"
                label="كلمة المرور"
                value={form.password}
                show={showPassword}
                onToggle={() => setShowPassword(v => !v)}
                onChange={v => set('password', v)}
                placeholder="٨ أحرف على الأقل"
                error={errors.password}
              />

              <PasswordField
                id="p-confirm-password"
                label="تأكيد كلمة المرور"
                value={form.confirmPassword}
                show={showConfirm}
                onToggle={() => setShowConfirm(v => !v)}
                onChange={v => set('confirmPassword', v)}
                placeholder="أعيدي كتابة كلمة المرور"
                error={errors.confirmPassword}
              />

              {/* Terms */}
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <div
                    onClick={() => set('agreeTerms', !form.agreeTerms)}
                    className={`mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border-2 transition-colors ${
                      form.agreeTerms ? 'border-primary bg-primary' : 'border-border bg-card'
                    }`}
                  >
                    {form.agreeTerms && <Check className="size-3 text-primary-foreground" strokeWidth={3} />}
                  </div>
                  <span className="text-xs leading-5 text-muted-foreground">
                    أوافق على{' '}
                    <button type="button" className="font-semibold text-primary hover:underline">شروط الخبيرة</button>
                    {' '}وأعلم أن طلبي سيخضع لمراجعة الإدارة قبل التفعيل
                  </span>
                </label>
                {errors.agreeTerms && <p className="mt-1.5 text-xs text-destructive">{errors.agreeTerms}</p>}
              </div>
            </div>
          )}

        </div>

        {/* ── Footer Buttons ─────────────────────────────────────────────────── */}
        <div className="mt-6 flex gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 rounded-2xl border border-border px-5 py-3.5 text-sm font-semibold transition-colors hover:bg-secondary/50"
            >
              <ArrowRight className="size-4" />
              السابق
            </button>
          )}
          <button
            id={`provider-step-${step}-next`}
            type="button"
            onClick={handleNext}
            className="flex-1 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
          >
            {step === 5 ? 'إرسال طلب الانضمام ✨' : 'التالي'}
          </button>
        </div>

      </div>
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function FieldInput({
  id, label, icon: Icon, value, onChange, placeholder, dir, error, helpText, type = 'text'
}: {
  id: string
  label: string
  icon: React.FC<{ className?: string }>
  value: string
  onChange: (v: string) => void
  placeholder?: string
  dir?: string
  error?: string
  helpText?: string
  type?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-foreground/80">{label}</label>
      <div className="relative">
        <Icon className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id={id}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          dir={dir}
          className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors ${error ? 'border-destructive' : 'border-border'}`}
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
      {helpText && !error && <p className="mt-1.5 text-xs text-muted-foreground">{helpText}</p>}
    </div>
  )
}

function PasswordField({
  id, label, value, show, onToggle, onChange, placeholder, error
}: {
  id: string
  label: string
  value: string
  show: boolean
  onToggle: () => void
  onChange: (v: string) => void
  placeholder?: string
  error?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-foreground/80">{label}</label>
      <div className="relative">
        <Lock className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-2xl border bg-card py-3.5 ps-10 pe-12 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors ${error ? 'border-destructive' : 'border-border'}`}
        />
        <button type="button" onClick={onToggle} className="absolute end-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </>
  )
}
