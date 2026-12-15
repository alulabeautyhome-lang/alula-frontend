'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Pencil, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import {
  getAllCitiesForAdmin,
  createCity,
  updateCity,
  activateCity,
  deactivateCity,
} from '@/lib/api/services/cities/cities.service'
import type { City } from '@/lib/api/services/cities/cities.type'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'

/* ══════════════════════════════════════════════
   Toggle Switch
══════════════════════════════════════════════ */
function ToggleSwitch({ checked, loading, onChange, label }: {
  checked: boolean; loading: boolean; onChange: () => void; label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={loading}
      onClick={onChange}
      className={[
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-success' : 'bg-muted-foreground/30',
      ].join(' ')}
    >
      <span className={[
        'pointer-events-none block h-4 w-4 rounded-full bg-card shadow-md ring-0 transition-transform duration-300',
        checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5 rtl:-translate-x-0.5',
        loading ? 'animate-pulse' : '',
      ].join(' ')} />
    </button>
  )
}

/* ══════════════════════════════════════════════
   City Row – normal view
══════════════════════════════════════════════ */
function CityRow({
  city,
  onEdit,
  onToggle,
  isToggling,
}: {
  city: City
  onEdit: () => void
  onToggle: () => void
  isToggling: boolean
}) {
  const formattedDate = new Date(city.createdAt).toLocaleDateString('ar-SA', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEdit}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onEdit()}
      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-border p-4 transition-all duration-200 hover:border-primary/30 hover:bg-muted/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Avatar */}
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {city.name.slice(0, 1)}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{city.name}</p>
          <Pencil className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{formattedDate}</p>
      </div>

      {/* Status badge */}
      <Badge
        variant={city.isActive ? 'secondary' : 'outline'}
        className={city.isActive ? 'text-success' : 'text-muted-foreground'}
      >
        {city.isActive ? 'نشطة' : 'غير نشطة'}
      </Badge>

      {/* Toggle switch – stops click from bubbling to edit */}
      <div
        className="flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {city.isActive ? 'نشطة' : 'موقوفة'}
        </span>
        <ToggleSwitch
          checked={city.isActive}
          loading={isToggling}
          onChange={onToggle}
          label={city.isActive ? 'إيقاف المدينة' : 'تفعيل المدينة'}
        />
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   City Row – edit mode (inline)
══════════════════════════════════════════════ */
function CityEditRow({
  city,
  onSave,
  onCancel,
}: {
  city: City
  onSave: (newName: string) => Promise<void>
  onCancel: () => void
}) {
  const [value, setValue] = useState(city.name)
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select() }, [])

  const handleSave = async () => {
    const trimmed = value.trim()
    if (!trimmed) { toast.error('الاسم لا يمكن أن يكون فارغاً'); return }
    if (trimmed === city.name) { onCancel(); return }
    setSaving(true)
    await onSave(trimmed)
    setSaving(false)
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-primary/40 bg-muted/30 p-4 shadow-sm">
      {/* Avatar */}
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
        {value.slice(0, 1) || city.name.slice(0, 1)}
      </div>

      {/* Editable input */}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave()
          if (e.key === 'Escape') onCancel()
        }}
        disabled={saving}
        className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-semibold outline-none ring-0 transition-all focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
        placeholder="اسم المدينة"
        dir="auto"
      />

      {/* Action buttons */}
      <div className="flex items-center gap-1.5">
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={onCancel}
          disabled={saving}
          aria-label="إلغاء التعديل"
        >
          <X className="size-4" />
        </Button>
        <Button
          size="icon-sm"
          onClick={handleSave}
          disabled={saving}
          aria-label="حفظ التعديل"
        >
          {saving
            ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            : <Check className="size-4" />}
        </Button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Main component
