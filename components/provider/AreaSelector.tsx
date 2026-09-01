'use client'

import React, { useState } from 'react'
import { City } from '@/lib/mock/types'
import { MapPin, Check, Plus, AlertCircle } from 'lucide-react'

interface AreaSelectorProps {
  cities: City[]
  selectedAreas: string[]
  onToggleArea: (areaName: string) => void
  onSaveAreas?: (areas: string[]) => void
}

export function AreaSelector({
  cities,
  selectedAreas,
  onToggleArea,
  onSaveAreas,
}: AreaSelectorProps) {
  const [selectedCityId, setSelectedCityId] = useState<string>(cities[0]?.id || 'alula')
  const activeCity = cities.find(c => c.id === selectedCityId) || cities[0]

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-6">
      {/* City Switcher */}
      <div>
        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
          المدينة المستهدفة
        </label>
        <div className="flex flex-wrap gap-2">
          {cities.map(city => (
            <button
              key={city.id}
              onClick={() => setSelectedCityId(city.id)}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                selectedCityId === city.id
                  ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'border-border bg-muted/30 hover:border-primary/50 text-foreground'
              }`}
            >
              <MapPin className="size-3.5" />
              <span>{city.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Areas Checklist */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            المناطق التي أخدمها في {activeCity.name}
          </label>
          <span className="text-xs font-semibold text-primary">
            تم اختيار {selectedAreas.length} منطقة
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeCity.areas.map(area => {
            const isSelected = selectedAreas.includes(area.name)

            return (
              <button
                key={area.id}
                type="button"
                onClick={() => onToggleArea(area.name)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/10 text-primary font-bold shadow-xs'
                    : 'border-border bg-card hover:border-primary/40 text-foreground'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`grid size-5 place-items-center rounded-lg border transition-colors ${
                      isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'
                    }`}
                  >
                    {isSelected && <Check className="size-3.5" strokeWidth={3} />}
                  </div>
                  <span className="text-xs">{area.name}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Expandability Notice */}
      <div className="rounded-2xl bg-secondary/50 border border-border p-4 text-xs text-muted-foreground flex items-start gap-2.5">
        <AlertCircle className="size-4 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-foreground">معلومة تهمك</p>
          يمكنك تحديد وتحديث المناطق المخدومة في أي وقت. سيتم إشعار العميلات المتواجدات في هذه الأحياء بظهور خدماتك لهن.
        </div>
      </div>
    </div>
  )
}
