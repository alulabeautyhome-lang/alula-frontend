'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/context/auth-context'
import { getMyProviderServices, activateProviderService, deactivateProviderService } from '@/lib/api/services/provider-services/provider-services.service'
import { getServices } from '@/lib/api/services/services/services.service'
import type { ProviderService } from '@/lib/api/services/provider-services/provider-services.type'
import type { Service } from '@/lib/api/services/services/services.type'
import { 
  Briefcase, 
  Loader2, 
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Sparkles
} from 'lucide-react'

export default function ProviderServicesPage() {
  const { user } = useAuth()
  const [providerServices, setProviderServices] = useState<ProviderService[]>([])
  const [servicesCatalog, setServicesCatalog] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    async function loadServicesData() {
      setIsLoading(true)
      setErrorMsg(null)
      try {
        const catalogRes = await getServices().catch(() => [])
        setServicesCatalog(catalogRes)

        if (user?.role === 'PROVIDER' || user?.providerStatus) {
          const myServicesRes = await getMyProviderServices().catch(() => [])
          setProviderServices(myServicesRes)
        }
      } catch (err) {
        console.error('Failed to load services data:', err)
        setErrorMsg('تعذر تحميل بيانات الخدمات حالياً.')
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      loadServicesData()
    }
  }, [user])

  const handleToggleServiceStatus = async (pService: ProviderService) => {
    setTogglingId(pService.id)
    try {
      if (pService.isActive) {
        await deactivateProviderService(pService.id)
      } else {
        await activateProviderService(pService.id)
      }
      setProviderServices(prev => 
        prev.map(item => item.id === pService.id ? { ...item, isActive: !item.isActive } : item)
      )
    } catch (err) {
      console.error('Error toggling service:', err)
    } finally {
      setTogglingId(null)
    }
  }

  const getServiceName = (serviceId: string) => {
    const matched = servicesCatalog.find(s => s.id === serviceId)
    return matched ? matched.name : `خدمة (#${serviceId.slice(0, 6)})`
  }

  const getServiceDesc = (serviceId: string) => {
    const matched = servicesCatalog.find(s => s.id === serviceId)
    return matched?.description || null
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
        <div>
          <h3 className="font-serif text-lg font-semibold">معلومات العمل والخدمات المقدمة</h3>
          <p className="text-xs text-muted-foreground mt-0.5">إدارة قائمة الخدمات المعتمدة لمزودة الخدمة وتفعيلها أو تعطيلها</p>
        </div>
        <Briefcase className="size-5 text-primary" />
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : providerServices.length > 0 ? (
        <div className="space-y-4">
          {providerServices.map((pService) => {
            const desc = getServiceDesc(pService.serviceId)
            return (
              <div
                key={pService.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-border bg-background/60 p-5 transition-all hover:border-primary/40"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-base text-foreground flex items-center gap-2">
                      <Sparkles className="size-4 text-primary" />
                      {getServiceName(pService.serviceId)}
                    </h4>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      pService.isActive ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted text-muted-foreground'
                    }`}>
                      {pService.isActive ? 'مفعلة' : 'معطلة'}
                    </span>
                  </div>
                  {desc && <p className="text-xs text-muted-foreground">{desc}</p>}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                    <span>السعر: <strong className="text-foreground font-semibold">{pService.price} ر.س</strong></span>
                    <span>•</span>
                    <span>المدة: <strong className="text-foreground font-semibold">{pService.duration} دقيقة</strong></span>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleServiceStatus(pService)}
                  disabled={togglingId === pService.id}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    pService.isActive 
                      ? 'bg-destructive/10 text-destructive hover:bg-destructive/20' 
                      : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                  }`}
                >
                  {togglingId === pService.id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : pService.isActive ? (
                    <>
                      <ToggleRight className="size-4" /> تعطيل الخدمة
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="size-4" /> تفعيل الخدمة
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <Briefcase className="mx-auto size-12 text-muted-foreground/40 mb-3" />
          <h4 className="text-base font-semibold text-foreground">لا توجد خدمات مضافة حالياً</h4>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed">
            يتم إضافة وتفعيل الخدمات المتاحة للخبيرة عبر لوحة التحكم أو عند استكمال إجراءات الانضمام بالمنصة.
          </p>
        </div>
      )}
    </div>
  )
}
