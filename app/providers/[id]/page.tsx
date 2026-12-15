'use client'

import { useState, useEffect, useMemo, useRef, Suspense, useCallback } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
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
  Award,
  Briefcase,
  Image as ImageIcon,
  Eye,
  FileText,
  X,
} from 'lucide-react'
import { getProviderDetails } from '@/lib/api/services/providers/providers.service'
import type { ProviderDetails, ServiceMode, ProviderServiceItem } from '@/lib/api/services/providers/providers.type'
import { portfolioService } from '@/lib/api/services/portfolio/portfolio.service'
import type { PortfolioItem } from '@/lib/api/services/portfolio/portfolio.type'
import { getArabicErrorMessage } from '@/lib/utils'
import { experienceService } from '@/lib/api/services/experience/experience.service'
import type { ProviderExperience } from '@/lib/api/services/experience/experience.type'
import { certificatesService } from '@/lib/api/services/certificates/certificates.service'
import type { Certificate } from '@/lib/api/services/certificates/certificates.type'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type { ProviderRatingSummary, ProviderReview } from '@/lib/api/services/ratings-review/ratings-reviews.type'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readPaginatedData } from '@/lib/api/pagination'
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

/* ─── 1. Provider Portfolio Slider Component ─────────────────────────── */
function ProviderPortfolioSlider({ providerId }: { providerId: string }) {
  const [items, setItems] = useState<PortfolioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [portfolioError, setPortfolioError] = useState<string | null>(null)
  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(new Set())
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        setLoading(true)
        setPortfolioError(null)
        const res = await portfolioService.getProviderPortfolio(providerId)
        setItems(res.data || [])
      } catch (err) {
        setPortfolioError(getArabicErrorMessage(err, 'تعذر تحميل معرض أعمال الخبيرة. يرجى المحاولة لاحقًا.'))
      } finally {
        setLoading(false)
      }
    }
    if (providerId) fetchPortfolio()
  }, [providerId])

  const handleScroll = (direction: 'next' | 'prev') => {
    if (!scrollRef.current) return
    const scrollAmount = direction === 'next' ? -340 : 340
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <ImageIcon className="size-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-foreground">معرض أعمال الخبيرة</h2>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="size-52 shrink-0 rounded-2xl bg-muted/60 animate-pulse" />
          ))}
        </div>
      </section>
    )
  }

  if (items.length === 0 && !portfolioError) return null

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <ImageIcon className="size-5 text-primary" />
          <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
            معرض الأعمال والتطبيقات ({items.length})
          </h2>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleScroll('prev')}
            title="السابق"
            className="rounded-full border border-border bg-background p-2 text-foreground hover:bg-secondary hover:text-primary transition-colors shadow-xs"
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            onClick={() => handleScroll('next')}
            title="التالي"
            className="rounded-full border border-border bg-background p-2 text-foreground hover:bg-secondary hover:text-primary transition-colors shadow-xs"
          >
            <ChevronLeft className="size-4" />
          </button>
        </div>
      </div>

      {portfolioError && (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {portfolioError}
          <button type="button" onClick={() => { setItems([]); setPortfolioError(null); setLoading(true); void portfolioService.getProviderPortfolio(providerId).then((response) => setItems(response.data || [])).catch((error) => setPortfolioError(getArabicErrorMessage(error, 'تعذر تحميل معرض الأعمال.'))).finally(() => setLoading(false)) }} className="ms-3 font-semibold underline">إعادة المحاولة</button>
        </div>
      )}

      {/* Horizontal Scrollable Slider */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-3 pt-1 scrollbar-none snap-x snap-mandatory scroll-smooth"
      >
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => item.imageUrl && setPreviewImage(item.imageUrl)}
            className={`group relative size-56 sm:size-64 shrink-0 ${item.imageUrl ? 'cursor-pointer' : ''} overflow-hidden rounded-2xl border border-border bg-muted shadow-xs transition-all hover:shadow-xl hover:border-primary/50 snap-start`}
          >
            {item.imageUrl && !failedImageIds.has(item.id) ? (
              <img
                src={item.imageUrl}
                alt="عمل الخبيرة"
                onError={() => setFailedImageIds((previous) => new Set(previous).add(item.id))}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                <ImageIcon className="size-10 text-muted-foreground" />
                {failedImageIds.has(item.id) && <span role="status" className="text-xs text-muted-foreground">تعذر تحميل الصورة</span>}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-card/25 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-xs">
                <Eye className="size-4" />
                تكبير الصورة
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Full Preview Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/90 backdrop-blur-md animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center justify-center animate-in zoom-in-95"
          >
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 end-0 rounded-full bg-card/20 text-primary-foreground p-2.5 hover:bg-card/40 transition-colors shadow-lg"
            >
              <X className="size-6" />
            </button>
            <img
              src={previewImage}
              alt="معاينة نموذج العمل"
              onError={() => { setPreviewImage(null); setPortfolioError('تعذر تحميل الصورة المطلوبة. ربما انتهت صلاحية الرابط أو لا توجد صلاحية للوصول.') }}
              className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </section>
  )
}

