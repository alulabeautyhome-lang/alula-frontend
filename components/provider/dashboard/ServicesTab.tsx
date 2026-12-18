'use client'

import React, { useEffect, useState } from 'react'
import {
  getMyProviderServices,
  createProviderService,
  deactivateProviderService,
} from '@/lib/api/services/provider-services/provider-services.service'
import { getCategories } from '@/lib/api/services/categories/categories.service'
import { getServices } from '@/lib/api/services/services/services.service'
import type { ProviderService } from '@/lib/api/services/provider-services/provider-services.type'
import type { Category } from '@/lib/api/services/categories/categories.type'
import type { Service } from '@/lib/api/services/services/services.type'
import { Loader2, Briefcase, Plus, Trash2, CheckCircle2 } from 'lucide-react'

export function ServicesTab() {
  const [providerServices, setProviderServices] = useState<ProviderService[]>([])
  const [loading, setLoading] = useState(true)

  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [allServices, setAllServices] = useState<Service[]>([])
  const [adding, setAdding] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  // Add Form state
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('60')

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedCategoryId) {
      loadServicesForCategory(selectedCategoryId)
    } else {
      setAllServices([])
      setSelectedServiceId('')
    }
  }, [selectedCategoryId])

  async function loadData() {
    try {
      setLoading(true)
      const [servicesData, categoriesData] = await Promise.all([
        getMyProviderServices(),
        getCategories(),
      ])
      setProviderServices(servicesData)
      setAllCategories(categoriesData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function loadServicesForCategory(categoryId: string) {
    try {
      // getServices returns all services; filter by categoryId client-side
      const services = await getServices()
      const list = Array.isArray(services) ? services : []
      setAllServices(list.filter(s => (s.categoryId === categoryId || s.category?.id === categoryId) && Boolean(s.isActive)))
    } catch (error) {
      console.error('Failed to load services for category', error)
    }
  }

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault()
    const durationMinutes = parseInt(duration, 10)
    if (durationMinutes < 15 || durationMinutes > 240 || durationMinutes % 15 !== 0) {
      alert('يجب أن تكون المدة بين 15 و240 دقيقة وبمضاعفات 15 دقيقة.')
      return
    }
    setAdding(true)
    setSuccessMsg('')
    try {
      await createProviderService(selectedServiceId, parseFloat(price), parseInt(duration))

      setSuccessMsg('تم إضافة الخدمة بنجاح')
      setTimeout(() => setSuccessMsg(''), 3000)

      // Reset form
      setShowAddForm(false)
      setSelectedCategoryId('')
      setSelectedServiceId('')
      setPrice('')
      setDuration('60')

      // Reload list
      loadData()
    } catch (error) {
      console.error('Failed to add service', error)
      alert('حدث خطأ أثناء إضافة الخدمة، قد تكون مضافة مسبقاً.')
    } finally {
      setAdding(false)
    }
  }

  const handleDeactivateService = async (id: string) => {
    if (!confirm('هل أنت متأكدة من إيقاف هذه الخدمة؟')) return
    try {
      await deactivateProviderService(id)
      setProviderServices(prev => prev.map(s => s.id === id ? { ...s, isActive: false } : s))
    } catch (error) {
      console.error('Failed to deactivate service', error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h2 className="text-xl font-bold font-serif text-foreground flex items-center gap-2">
          <Briefcase className="size-5 text-primary" />
          الخدمات والأسعار
        </h2>

        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 bg-primary/10 text-primary hover:bg-primary/20 px-4 py-2 rounded-xl text-sm font-bold transition-all"
          >
            <Plus className="size-4" />
            إضافة خدمة جديدة
          </button>
        )}
      </div>

      {successMsg && (
        <div className="p-4 bg-success/10 border border-success/20 rounded-xl text-success flex items-center gap-3">
          <CheckCircle2 className="size-5" />
          <span className="font-semibold text-sm">{successMsg}</span>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddService}
          className="p-5 border border-primary/20 bg-primary/5 rounded-2xl space-y-4 animate-fade-in"
        >
          <h3 className="text-sm font-bold text-primary mb-2">إضافة خدمة جديدة لملفك</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">القسم</label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                required
              >
                <option value="">اختاري القسم...</option>
                {allCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">الخدمة</label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                required
                disabled={!selectedCategoryId || allServices.length === 0}
              >
                <option value="">اختاري الخدمة...</option>
                {allServices.map(srv => (
                  <option key={srv.id} value={srv.id}>{srv.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">السعر (ر.س)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">المدة (بالدقائق)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                required
                min="15"
                max="240"
                step="15"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={adding}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-5 py-2 rounded-xl font-bold text-xs shadow-sm transition-all disabled:opacity-70 flex items-center gap-2"
            >
              {adding && <Loader2 className="size-3 animate-spin" />}
              تأكيد وإضافة
            </button>
            <button
              type="button"
              onClick={() => { setShowAddForm(false); setSelectedCategoryId('') }}
              className="text-muted-foreground hover:text-foreground text-xs font-bold px-4 py-2"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {providerServices.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="size-12 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className="text-lg font-serif font-bold text-foreground">لا توجد خدمات مضافة</h3>
          <p className="text-sm text-muted-foreground mt-1">أضيفي خدماتك ليتمكن العملاء من حجزها.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {providerServices.map(item => (
            <div
              key={item.id}
              className={`rounded-2xl border bg-background p-4 relative group transition-colors ${
                item.isActive ? 'border-border hover:border-primary/50' : 'border-border opacity-60'
              }`}
            >
              {item.isActive && (
                <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDeactivateService(item.id)}
                    className="p-1.5 bg-destructive/5 text-destructive rounded-lg hover:bg-destructive/10 transition-colors"
                    title="إيقاف الخدمة"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              )}

              {!item.isActive && (
                <div className="text-xs font-bold text-muted-foreground bg-muted w-fit px-2 py-0.5 rounded-full mb-2">
                  موقوفة
                </div>
              )}

              <div className="mt-1">
                <p className="text-xs text-muted-foreground">رقم الخدمة: {item.serviceId.slice(0, 8)}...</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border mt-3">
                <span className="font-bold text-lg text-foreground">
                  {item.price}{' '}
                  <span className="text-xs font-normal text-muted-foreground">ر.س</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                  {item.duration} دقيقة
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
