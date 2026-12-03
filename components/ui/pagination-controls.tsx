'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PaginationMeta } from '@/lib/api/pagination'
import { canRequestNextPage } from '@/lib/api/pagination'

export function PaginationControls({ meta, onPageChange }: { meta: PaginationMeta | null; onPageChange: (page: number) => void }) {
  if (!meta || meta.totalPages <= 1) return null
  const canReadNextOffset = canRequestNextPage(meta)
  return (
    <nav aria-label="التنقل بين الصفحات" className="mt-5 flex items-center justify-center gap-4" dir="rtl">
      <button type="button" disabled={!meta.hasPreviousPage} onClick={() => onPageChange(meta.page - 1)} className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight className="size-4" /> السابقة</button>
      <span aria-live="polite" className="text-xs text-muted-foreground">صفحة {meta.page} من {meta.totalPages} · {meta.total} نتيجة</span>
      <button type="button" disabled={!canReadNextOffset} onClick={() => onPageChange(meta.page + 1)} className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40" title={meta.hasNextPage && !canReadNextOffset ? 'تم الوصول إلى حد تصفح السجلات' : undefined}>التالي <ChevronLeft className="size-4" /></button>
    </nav>
  )
}