/* ─── 2. Provider Experience Component ───────────────────────────── */
function ProviderExperienceCard({ providerId }: { providerId: string }) {
  const [exp, setExp] = useState<ProviderExperience | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchExperience = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await experienceService.getProviderExperience(providerId)
      setExp(res.data || null)
    } catch (err) {
      setError(getArabicErrorMessage(err, 'تعذر تحميل معلومات الخبرة.'))
    } finally { setLoading(false) }
  }, [providerId])
  useEffect(() => { if (providerId) void fetchExperience() }, [fetchExperience, providerId])

  if (loading) return <section role="status" className="h-full animate-pulse rounded-3xl border border-border bg-card p-6"><div className="h-5 w-40 rounded bg-muted" /><div className="mt-5 h-20 rounded-2xl bg-muted" /></section>
  if (error) return <section role="alert" className="h-full rounded-3xl border border-destructive/20 bg-card p-5 text-sm text-destructive">{error}<button type="button" onClick={() => void fetchExperience()} className="ms-2 font-semibold underline">إعادة المحاولة</button></section>
  if (!exp || (exp.years === null && !exp.description)) return null

  return (
    <section className="h-full rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Briefcase className="size-5 text-primary" />
        <h2 className="font-serif text-lg font-bold text-foreground">الخبرة والسنوات المهنية</h2>
      </div>

      <div className="space-y-4">
        {exp.years !== null && exp.years !== undefined && exp.years > 0 && (
          <div className="flex items-center gap-3 rounded-2xl bg-primary/10 border border-primary/20 p-4">
            <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground font-extrabold text-lg shadow-xs shrink-0">
              {exp.years}
            </div>
            <div>
              <p className="font-bold text-sm text-foreground">سنوات خبرة عمل معتمدة</p>
              <p className="text-xs text-muted-foreground mt-0.5">سجل مهني وتجارب متعددة في مجال التجميل</p>
            </div>
          </div>
        )}

        {exp.description && (
          <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-1.5">
            <p className="text-xs font-bold text-foreground">وصف خبرات الخبيرة:</p>
            <p className="text-xs sm:text-sm leading-6 text-muted-foreground whitespace-pre-line">
              {exp.description}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

/* ─── 3. Provider Certificates Component (Enhanced High-Quality Cards) ─────────────────────────── */
function ProviderCertificatesGrid({ providerId }: { providerId: string }) {
  const [certs, setCerts] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [previewCertImage, setPreviewCertImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchCertificates = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await certificatesService.getProviderCertificates(providerId)
      setCerts(res.data || [])
    } catch (err) {
      setError(getArabicErrorMessage(err, 'تعذر تحميل الشهادات والاعتمادات.'))
    } finally { setLoading(false) }
  }, [providerId])
  useEffect(() => { if (providerId) void fetchCertificates() }, [fetchCertificates, providerId])

  if (loading) return <section role="status" className="animate-pulse rounded-3xl border border-border bg-card p-6"><div className="h-5 w-48 rounded bg-muted" /><div className="mt-5 h-36 rounded-2xl bg-muted" /></section>
  if (error) return <section role="alert" className="rounded-3xl border border-destructive/20 bg-card p-5 text-sm text-destructive">{error}<button type="button" onClick={() => void fetchCertificates()} className="ms-2 font-semibold underline">إعادة المحاولة</button></section>
  if (certs.length === 0) return null

  return (
    <section className="h-full rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Award className="size-5 text-primary" />
        <h2 className="font-serif text-lg font-bold text-foreground">
          الشهادات والاعتمادات الرسمية ({certs.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {certs.map((cert) => (
          <div
            key={cert.id}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background shadow-xs hover:border-primary/50 hover:shadow-md transition-all"
          >
            {/* Prominent Image Preview Header */}
            {cert.imageUrl ? (
              <div
                onClick={() => setPreviewCertImage(cert.imageUrl)}
                className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-muted border-b border-border"
              >
                <img
                  src={cert.imageUrl}
                  alt={cert.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-card/20 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-xs">
                    <Eye className="size-4" />
                    معاينة الشهادة
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-secondary/40 border-b border-border">
                <FileText className="size-12 text-primary/60" />
              </div>
            )}

            {/* Certificate Details Footer */}
            <div className="p-3.5 space-y-2">
              <p className="font-serif font-bold text-sm text-foreground line-clamp-2">{cert.name}</p>
              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-success/5 border border-success/20 px-2.5 py-1 text-2xs font-bold text-success">
                  <CheckCircle2 className="size-3.5 text-success shrink-0" />
                  شهادة موثقة
                </span>

                {cert.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewCertImage(cert.imageUrl)}
                    className="inline-flex items-center gap-1 text-2xs font-semibold text-primary hover:underline"
                  >
                    <span>تكبير</span>
                    <Eye className="size-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Certificate Image Preview Modal */}
      {previewCertImage && (
        <div
          onClick={() => setPreviewCertImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/85 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center justify-center animate-in zoom-in-95"
          >
            <button
              onClick={() => setPreviewCertImage(null)}
              className="absolute -top-12 end-0 rounded-full bg-card/20 text-primary-foreground p-2.5 hover:bg-card/40 transition-colors shadow-lg"
            >
              <X className="size-6" />
            </button>
            <img
              src={previewCertImage}
              alt="صورة الشهادة"
              className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-card/20"
            />
          </div>
        </div>
      )}
    </section>
  )
}

/* ─── 4. Provider Reviews Section Component ───────────────────────────── */
function ProviderReviewsSection({
  summary,
  reviews,
  meta,
  onPageChange,
  onRetry,
  loading,
  error,
}: {
  summary: ProviderRatingSummary | null
  reviews: ProviderReview[]
  meta: PaginationMeta | null
  onPageChange: (page: number) => void
  onRetry: () => void
  loading: boolean
  error: string | null
}) {
  const approvedReviews = reviews.filter((r) => r.commentStatus === 'APPROVED' || !r.commentStatus)
  const averageRating = summary ? Number(summary.averageRating) || 0 : 0
  const totalReviews = summary ? summary.totalReviews : 0

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <Star className="size-5 text-rating fill-rating" />
          <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
            تقييمات وآراء العميلات ({totalReviews})
          </h2>
        </div>

        {totalReviews > 0 && (
          <div className="flex items-center gap-2 bg-warning/5 border border-warning/30 rounded-2xl px-4 py-2 text-xs font-bold text-warning">
            <span className="text-base font-extrabold">{averageRating.toFixed(1)}</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`size-3.5 ${
                    star <= Math.round(averageRating)
                      ? 'fill-rating text-rating'
                      : 'text-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <span>• بناءً على {totalReviews} تقييم معتمد</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-muted-foreground">جارٍ تحميل التقييمات…</div>
      ) : error ? (
        <div role="alert" className="py-8 text-center text-xs text-destructive">{error}<button type="button" onClick={onRetry} className="ms-2 font-semibold underline">إعادة المحاولة</button></div>
      ) : approvedReviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-secondary/20 p-8 text-center text-xs text-muted-foreground">
          لا توجد آراء أو تعليقات معتمدة معروضة حتى الآن.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {approvedReviews.map((rev) => {
            const customerName = rev.customer?.name || 'عميلة'
            const formattedDate = new Date(rev.createdAt).toLocaleDateString('ar-SA', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })

            return (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-background p-4 shadow-xs space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 rounded-full bg-secondary border border-border overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-primary">
                        {rev.customer?.profileImage ? (
                          <img
                            src={rev.customer.profileImage}
                            alt={customerName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          customerName.charAt(0)
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-foreground">{customerName}</p>
                        <p className="text-2xs text-muted-foreground">{formattedDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`size-3.5 ${
                            star <= rev.rating
                              ? 'fill-rating text-rating'
                              : 'text-muted-foreground/30'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {rev.comment && (
                    <p className="text-xs leading-5 text-muted-foreground bg-secondary/30 rounded-xl p-3">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
      <PaginationControls meta={meta} onPageChange={onPageChange} />
    </section>
  )
}

function ProviderDetailContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id
  const targetServiceId = searchParams.get('serviceId') || ''

  const [provider, setProvider] = useState<ProviderDetails | null>(null)
  const [ratingSummary, setRatingSummary] = useState<ProviderRatingSummary | null>(null)
  const [reviews, setReviews] = useState<ProviderReview[]>([])
  const [reviewsMeta, setReviewsMeta] = useState<PaginationMeta | null>(null)
  const [reviewsPage, setReviewsPage] = useState(1)
  const [reviewsRetryCount, setReviewsRetryCount] = useState(0)
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [reviewsError, setReviewsError] = useState<string | null>(null)
  const detailsRequestId = useRef(0)
  const reviewsRequestId = useRef(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [booking, setBooking] = useState<BookingSelection | null>(null)
  const [toast, setToast] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [showFullSchedule, setShowFullSchedule] = useState(false)

  const fetchDetails = async () => {
    if (!id) return
    const currentRequest = ++detailsRequestId.current
    try {
      setLoading(true)
      setError(null)
      const [data, summaryData] = await Promise.all([
        getProviderDetails(id),
        ratingsReviewsService.getProviderRatingSummary(id).catch(() => null),
      ])
      if (currentRequest !== detailsRequestId.current) return
      setProvider(data)
      setRatingSummary(summaryData)
    } catch (err: any) {
      if (currentRequest !== detailsRequestId.current) return
      console.error('Error fetching provider details:', err)
      setError(
        getArabicErrorMessage(err, 'تعذر جلب تفاصيل الخبيرة. يرجى التحقق من الاتصال والمحاولة مجددًا.')
      )
    } finally {
      if (currentRequest === detailsRequestId.current) setLoading(false)
    }
  }

  useEffect(() => { fetchDetails() }, [id])

  useEffect(() => {
    if (!id) return
    const currentRequest = ++reviewsRequestId.current
    setReviews([])
    setReviewsLoading(true)
    setReviewsError(null)
    ratingsReviewsService.getProviderReviews(id, { page: reviewsPage })
      .then((response) => {
        if (currentRequest !== reviewsRequestId.current) return
        setReviews(readPaginatedData(response))
        setReviewsMeta(response.meta)
      })
      .catch((err: unknown) => {
        if (currentRequest !== reviewsRequestId.current) return
        setReviewsError(getArabicErrorMessage(err, 'تعذر تحميل التقييمات.'))
        setReviewsMeta(null)
      })
      .finally(() => { if (currentRequest === reviewsRequestId.current) setReviewsLoading(false) })
  }, [id, reviewsPage, reviewsRetryCount])

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2800)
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
      <div className="sticky top-[85px] lg:top-[100px] z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-10">
          {/* Breadcrumb / Back */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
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
              className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:bg-secondary"
            >
              <Share2 className="size-3.5" />
              <span className="hidden sm:inline">مشاركة</span>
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
                  <span className="text-2xs font-bold uppercase tracking-wider text-primary">
                    الخدمة المحددة للحجز
                  </span>
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-2xs font-bold text-primary">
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
                        ? 'border-success/30 bg-success/10 text-success'
                        : 'border-warning/30 bg-warning/10 text-warning'
                    }`}
                  >
                    <span
                      className={`size-2 rounded-full ${
                        isAvailableToday ? 'bg-success animate-pulse' : 'bg-warning'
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
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-border bg-background/80 p-3.5 text-center shadow-xs">
                <div>
                  <div className="flex items-center justify-center gap-1 text-warning font-bold text-sm">
                    <Star className="size-4 fill-rating text-rating" />
                    <span>
                      {ratingSummary && ratingSummary.totalReviews > 0
                        ? Number(ratingSummary.averageRating).toFixed(1)
                        : '5.0'}
                    </span>
                  </div>
                  <p className="mt-1 text-2xs text-muted-foreground font-medium">
                    {ratingSummary && ratingSummary.totalReviews > 0
                      ? `(${ratingSummary.totalReviews} تقييم)`
                      : 'التقييم (جديدة)'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">
                    {matchedServiceItem
                      ? `${matchedServiceItem.price} ر.س`
                      : minPrice
                      ? `${minPrice} ر.س`
                      : 'حسب الخدمة'}
                  </p>
                  <p className="mt-1 text-2xs text-muted-foreground font-medium">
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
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
                                  <span className="mt-1 inline-block rounded-md bg-secondary px-2 py-0.5 text-2xs font-medium text-muted-foreground">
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
                        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-2xs font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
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
              <div className="flex items-center gap-2 text-primary font-bold text-sm border-b border-border pb-3">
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
              <div className="flex items-center justify-between border-b border-border pb-3">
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
                <span className="text-2xs text-muted-foreground bg-background rounded-full px-3 py-1 border border-border text-center">
                  {formatWorkingHoursSummary(provider.workingHours)}
                </span>
              </div>

              {/* Full Schedule Collapsible */}
              {showFullSchedule && (
                <div className="mt-4 space-y-2 border-t border-border pt-4">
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
                              isActive ? 'bg-success' : 'bg-muted-foreground/40'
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

        {/* ─── Bottom Sections: 1. Portfolio Slider, 2. Experience + Certificates, 3. Reviews (Last at the bottom) ─── */}
        <div className="space-y-8 pt-8 border-t border-border">
          {/* 1. Portfolio Slider at Bottom */}
          <ProviderPortfolioSlider providerId={provider.id} />

          {/* 2. Experience & Certificates Side-by-Side Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <ProviderExperienceCard providerId={provider.id} />
            <ProviderCertificatesGrid providerId={provider.id} />
          </div>

          {/* 3. Ratings & Reviews Section (Last Section) */}
          <ProviderReviewsSection summary={ratingSummary} reviews={reviews} meta={reviewsMeta} onPageChange={setReviewsPage} onRetry={() => setReviewsRetryCount((count) => count + 1)} loading={reviewsLoading} error={reviewsError} />
        </div>
      </div>

      {/* ─── Sticky Bottom Mobile CTA Bar (Mobile Only) ─── */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 p-3.5 shadow-2xl backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-2xs font-medium text-muted-foreground">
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
          <Check className="size-4 text-success" />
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
