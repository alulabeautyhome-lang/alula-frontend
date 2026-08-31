'use client'

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  ChevronLeft,
  Clock3,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import {
  getProviderById,
  getProviderServiceInfo,
  services,
} from '@/lib/data'
import { BookingModal } from '@/components/shared-components'
import type { BookingSelection } from '@/components/shared-components'

export default function ProviderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = Array.isArray(params.id) ? params.id[0] : params.id

  const provider = getProviderById(id ?? '')
  const [booking, setBooking] = useState<BookingSelection | null>(null)
  const [toast, setToast] = useState('')
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2800)
  }

  if (!provider) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">الخبيرة غير موجودة</h1>
        <button
          onClick={() => router.push('/providers')}
          className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90"
        >
          العودة للخبيرات
        </button>
      </div>
    )
  }

  // Services offered by this provider
  const providerOfferedServices = services.filter(s => provider.serviceIds.includes(s.id))

  const handleSelectService = (serviceId: string, serviceName: string) => {
    const info = getProviderServiceInfo(provider.id, serviceId)
    if (!info) return
    setBooking({
      serviceId,
      serviceName,
      providerId: provider.id,
      providerName: provider.name,
      price: info.price,
      duration: info.duration,
    })
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="border-b border-border/60 bg-background">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 px-5 py-3 text-xs text-muted-foreground lg:px-10">
          <button onClick={() => router.push('/')} className="hover:text-primary transition-colors">الرئيسية</button>
          <ArrowRight className="size-3 rotate-180" />
          <button onClick={() => router.push('/providers')} className="hover:text-primary transition-colors">الخبيرات</button>
          <ArrowRight className="size-3 rotate-180" />
          <span className="font-medium text-foreground">{provider.name}</span>
        </div>
      </div>

      {/* Profile Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-secondary/80 via-secondary/40 to-background pb-12 pt-8 sm:py-14">
        {/* Subtle decorative background elements */}
        <div className="absolute -end-24 -top-24 size-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -start-24 bottom-0 size-80 rounded-full bg-primary/5 blur-2xl" />

        <div className="relative mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              {/* Provider Image */}
              <div className="relative size-32 shrink-0 overflow-hidden rounded-3xl border-2 border-primary/20 bg-muted shadow-xl sm:size-40">
                <img
                  src={provider.image.startsWith('/') ? provider.image : '/def.png'}
                  alt={provider.name}
                  onError={(e) => {
                    const t = e.currentTarget as HTMLImageElement
                    if (!t.src.endsWith('/def.png')) t.src = '/def.png'
                  }}
                  className="h-full w-full object-cover"
                />
                <button
                  aria-label="مفضلة"
                  className="absolute end-3 top-3 rounded-full bg-background/80 p-2 text-primary backdrop-blur-md transition-all hover:bg-background hover:scale-110"
                >
                  <Heart className="size-4" />
                </button>
              </div>

              {/* Main Info */}
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <Sparkles className="size-3.5" />
                    خبيرة معتمدة
                  </span>
                  {provider.experience && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary border border-border px-3 py-1 text-xs font-medium text-foreground">
                      <Award className="size-3.5 text-primary" />
                      {provider.experience}
                    </span>
                  )}
                </div>

                <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">{provider.name}</h1>
                <p className="mt-1 text-base text-muted-foreground font-medium">{provider.role}</p>

                {/* Rating & Location */}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Star className="size-4 fill-primary text-primary" />
                    {provider.rating}
                    <span className="font-normal text-muted-foreground">({provider.reviews} تقييم)</span>
                  </span>
                  <span className="h-3 w-px bg-border" />
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4 text-primary" />
                    {provider.location}
                  </span>
                </div>
              </div>
            </div>

            {/* CTA Box */}
            <div className="w-full lg:w-auto">
              <div className="rounded-3xl border border-primary/20 bg-card/80 p-5 shadow-lg backdrop-blur-md lg:w-80">
                <p className="text-xs font-semibold text-muted-foreground">الأسعار تبدأ من</p>
                <p className="mt-1 text-2xl font-bold text-primary">{provider.price}</p>
                <p className="mt-2 text-xs text-muted-foreground">خدمة منزلية في راحة بيتك داخل العلا</p>

                <a
                  href="#services-section"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20"
                >
                  اختيار الخدمة والحجز
                </a>
              </div>
            </div>

          </div>

          {/* Details Bar: Bio, Service Areas & Working Hours */}
          <div className="mt-10 grid gap-4 rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
            {/* Bio */}
            <div className="sm:col-span-2 lg:col-span-1">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">نبذة عن الخبيرة</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{provider.bio}</p>
            </div>

            {/* Service Areas */}
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">مناطق الخدمة في العلا</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(provider.serviceAreas ?? [provider.location]).map((area) => (
                  <span key={area} className="inline-flex items-center gap-1 rounded-xl bg-secondary px-2.5 py-1 text-xs font-medium text-foreground">
                    <MapPin className="size-3 text-primary" />
                    {area}
                  </span>
                ))}
              </div>
            </div>

            {/* Working Hours & Days */}
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">أوقات وأيام العمل</p>
              <div className="mt-2.5 space-y-1.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-2 font-medium text-foreground">
                  <Calendar className="size-3.5 text-primary" />
                  {provider.workingDays ?? 'طوال الأسبوع'}
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 className="size-3.5 text-primary" />
                  أوقات الاستقبال: {provider.workingHours ?? '٠٩:٠٠ ص - ٠٧:٠٠ م'}
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Body */}
      <section className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10 lg:py-20 space-y-16">

        {/* ─── Services Section ─── */}
        <div id="services-section" className="scroll-mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">المسار: الخبيرة ← الخدمة ← الحجز</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">الخدمات والأسعار</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                اختاري الخدمة المناسبة لحجز موعد مباشر مع {provider.name}.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
            {providerOfferedServices.map((service) => {
              const info = getProviderServiceInfo(provider.id, service.id)
              return (
                <div
                  key={service.id}
                  className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-sm transition-all hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    {/* Thumbnail */}
                    <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-muted">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div>
                      <h3 className="font-serif text-xl font-semibold">{service.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{service.description}</p>
                      {info && (
                        <div className="mt-3 flex items-center gap-3 text-xs">
                          <span className="font-bold text-primary text-sm">{info.price} ر.س</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Clock3 className="size-3.5" />
                            {info.duration}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectService(service.id, service.name)}
                    className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-md sm:mt-0 sm:shrink-0"
                  >
                    حجز الخدمة
                    <ChevronLeft className="size-4" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* ─── Portfolio Gallery ─── */}
        {provider.portfolio && provider.portfolio.length > 0 && (
          <div>
            <div className="flex items-center gap-2">
              <ImageIcon className="size-5 text-primary" />
              <h2 className="font-serif text-2xl font-semibold">معرض الأعمال / Portfolio</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              نماذج ورسومات إبداعية من لمسات {provider.name}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {provider.portfolio.map((imgUrl, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedImage(imgUrl)}
                  className="group relative aspect-square cursor-pointer overflow-hidden rounded-2xl border border-border bg-muted shadow-sm"
                >
                  <img
                    src={imgUrl}
                    alt={`عمل ${provider.name} ${index + 1}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold">
                    تكبير الصورة 🔍
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── Reviews Section ─── */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquare className="size-5 text-primary" />
                <h2 className="font-serif text-2xl font-semibold">تقييمات العميلات ({provider.reviews})</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">آراء عينات حقيقية جربن الخدمة منزلية في العلا</p>
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-secondary px-4 py-2.5">
              <Star className="size-5 fill-primary text-primary" />
              <span className="text-lg font-bold">{provider.rating}</span>
              <span className="text-xs text-muted-foreground">من ٥.٠</span>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(provider.mockReviews ?? [
              { id: '1', author: 'عميلة في العلا', rating: 5, date: 'مؤخراً', comment: 'خدمة ممتازة واحترافية عالية جداً.' }
            ]).map((rev) => (
              <div key={rev.id} className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {rev.author[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{rev.author}</p>
                      <p className="text-[11px] text-muted-foreground">{rev.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-primary text-primary" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-xs leading-6 text-muted-foreground">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* Lightbox for Portfolio Image */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-3xl bg-background shadow-2xl">
            <img src={selectedImage} alt="Portfolio preview" className="max-h-[85vh] w-full object-contain" />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 end-4 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Booking Modal */}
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

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground px-5 py-3 text-sm text-background shadow-xl">
          <Check className="size-4 text-primary" />
          {toast}
        </div>
      )}
    </>
  )
}
