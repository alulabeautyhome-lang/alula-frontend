'use client'

import { useState, useEffect, useMemo, Suspense } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  Clock3,
  Heart,
  MapPin,
  Sparkles,
  Star,
  Scissors,
  RefreshCw,
  Share2,
  CheckCircle2,
  Building2,
  Home,
  Car,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { getProviderDetails } from '@/lib/api/services/providers/providers.service'
import type { ProviderDetails, ServiceMode, ProviderServiceItem } from '@/lib/api/services/providers/providers.type'
import { BookingModal } from '@/components/shared-components'
import type { BookingSelection } from '@/components/shared-components'

const DAY_NAMES: Record<number, string> = {
  0: 'الأحد',
  1: 'الإثنين',
  2: 'الثلاثاء',
  3: 'الأربعاء',
  4: 'الخميس',
  5: 'الجمعة',
  6: 'السبت',
}

const DAY_ORDER = [0, 1, 2, 3, 4, 5, 6]

function getServiceModeInfo(mode?: ServiceMode | null): { label: string; icon: typeof Home } {
  switch (mode) {
    case 'HOME':
      return { label: 'خدمة منزلية (في مقر الخبيرة)', icon: Home }
    case 'CLIENT_HOME':
      return { label: 'زيارات منزلية (في منزل العميلة)', icon: Car }
    case 'SALON':
      return { label: 'في الصالون', icon: Building2 }
    case 'HOME_AND_CLIENT_HOME':
      return { label: 'منزلي وزيارات منزلية', icon: Home }
    default:
      return { label: 'خدمات تجميل', icon: Sparkles }
  }
}

function formatWorkingHoursSummary(hours?: ProviderDetails['workingHours']): string {
  if (!hours || hours.length === 0) return 'طوال أيام الأسبوع'
  const activeDays = hours.filter((h) => h.isActive)
  if (activeDays.length === 0) return 'غير متاحة حالياً'
  if (activeDays.length === 7) return 'يومياً طوال الأسبوع'
  return `${activeDays.length} أيام في الأسبوع`
}

function formatWorkingTimeRange(hours?: ProviderDetails['workingHours']): string {
  if (!hours || hours.length === 0) return '٠٩:٠٠ ص - ٠٩:٠٠ م'
  const active = hours.find((h) => h.isActive && h.startTime && h.endTime)
  if (!active || !active.startTime || !active.endTime) return 'حسب الحجز'
  return `${active.startTime.slice(0, 5)} - ${active.endTime.slice(0, 5)}`
}

function isProviderActiveToday(hours?: ProviderDetails['workingHours']): boolean {
  if (!hours || hours.length === 0) return true
  const today = new Date().getDay()
  const todayHours = hours.find((h) => h.dayOfWeek === today)
  return todayHours ? todayHours.isActive : false
}

function ProviderDetailContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id
  const targetServiceId = searchParams.get('serviceId') || ''

  const [provider, setProvider] = useState<ProviderDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [booking, setBooking] = useState<BookingSelection | null>(null)
  const [toast, setToast] = useState('')
  const [isFavorite, setIsFavorite] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [showFullSchedule, setShowFullSchedule] = useState(false)

  const fetchDetails = async () => {
    if (!id) return
    try {
      setLoading(true)
      setError(null)
      const data = await getProviderDetails(id)
      setProvider(data)
    } catch (err: any) {
      console.error('Error fetching provider details:', err)
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'تعذر جلب تفاصيل الخبيرة. يرجى التثبت من الاتصال بالشبكة.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDetails()
  }, [id])

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2800)
  }

  const handleToggleFavorite = () => {
    setIsFavorite((prev) => !prev)
    notify(isFavorite ? 'تمت إزالة الخبيرة من المفضلة' : 'تمت إضافة الخبيرة إلى المفضلة')
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      notify('تم نسخ رابط الصفحة')
    } else {
      notify('يمكنك نسخ رابط الصفحة من المتصفح')
    }
  }

  const handleSelectService = (item: ProviderServiceItem) => {
    if (!provider) return
    setBooking({
      providerServiceId: item.id,
      serviceName: item.service.name,
      providerId: provider.id,
      providerName: provider.name,
      price: typeof item.price === 'number' ? item.price : Number(item.price) || 0,
      duration: typeof item.duration === 'string' ? item.duration : `${item.duration} دقيقة`,
      workingHours: provider.workingHours,
    })
  }

  const scrollToServices = () => {
    const el = document.getElementById('services-section')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Find matched service item if serviceId is passed
  const matchedServiceItem = useMemo(() => {
    if (!targetServiceId || !provider?.providerServices) return null
    return (
      provider.providerServices.find(
        (ps) => ps.service?.id === targetServiceId || ps.id === targetServiceId
      ) || null
    )
  }, [targetServiceId, provider])

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 py-24 text-center">
        <div className="relative flex items-center justify-center">
          <div className="size-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <Scissors className="absolute size-6 text-primary animate-pulse" />
        </div>
        <p className="mt-6 text-base text-muted-foreground font-medium">جاري تحميل ملف الخبيرة...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-8 text-destructive shadow-sm">
          <p className="text-base font-semibold">{error}</p>
          <button
            onClick={fetchDetails}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 shadow-md"
          >
            <RefreshCw className="size-4" /> إعادة المحاولة
          </button>
        </div>
      </div>
    )
  }

  if (!provider) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="rounded-3xl border border-border bg-card p-10 shadow-sm">
          <h1 className="font-serif text-3xl font-semibold">الخبيرة غير موجودة</h1>
          <p className="mt-2 text-sm text-muted-foreground">لم نتمكن من العثور على الخبيرة المطلوبة.</p>
          <button
            onClick={() => router.push('/providers')}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90"
          >
            العودة للخبيرات
          </button>
        </div>
      </div>
    )
  }

  const cityName = provider.providerProfile?.serviceCity?.name || 'العلا'
  const serviceModeInfo = getServiceModeInfo(provider.providerProfile?.serviceMode)
  const ServiceIcon = serviceModeInfo.icon
  const prices = provider.providerServices?.map((s) => Number(s.price)).filter((p) => !isNaN(p) && p > 0) || []
  const minPrice = prices.length > 0 ? Math.min(...prices) : null
  const isAvailableToday = isProviderActiveToday(provider.workingHours)

  // Unique service categories for filter tabs
  const categories = Array.from(
    new Set(
      provider.providerServices
        .map((s) => s.service?.category?.name)
        .filter((cat): cat is string => Boolean(cat))
    )
  )

  // Sort services: matched service first if available
  const allServicesSorted = [...provider.providerServices].sort((a, b) => {
    if (matchedServiceItem) {
      if (a.id === matchedServiceItem.id) return -1
      if (b.id === matchedServiceItem.id) return 1
    }
    return 0
  })

  const filteredServices =
    selectedCategory === 'ALL'
      ? allServicesSorted
      : allServicesSorted.filter((s) => s.service?.category?.name === selectedCategory)

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-16">
      {/* ─── Top Header Navigation Bar ─── */}
      <div className="sticky top-[85px] lg:top-[100px] z-30 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-10">
          {/* Breadcrumb / Back */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-secondary/50 px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              <ArrowRight className="size-3.5" />
              <span>رجوع</span>
            </button>
            <span className="hidden sm:inline text-border">/</span>
            <button
              onClick={() => {
                if (targetServiceId) {
                  router.push(`/providers?serviceId=${encodeURIComponent(targetServiceId)}`)
                } else {
                  router.push('/providers')
                }
              }}
              className="hidden sm:inline hover:text-primary transition-colors"
            >
              الخبيرات
            </button>
            <span className="hidden sm:inline text-border">/</span>
            <span className="hidden sm:inline font-medium text-foreground truncate max-w-[150px]">
              {provider.name}
            </span>
            {matchedServiceItem && (
              <>
                <span className="hidden sm:inline text-border">/</span>
                <span className="hidden sm:inline font-semibold text-primary truncate max-w-[150px]">
                  {matchedServiceItem.service?.name}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              title="مشاركة"
              className="flex items-center gap-1.5 rounded-full border border-border/80 bg-secondary/50 px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:bg-secondary"
            >
              <Share2 className="size-3.5" />
              <span className="hidden sm:inline">مشاركة</span>
            </button>
            <button
              onClick={handleToggleFavorite}
              title="إضافة للمفضلة"
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                isFavorite
                  ? 'border-rose-300 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                  : 'border-border/80 bg-secondary/50 text-foreground hover:bg-secondary'
              }`}
            >
              <Heart className={`size-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span className="hidden sm:inline">{isFavorite ? 'المفضلة' : 'حفظ'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Main Container: Wide Max-Width 1440px ─── */}
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 space-y-8">
        {/* ─── Target Service Booking Callout Banner (If arrived from specific service) ─── */}
        {matchedServiceItem && (
          <div className="rounded-3xl border-2 border-primary/40 bg-primary/10 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
                <Scissors className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    الخدمة المحددة للحجز
                  </span>
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
                    جاهزة للحجز
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-foreground mt-0.5">
                  {matchedServiceItem.service?.name}
                </h3>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="font-bold text-primary text-sm">
                    {matchedServiceItem.price} ر.س
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock3 className="size-3.5" />
                    {matchedServiceItem.duration} دقيقة
                  </span>
                  {matchedServiceItem.service?.category?.name && (
                    <>
                      <span>•</span>
                      <span>{matchedServiceItem.service.category.name}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSelectService(matchedServiceItem)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 active:scale-95 shrink-0"
            >
              <Sparkles className="size-4" />
              <span>حجز هذه الخدمة الآن</span>
            </button>
          </div>
        )}

        {/* ─── Provider Hero Banner (Full Width Desktop & Responsive Mobile) ─── */}
        <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-b lg:bg-gradient-to-r from-primary/10 via-card to-card p-6 sm:p-8 shadow-md">
          {/* Decorative Glow */}
          <div className="absolute -top-24 end-0 size-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 text-center lg:text-start">
            {/* Right: Photo + Profile Details */}
            <div className="flex flex-col sm:flex-row items-center lg:items-start gap-6">
              {/* Avatar Image */}
              <div className="relative size-32 sm:size-36 lg:size-40 shrink-0 overflow-hidden rounded-3xl border-4 border-background bg-muted shadow-xl ring-2 ring-primary/30">
                <img
                  src={
                    provider.profileImage && provider.profileImage.startsWith('/')
                      ? provider.profileImage
                      : provider.profileImage
                      ? provider.profileImage
                      : '/def.png'
                  }
                  alt={provider.name}
                  onError={(e) => {
                    const t = e.currentTarget as HTMLImageElement
                    if (!t.src.endsWith('/def.png')) t.src = '/def.png'
                  }}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Text Info */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
                    <Sparkles className="size-3.5" />
                    خبيرة معتمدة
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                      isAvailableToday
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    <span
                      className={`size-2 rounded-full ${
                        isAvailableToday ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`}
                    />
                    {isAvailableToday ? 'تستقبل طلبات الحجز اليوم' : 'غير متاحة اليوم'}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                  {provider.name}
                </h1>

                <p className="text-sm font-medium text-muted-foreground">
                  {provider.providerProfile?.salonName || 'خبيرة تجميل ورعاية خبيرة'}
                </p>

                {/* Service Mode Pill & Location */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 bg-secondary/80 rounded-full px-3 py-1 border border-border font-medium text-foreground">
                    <ServiceIcon className="size-3.5 text-primary" />
                    {serviceModeInfo.label}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" />
                    {cityName}
                    {provider.providerProfile?.locationAddress &&
                      ` • ${provider.providerProfile.locationAddress}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Left Desktop / Bottom Mobile: Highlights & CTA */}
            <div className="w-full lg:w-80 shrink-0 space-y-4">
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-border/80 bg-background/80 p-3.5 text-center shadow-xs">
                <div>
                  <div className="flex items-center justify-center gap-1 text-amber-500 font-bold text-sm">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    <span>5.0</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground font-medium">التقييم (جديدة)</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">
                    {matchedServiceItem
                      ? `${matchedServiceItem.price} ر.س`
                      : minPrice
                      ? `${minPrice} ر.س`
                      : 'حسب الخدمة'}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground font-medium">
                    {matchedServiceItem ? 'سعر الخدمة المختارة' : 'الأسعار تبدأ من'}
                  </p>
                </div>
              </div>

              {matchedServiceItem ? (
                <button
                  onClick={() => handleSelectService(matchedServiceItem)}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-xl active:scale-[0.99]"
                >
                  <Sparkles className="size-4" />
                  <span>حجز {matchedServiceItem.service?.name} ✨</span>
                </button>
              ) : (
                <button
                  onClick={scrollToServices}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-xl active:scale-[0.99]"
                >
                  <Scissors className="size-4" />
                  <span>اختيار الخدمة والحجز</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ─── Grid Layout: 2 Columns on Desktop (Main Services + Sidebar Info) ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ─── Main Content Column (Services & Pricing List) ─── */}
          <main className="lg:col-span-7 xl:col-span-8 space-y-6 order-2 lg:order-1">
            <section id="services-section" className="scroll-mt-24 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-primary font-bold text-sm">
                    <Scissors className="size-5" />
                    <h2 className="font-serif text-2xl font-bold text-foreground">
                      الخدمات والأسعار المتاحة
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    اختاري الخدمة المناسبة لحجز موعد مباشر ومؤكد مع {provider.name}.
                  </p>
                </div>
                <span className="self-start sm:self-auto rounded-full bg-primary/10 border border-primary/20 px-3.5 py-1 text-xs font-bold text-primary">
                  {provider.providerServices.length} خدمة متاحة
                </span>
              </div>

              {/* Category Filter Tabs */}
              {categories.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  <button
                    onClick={() => setSelectedCategory('ALL')}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                      selectedCategory === 'ALL'
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                    }`}
                  >
                    الكل ({provider.providerServices.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                        selectedCategory === cat
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {/* Services Cards (Spacious Grid on Desktop) */}
              {filteredServices.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center">
                  <Scissors className="mx-auto size-10 text-muted-foreground" />
                  <p className="mt-3 text-sm font-medium text-muted-foreground">
                    لا تتوفر خدمات مضافة حالياً.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredServices.map((ps) => {
                    const serviceName = ps.service?.name || 'خدمة تجميل'
                    const categoryName = ps.service?.category?.name
                    const description =
                      ps.service?.description || 'خدمة احترافية متميزة مصممة لعنايتك وجمالك.'
                    const priceNum = Number(ps.price) || 0
                    const isTargeted = matchedServiceItem?.id === ps.id

                    return (
                      <div
                        key={ps.id}
                        className={`group flex flex-col justify-between rounded-3xl border p-5 shadow-xs transition-all hover:shadow-md ${
                          isTargeted
                            ? 'border-2 border-primary bg-primary/5 ring-4 ring-primary/10'
                            : 'border-border bg-card hover:border-primary/50'
                        }`}
                      >
                        <div className="space-y-3">
                          {isTargeted && (
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                              <Sparkles className="size-3.5" />
                              <span>الخدمة المحددة للحجز</span>
                            </div>
                          )}

                          {/* Top Row: Icon + Service Name + Price */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div
                                className={`grid size-11 shrink-0 place-items-center rounded-2xl transition-transform group-hover:scale-105 ${
                                  isTargeted
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-primary/10 text-primary'
                                }`}
                              >
                                <Scissors className="size-5.5" />
                              </div>
                              <div>
                                <h3 className="font-serif text-base font-bold text-foreground group-hover:text-primary transition-colors">
                                  {serviceName}
                                </h3>
                                {categoryName && (
                                  <span className="mt-1 inline-block rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                    {categoryName}
                                  </span>
                                )}
                              </div>
                            </div>

                            <span className="text-base font-extrabold text-primary shrink-0">
                              {priceNum} ر.س
                            </span>
                          </div>

                          {/* Description */}
                          <p className="text-xs leading-5 text-muted-foreground line-clamp-2">
                            {description}
                          </p>
                        </div>

                        {/* Bottom Info Bar & Action Button */}
                        <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
                            <Clock3 className="size-3.5 text-primary" />
                            {ps.duration} دقيقة
                          </span>

                          <button
                            onClick={() => handleSelectService(ps)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95"
                          >
                            <span>{isTargeted ? 'حجز هذه الخدمة' : 'حجز الخدمة'}</span>
                            <ChevronLeft className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </main>

          {/* ─── Sidebar Column (About, Location & Hours - Sticky on Desktop) ─── */}
          <aside className="lg:col-span-5 xl:col-span-4 space-y-6 order-1 lg:order-2 lg:sticky lg:top-20">
            {/* Card 1: نبذة عن الخبيرة (Bio) */}
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs">
              <div className="flex items-center gap-2 text-primary font-bold text-sm mb-3">
                <Sparkles className="size-4" />
                <h2 className="font-serif text-lg text-foreground">نبذة عن الخبيرة</h2>
              </div>
              <p className="text-xs sm:text-sm leading-6 text-muted-foreground">
                {provider.providerProfile?.bio ||
                  'خبيرة تجميل ورعاية محترفة ومتميزة بتقديم أرقى خدمات العناية بالبشرة والشعر والمكياج مع الالتزام بأعلى معايير الجودة والراحة.'}
              </p>
            </section>

            {/* Card 2: موقع الخدمة والنطاق (Service Mode & Location) */}
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold text-sm border-b border-border/60 pb-3">
                <MapPin className="size-4" />
                <h2 className="font-serif text-lg text-foreground">موقع الخدمة والنطاق</h2>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-2xl bg-secondary/50 p-3.5">
                  <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">المدينة والعنوان</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {cityName}
                      {provider.providerProfile?.locationAddress
                        ? ` • ${provider.providerProfile.locationAddress}`
                        : ' • النطاق المغطى داخل المدينة'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-secondary/50 p-3.5">
                  <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <ServiceIcon className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">طبيعة التقديم</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{serviceModeInfo.label}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 3: أوقات العمل والجدول (Working Hours) */}
            <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Calendar className="size-4" />
                  <h2 className="font-serif text-lg text-foreground">أوقات وساعات العمل</h2>
                </div>
                <button
                  onClick={() => setShowFullSchedule(!showFullSchedule)}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <span>{showFullSchedule ? 'إخفاء التفاصيل' : 'الجدول الكامل'}</span>
                  {showFullSchedule ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )}
                </button>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl bg-secondary/50 p-3.5">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Clock3 className="size-4 text-primary shrink-0" />
                  <span>الساعات: {formatWorkingTimeRange(provider.workingHours)}</span>
                </div>
                <span className="text-[11px] text-muted-foreground bg-background rounded-full px-3 py-1 border border-border/60 text-center">
                  {formatWorkingHoursSummary(provider.workingHours)}
                </span>
              </div>

              {/* Full Schedule Collapsible */}
              {showFullSchedule && (
                <div className="mt-4 space-y-2 border-t border-border/60 pt-4">
                  {DAY_ORDER.map((dayNum) => {
                    const dayConfig = provider.workingHours?.find((h) => h.dayOfWeek === dayNum)
                    const isActive = dayConfig ? dayConfig.isActive : false
                    const timeText =
                      isActive && dayConfig?.startTime && dayConfig?.endTime
                        ? `${dayConfig.startTime.slice(0, 5)} - ${dayConfig.endTime.slice(0, 5)}`
                        : 'عطلة'

                    return (
                      <div
                        key={dayNum}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors hover:bg-secondary/40"
                      >
                        <span className="font-semibold text-foreground">{DAY_NAMES[dayNum]}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">{timeText}</span>
                          <span
                            className={`size-2 rounded-full ${
                              isActive ? 'bg-emerald-500' : 'bg-muted-foreground/40'
                            }`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>

      {/* ─── Sticky Bottom Mobile CTA Bar (Mobile Only) ─── */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 p-3.5 shadow-2xl backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">
              {matchedServiceItem ? 'سعر الخدمة' : 'السعر يبدأ من'}
            </p>
            <p className="text-base font-extrabold text-primary">
              {matchedServiceItem
                ? `${matchedServiceItem.price} ر.س`
                : minPrice
                ? `${minPrice} ر.س`
                : 'حسب الخدمة'}
            </p>
          </div>
          {matchedServiceItem ? (
            <button
              onClick={() => handleSelectService(matchedServiceItem)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
            >
              <Sparkles className="size-4" />
              <span>حجز {matchedServiceItem.service?.name}</span>
            </button>
          ) : (
            <button
              onClick={scrollToServices}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
            >
              <Scissors className="size-4" />
              <span>اختيار الخدمة والحجز</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── Booking Modal ─── */}
      {booking && (
        <BookingModal
          selection={booking}
          onClose={() => setBooking(null)}
          onDone={() => {
            setBooking(null)
            router.push('/bookings')
            notify('تم إرسال طلب الحجز بنجاح')
          }}
        />
      )}

      {/* ─── Toast Notification ─── */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-foreground px-5 py-3 text-xs font-semibold text-background shadow-2xl animate-in fade-in slide-in-from-bottom-3">
          <Check className="size-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}

export default function ProviderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 py-24 text-center">
          <div className="size-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="mt-6 text-base text-muted-foreground font-medium">جاري تحميل ملف الخبيرة...</p>
        </div>
      }
    >
      <ProviderDetailContent />
    </Suspense>
  )
}
