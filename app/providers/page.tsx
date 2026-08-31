'use client'

import { useRouter } from 'next/navigation'
import { ChevronDown, MapPin, Search, Star } from 'lucide-react'
import { providers } from '@/lib/data'
import { PageWrap } from '@/components/shared-components'

export default function ProvidersPage() {
  const router = useRouter()

  return (
    <PageWrap eyebrow="خبرات قريبة منك" title="اختاري خبيرة جمالك">
      {/* Search / Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl bg-muted px-4 py-3">
          <Search className="size-4 text-muted-foreground" />
          <input className="w-full bg-transparent text-sm outline-none" placeholder="ابحثي عن خبيرة أو خدمة" />
        </div>
        <button className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm">
          <MapPin className="size-4 text-primary" /> كل أحياء العلا <ChevronDown className="size-4" />
        </button>
      </div>

      {/* Provider Grid */}
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((provider) => (
          <article
            key={provider.id}
            className="group overflow-hidden rounded-[26px] border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
          >
            {/* Image */}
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
            </div>

            {/* Content */}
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

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {provider.location}
                <span className="mx-0.5">•</span>
                {provider.reviews} تقييم
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm font-medium text-primary">{provider.price}</span>
                <button
                  onClick={() => router.push(`/providers/${provider.id}`)}
                  className="rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  عرض الملف
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </PageWrap>
  )
}
