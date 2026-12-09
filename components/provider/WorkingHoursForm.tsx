'use client'

import React from 'react'
import { WorkingDayConfig } from '@/lib/mock/types'
import { Clock, Calendar, Check, Ban } from 'lucide-react'

interface WorkingHoursFormProps {
  workingHours: WorkingDayConfig[]
  onUpdateDay: (dayIndex: number, data: Partial<WorkingDayConfig>) => void
}

export function WorkingHoursForm({ workingHours, onUpdateDay }: WorkingHoursFormProps) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
      <div className="border-b border-border pb-4">
        <h3 className="font-serif text-xl font-bold text-foreground">إعدادات أوقات وأيام العمل</h3>
        <p className="text-xs text-muted-foreground mt-1">
          حددي أيام العمل وساعات التوفر لاستقبال طلبات الحجز من عميلات العلا.
        </p>
      </div>

      <div className="space-y-3">
        {workingHours.map(day => (
          <div
            key={day.dayIndex}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition-all ${
              day.isWorking
                ? 'border-border bg-card'
                : 'border-border bg-muted/40 text-muted-foreground'
            }`}
          >
            {/* Day name & toggle */}
            <div className="flex items-center gap-3 min-w-[140px]">
              <button
                type="button"
                onClick={() => onUpdateDay(day.dayIndex, { isWorking: !day.isWorking })}
                className={`grid size-6 place-items-center rounded-lg border transition-colors ${
                  day.isWorking ? 'border-success bg-success text-success-foreground' : 'border-border bg-card'
                }`}
              >
                {day.isWorking && <Check className="size-4" strokeWidth={3} />}
              </button>
              <span className={`text-xs font-bold ${day.isWorking ? 'text-foreground' : 'text-muted-foreground'}`}>
                {day.dayName}
              </span>
              {!day.isWorking && (
                <span className="text-2xs font-semibold text-destructive bg-destructive/5 px-2 py-0.5 rounded-full">
                  إجازة
                </span>
              )}
            </div>

            {/* Hours selector */}
            {day.isWorking ? (
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5 bg-muted/50 rounded-xl px-3 py-2 border border-border">
                  <Clock className="size-3.5 text-primary" />
                  <span className="text-muted-foreground">من:</span>
                  <input
                    type="time"
                    value={day.startTime}
                    onChange={e => onUpdateDay(day.dayIndex, { startTime: e.target.value })}
                    className="bg-transparent font-semibold focus:outline-none text-xs"
                  />
                </div>

                <span className="text-muted-foreground font-bold">—</span>

                <div className="flex items-center gap-1.5 bg-muted/50 rounded-xl px-3 py-2 border border-border">
                  <Clock className="size-3.5 text-primary" />
                  <span className="text-muted-foreground">إلى:</span>
                  <input
                    type="time"
                    value={day.endTime}
                    onChange={e => onUpdateDay(day.dayIndex, { endTime: e.target.value })}
                    className="bg-transparent font-semibold focus:outline-none text-xs"
                  />
                </div>
              </div>
            ) : (
              <span className="text-xs text-muted-foreground italic">يوم عطلة مغلق للحجوزات</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
