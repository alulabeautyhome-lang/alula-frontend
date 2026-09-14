'use client'

import React, { useState } from 'react'
import { useProviderStore } from '@/lib/providers/provider-context'
import { ServiceCard } from '@/components/provider/ServiceCard'
import { ServiceFormModal } from '@/components/provider/ServiceFormModal'
import { EmptyState } from '@/components/provider/UIStateWrapper'
import { Plus, Sparkles, Clock, AlertCircle } from 'lucide-react'

export default function ProviderServicesPage() {
  const {
    categories,
    approvedCatalog,
    providerServices,
    updateProviderService,
    removeProviderService,
    addProviderService,
    serviceRequests,
    requestNewService,
  } = useProviderStore()

  const [showAddModal, setShowAddModal] = useState(false)

  const existingIds = providerServices.map(s => s.serviceId)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">خدماتي وأسعار الخبيرة</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            إدارة قوائم الخدمات المعروضة للعميلات وتحديد أسعارك والمدة التقريبية
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all"
        >
          <Plus className="size-4" />
          <span>إضافة أو اقتراح خدمة جديدة</span>
        </button>
      </div>

      {/* Pending Service Suggestions Alert Box */}
      {serviceRequests.length > 0 && (
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
            <AlertCircle className="size-4 text-amber-600" />
            <span>طلبات الخدمات المقترحة قيد المراجعة لدى الإدارة ({serviceRequests.length})</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {serviceRequests.map(req => (
              <div
                key={req.id}
                className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-card p-3.5 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{req.serviceName}</span>
                  <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px]">
                    بانتظار موافقة الإدارة
                  </span>
                </div>
                <p className="text-muted-foreground text-[11px] line-clamp-1">{req.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Provider Active Services Grid */}
      {providerServices.length === 0 ? (
        <EmptyState
          title="لم تتم إضافة أي خدمة بعد"
          description="أضيفي من الخدمات المعتمدة من قبل المنصة لكي تتمكني من استقبال الطلبات من عميلات العلا."
          actionLabel="إضافة خدمة الآن"
          onAction={() => setShowAddModal(true)}
          icon={Sparkles}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {providerServices.map(service => (
            <ServiceCard
              key={service.serviceId}
              service={service}
              onUpdate={(id, p, d, en) => updateProviderService(id, p, d, en)}
              onRemove={id => removeProviderService(id)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {showAddModal && (
        <ServiceFormModal
          categories={categories}
          approvedCatalog={approvedCatalog}
          existingServiceIds={existingIds}
          onClose={() => setShowAddModal(false)}
          onAddExistingService={(id, p, d) => addProviderService(id, p, d)}
          onRequestNewService={(n, c, d, dur) => requestNewService(n, c, d, dur)}
        />
      )}
    </div>
  )
}
