'use client'

import React, { useState } from 'react'
import { Service, ProviderServiceInfo } from '@/lib/mock/types'
import { Sparkles, Clock, Edit2, Trash2, CheckCircle2, Ban } from 'lucide-react'

interface ServiceCardProps {
  service: Service & ProviderServiceInfo
  onUpdate: (serviceId: string, price: number, duration: string, isEnabled: boolean) => void
  onRemove: (serviceId: string) => void
}

export function ServiceCard({ service, onUpdate, onRemove }: ServiceCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [price, setPrice] = useState(service.price)
  const [duration, setDuration] = useState(service.estimatedDuration)

  const handleSave = () => {
    onUpdate(service.serviceId, Number(price), duration, service.isEnabled)
    setIsEditing(false)
  }

  return (
    <div className="relative flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-2xl bg-secondary text-primary">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h4 className="font-bold text-foreground">{service.name}</h4>
              <p className="text-xs text-muted-foreground">{service.description}</p>
            </div>
          </div>
          <button
            onClick={() => onUpdate(service.serviceId, service.price, service.estimatedDuration, !service.isEnabled)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-full border transition-colors ${service.isEnabled
                ? 'bg-success/10 text-success border-success/20'
                : 'bg-muted text-muted-foreground border-border'
              }`}
          >
            {service.isEnabled ? 'مفعلة' : 'معطلة'}
          </button>
        </div>

        {isEditing ? (
          <div className="mt-4 space-y-3 bg-muted/40 p-4 rounded-2xl border border-border">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">سعر الخدمة (ر.س)</label>
              <input
                type="number"
                value={price}
                onChange={e => setPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">المدة التقريبية</label>
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleSave}
                className="flex-1 rounded-xl bg-primary py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                حفظ التعديلات
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="rounded-xl border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between text-xs">
            <div>
              <span className="text-muted-foreground text-2xs">السعر المحدد:</span>
              <p className="font-serif text-xl font-bold text-primary">{service.price} ر.س</p>
            </div>
            <div className="text-end">
              <span className="text-muted-foreground text-2xs flex items-center gap-1">
                <Clock className="size-3 text-primary" />
                المدة التقريبية:
              </span>
              <p className="font-semibold text-foreground">{service.estimatedDuration}</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-3.5 flex items-center justify-between text-xs">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <Edit2 className="size-3.5" />
          تعديل السعر والمدة
        </button>
        <button
          onClick={() => onRemove(service.serviceId)}
          className="flex items-center gap-1.5 font-semibold text-destructive hover:underline"
        >
          <Trash2 className="size-3.5" />
          حذف الخدمة
        </button>
      </div>
    </div>
  )
}