══════════════════════════════════════════════ */
export function CitiesManagement() {
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')

  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)

  /* ── fetch ── */
  const fetchCities = () => {
    setLoading(true)
    setError(null)
    getAllCitiesForAdmin()
      .then(setCities)
      .catch((err) => setError(getErrorMessage(err, 'تعذّر تحميل المدن')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchCities()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ── filter ── */
  const filtered = useMemo(
    () => cities.filter((c) => c.name.includes(query)),
    [cities, query]
  )

  /* ── add ── */
  const handleAdd = async () => {
    if (!newName.trim()) { toast.error('الرجاء إدخال اسم المدينة'); return }
    setAdding(true)
    try {
      const created = await createCity(newName.trim())
      setCities((prev) => [created, ...prev])
      toast.success('تمت إضافة المدينة بنجاح')
      setNewName('')
      setShowAdd(false)
    } catch (err) { toast.error(getErrorMessage(err, 'فشل إضافة المدينة')) }
    finally { setAdding(false) }
  }

  /* ── update ── */
  const handleUpdate = async (id: string, name: string) => {
    try {
      const updated = await updateCity(id, name)
      setCities((prev) => prev.map((c) => (c.id === id ? updated : c)))
      toast.success('تم تحديث اسم المدينة')
      setEditingId(null)
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث المدينة')) }
  }

  /* ── toggle ── */
  const handleToggle = async (id: string) => {
    const city = cities.find((c) => c.id === id)
    if (!city) return
    setTogglingIds((prev) => new Set(prev).add(id))
    try {
      const updated = city.isActive ? await deactivateCity(id) : await activateCity(id)
      setCities((prev) => prev.map((c) => (c.id === id ? updated : c)))
      toast.success(updated.isActive ? 'تم تفعيل المدينة' : 'تم إيقاف المدينة')
    } catch (err) { toast.error(getErrorMessage(err, 'فشل تحديث حالة المدينة')) }
    finally { setTogglingIds((prev) => { const s = new Set(prev); s.delete(id); return s }) }
  }

  /* ─── render ─── */
  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-primary">إدارة المحتوى</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">المدن</h1>
          <p className="mt-2 text-sm text-muted-foreground">إدارة المدن المتاحة وتفعيلها أو إيقافها</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus data-icon="inline-start" />
          إضافة مدينة
        </Button>
      </div>

      {/* Main card */}
      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">{filtered.length} مدينة</CardTitle>
          <div className="flex gap-2">
            <div className="relative flex-1 sm:w-72">
              <Search className="absolute start-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                className="pe-3 ps-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن مدينة..."
              />
            </div>
            <Button variant="outline" size="icon" aria-label="الفلاتر">
              <SlidersHorizontal />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {loading && (
            <p className="py-14 text-center text-sm text-muted-foreground animate-pulse">جارٍ التحميل…</p>
          )}
          {error && (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <button
                type="button"
                onClick={() => fetchCities()}
                className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
              >
                إعادة المحاولة
              </button>
            </div>
          )}
          {!loading && !error && (
            <div className="flex flex-col gap-2">
              {filtered.map((city) => {
                if (editingId === city.id) {
                  return (
                    <CityEditRow
                      key={city.id}
                      city={city}
                      onSave={(name) => handleUpdate(city.id, name)}
                      onCancel={() => setEditingId(null)}
                    />
                  )
                }

                return (
                  <CityRow
                    key={city.id}
                    city={city}
                    onEdit={() => setEditingId(city.id)}
                    onToggle={() => handleToggle(city.id)}
                    isToggling={togglingIds.has(city.id)}
                  />
                )
              })}

              {filtered.length === 0 && (
                <div className="py-14 text-center text-sm text-muted-foreground">لا توجد مدن مطابقة</div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>إضافة مدينة جديدة</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => { setShowAdd(false); setNewName('') }} aria-label="إغلاق">
                <X />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Input
                placeholder="اسم المدينة"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setShowAdd(false); setNewName('') }}>إلغاء</Button>
                <Button onClick={handleAdd} disabled={adding}>
                  {adding
                    ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    : <Check data-icon="inline-start" />}
                  حفظ
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
