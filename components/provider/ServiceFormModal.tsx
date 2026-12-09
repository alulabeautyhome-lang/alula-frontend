'use client'

import React, { useState } from 'react'
import { Service, ServiceCategory } from '@/lib/mock/types'
import { X, Sparkles, PlusCircle, AlertCircle, CheckCircle2 } from 'lucide-react'

interface ServiceFormModalProps {
  categories: ServiceCategory[]
  approvedCatalog: Service[]
  existingServiceIds: string[]
  onClose: () => void
  onAddExistingService: (serviceId: string, price: number, duration: string) => void
  onRequestNewService: (name: string, categoryId: string, description: string, duration: string) => void
}

export function ServiceFormModal({
  categories,
  approvedCatalog,
  existingServiceIds,
  onClose,
  onAddExistingService,
  onRequestNewService,
}: ServiceFormModalProps) {
  const [tab, setTab] = useState<'catalog' | 'suggest'>('catalog')

  // Catalog Form state
  const availableCatalog = approvedCatalog.filter(s => !existingServiceIds.includes(s.id))
  const [selectedServiceId, setSelectedServiceId] = useState(availableCatalog[0]?.id || '')
  const selectedCatalogItem = approvedCatalog.find(s => s.id === selectedServiceId)
  const [customPrice, setCustomPrice] = useState<number>(selectedCatalogItem?.defaultPrice || 300)
  const [customDuration, setCustomDuration] = useState<string>(
    selectedCatalogItem?.estimatedDuration || 'ساعة ونصف'
  )

  // Suggest Form state
  const [suggestName, setSuggestName] = useState('')
  const [suggestCategory, setSuggestCategory] = useState(categories[0]?.id || 'makeup')
  const [suggestDesc, setSuggestDesc] = useState('')
  const [suggestDuration, setSuggestDuration] = useState('ساعة ونصف')
  const [submittedSuggest, setSubmittedSuggest] = useState(false)

  const handleAddCatalogSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedServiceId) return
    onAddExistingService(selectedServiceId, customPrice, customDuration)
    onClose()
  }

  const handleSuggestSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!suggestName.trim()) return
    onRequestNewService(suggestName, suggestCategory, suggestDesc, suggestDuration)
    setSubmittedSuggest(true)
    setTimeout(() => {
      onClose()
    }, 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-5 bg-muted/30">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <h3 className="font-serif text-xl font-bold">إضافة أو اقتراح خدمة</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border bg-muted/20 p-2 gap-2">
          <button
            onClick={() => setTab('catalog')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-2xl transition-all ${tab === 'catalog'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-card'
              }`}
          >
            اختيار من الخدمات المعتمدة
          </button>
          <button
            onClick={() => setTab('suggest')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-2xl transition-all ${tab === 'suggest'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-card'
              }`}
          >
            اقتراح خدمة جديدة
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {tab === 'catalog' ? (
            <form onSubmit={handleAddCatalogSubmit} className="space-y-4 text-sm">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                  اختر الخدمة المعتمدة
                </label>
                {availableCatalog.length === 0 ? (
                  <p className="text-xs text-warning bg-warning/5 p-3 rounded-xl border border-warning/30">
                    لقد قمت بإضافة كافة الخدمات المتاحة حالياً! يمكنك اقتراح خدمة جديدة.
                  </p>
                ) : (
                  <select
                    value={selectedServiceId}
                    onChange={e => {
                      setSelectedServiceId(e.target.value)
                      const item = approvedCatalog.find(s => s.id === e.target.value)
                      if (item) {
                        setCustomPrice(item.defaultPrice)
                        setCustomDuration(item.estimatedDuration)
                      }
                    }}
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  >
                    {availableCatalog.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.estimatedDuration})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {selectedCatalogItem && (
                <div className="rounded-2xl bg-muted/40 p-3 text-xs text-muted-foreground">
                  <p>{selectedCatalogItem.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                    سعرك للخدمة (ر.س)
                  </label>
                  <input
                    type="number"
                    value={customPrice}
                    onChange={e => setCustomPrice(Number(e.target.value))}
                    min={50}
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                    المدة التقريبية
                  </label>
                  <input
                    type="text"
                    value={customDuration}
                    onChange={e => setCustomDuration(e.target.value)}
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={availableCatalog.length === 0}
                className="w-full mt-2 rounded-2xl bg-primary py-3.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                إضافة الخدمة إلى ملفي
              </button>
            </form>
          ) : (
            <form onSubmit={handleSuggestSubmit} className="space-y-4 text-sm">
              {submittedSuggest ? (
                <div className="text-center py-6 space-y-3">
                  <div className="grid size-14 place-items-center rounded-full bg-success/10 text-success mx-auto">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <h4 className="font-serif text-lg font-bold">تم إرسال اقتراح الخدمة!</h4>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                    تم تسجيل الخدمة بحالة <span className="font-bold text-warning">بانتظار موافقة الإدارة</span>. سيتم إشعارك فور اعتمادها.
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-2xl bg-primary/5 border border-primary/20 p-3.5 text-xs text-primary/80 flex items-start gap-2">
                    <AlertCircle className="size-4 shrink-0 mt-0.5 text-primary" />
                    <span>
                      إذا لم تجدي الخدمة المطلوبة في القائمة، يمكنك طلب إضافتها وسيراجعها فريق المنصة للموافقة.
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                      اسم الخدمة المقترحة
                    </label>
                    <input
                      type="text"
                      required
                      value={suggestName}
                      onChange={e => setSuggestName(e.target.value)}
                      placeholder="مثال: تركيب رموش دائم 6D"
                      className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                      القسم التابع لها
                    </label>
                    <select
                      value={suggestCategory}
                      onChange={e => setSuggestCategory(e.target.value)}
                      className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                      وصف مختصر للخدمة
                    </label>
                    <textarea
                      rows={2}
                      value={suggestDesc}
                      onChange={e => setSuggestDesc(e.target.value)}
                      placeholder="اشرحي تفاصيل الخدمة والمواد المستخدمة..."
                      className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                      المدة التقريبية
                    </label>
                    <input
                      type="text"
                      value={suggestDuration}
                      onChange={e => setSuggestDuration(e.target.value)}
                      placeholder="ساعة ونصف"
                      className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 rounded-2xl bg-primary py-3.5 text-xs font-bold text-primary-foreground hover:bg-primary/90"
                  >
                    إرسال طلب الخدمة للإدارة
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
