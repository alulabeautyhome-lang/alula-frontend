'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { services } from '@/lib/data'
import { PageWrap } from '@/components/shared-components'

export default function ServicesPage() {
  const router = useRouter()

  return (
    <PageWrap eyebrow="اكتشفي عالم الجمال" title="اختاري ما يناسبك">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <button
            key={service.id}
            onClick={() => router.push(`/services/${service.slug}`)}
            className="group relative h-[320px] overflow-hidden rounded-[26px] border border-border bg-card text-start shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
          >
            {/* Image */}
            <div className="absolute inset-0">
              <img
                src={service.image}
                alt={service.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent transition-colors duration-500 group-hover:from-black/70 group-hover:via-black/25" />
            </div>

            {/* Provider count badge */}
            <div className="absolute start-4 top-4 z-10 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-sm">
              {service.count}
            </div>

            {/* Content */}
            <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end">
              <h3 className="font-serif text-2xl font-semibold text-white drop-shadow-md">
                {service.name}
              </h3>

              <div className="mt-2 h-0 overflow-hidden opacity-0 transition-all duration-300 ease-out group-hover:h-auto group-hover:opacity-100">
                <p className="text-sm leading-relaxed text-white/90">{service.subtitle}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4">
                <span className="text-xs font-medium text-white/80">اكتشفي الخبيرات</span>
                <ArrowLeft className="size-5 text-white transition-transform duration-300 group-hover:-translate-x-1" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </PageWrap>
  )
}
