'use client'

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowRight, Check, Users } from 'lucide-react'
import {
  getServiceBySlug,
  getProvidersByServiceId,
  getProviderServiceInfo,
} from '@/lib/data'
import { ProviderCard, BookingModal } from '@/components/shared-components'
import type { BookingSelection } from '@/components/shared-components'

export default function ServiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug

  const service = getServiceBySlug(slug ?? '')
  const serviceProviders = service ? getProvidersByServiceId(service.id) : []

  const [booking, setBooking] = useState<BookingSelection | null>(null)
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2800)
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">الخدمة غير موجودة</h1>
        <button
          onClick={() => router.push('/services')}
          className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          العودة للخدمات
        </button>
      </div>
    )
  }

  const handleSelectProvider = (providerId: string, providerName: string) => {
    const info = getProviderServiceInfo(providerId, service.id)
    if (!info) return
    setBooking({
      providerServiceId: `${providerId}-${service.id}`,
      serviceName: service.name,
      providerId,
      providerName,
      price: info.price,
      duration: info.duration,
    })
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="border-b border-border/60 bg-background">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 px-5 py-3 text-xs text-muted-foreground lg:px-10">
          <button onClick={() => router.push('/')} className="hover:text-primary">الرئيسية</button>
          <ArrowRight className="size-3 rotate-180" />
          <button onClick={() => router.push('/services')} className="hover:text-primary">الخدمات</button>
          <ArrowRight className="size-3 rotate-180" />
          <span className="font-medium text-foreground">{service.name}</span>
        </div>
      </div>

      {/* Hero */}
      <div className="relative h-[340px] w-full overflow-hidden sm:h-[420px]">
        <img
          src={service.image}
          alt={service.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-10 lg:px-10">
          <p className="text-xs font-semibold tracking-widest text-white/70 uppercase">خدماتنا</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-white drop-shadow-md sm:text-5xl">
            {service.name}
          </h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-white/80">
            <Users className="size-4" />
            {serviceProviders.length} خبيرة متاحة
          </div>
        </div>
      </div>

      {/* Body */}
      <section className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10 lg:py-20">
        {/* Description */}
        <div className="max-w-2xl">
          <p className="section-eyebrow">نبذة عن الخدمة</p>
          <p className="mt-4 text-base leading-8 text-muted-foreground">{service.description}</p>
        </div>

        {/* Provider list */}
        <div className="mt-14">
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl">الخبيرات المتاحة</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            اختاري خبيرة وابدئي رحلتك — السعر يختلف حسب الخبيرة.
          </p>

          {serviceProviders.length === 0 ? (
            <p className="mt-10 text-muted-foreground">لا توجد خبيرات متاحة لهذه الخدمة حالياً.</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {serviceProviders.map((provider) => {
                const info = getProviderServiceInfo(provider.id, service.id)
                return (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    priceOverride={info ? `${info.price} ر.س` : undefined}
                    durationOverride={info?.duration}
                    onViewProfile={() => router.push(`/providers/${provider.id}`)}
                    onBook={() => handleSelectProvider(provider.id, provider.name)}
                  />
                )
              })}
            </div>
          )}
        </div>
      </section>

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

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground px-5 py-3 text-sm text-background shadow-xl">
          <Check className="size-4 text-primary" />
          {toast}
        </div>
      )}
    </>
  )
}
