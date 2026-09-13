'use client'

import React from 'react'
import { useProviderStore } from '@/lib/providers/provider-context'
import { AreaSelector } from '@/components/provider/AreaSelector'

export default function ProviderAreasPage() {
  const { cities, selectedAreas, toggleArea, setSelectedAreas } = useProviderStore()

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-border/80 pb-6">
        <h1 className="font-serif text-3xl font-bold text-foreground">مناطق التغطية والخدمة</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          حدد وتحديث الأحياء السكنية التي تخدمينها في العلا للتأكد من وصول طلبات القريبات منك
        </p>
      </div>

      <AreaSelector
        cities={cities}
        selectedAreas={selectedAreas}
        onToggleArea={name => toggleArea(name)}
        onSaveAreas={areas => setSelectedAreas(areas)}
      />
    </div>
  )
}
