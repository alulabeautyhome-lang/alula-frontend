'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { portfolioService } from '@/lib/api/services/portfolio/portfolio.service'
import type { PortfolioItem } from '@/lib/api/services/portfolio/portfolio.type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'
import {
  Upload,
  Trash2,
  Eye,
  Loader2,
  Image as ImageIcon,
  Plus,
  X,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  RefreshCw,
} from 'lucide-react'

export default function ProviderPortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  // Modals state
  const [previewItem, setPreviewItem] = useState<PortfolioItem | null>(null)
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<PortfolioItem | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Clear feedback messages after 4 seconds
  const showSuccess = (msg: string) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 4000)
  }

  const showError = (msg: string) => {
    setError(msg)
    setTimeout(() => setError(null), 5000)
  }

  const loadPortfolio = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await portfolioService.getMyPortfolio()
      setItems(res.data || [])
    } catch (err: unknown) {
      console.error('Failed to load portfolio:', err)
      showError(getErrorMessage(err, 'تعذّر تحميل معرض الأعمال. يرجى المحاولة مرة أخرى.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPortfolio()
  }, [loadPortfolio])

  const handleUploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showError('يرجى اختيار ملف صورة صالحة (PNG, JPG, WEBP).')
      return
    }

    // Limit file size (e.g. 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showError('حجم الصورة كبير جداً. يرجى رفع صورة أقل من 10 ميجابايت.')
      return
    }

    setUploading(true)
    setError(null)

    try {
      const res = await portfolioService.create(file)
      setItems(prev => [res.data, ...prev])
      showSuccess('تم إضافة الصورة إلى معرض الأعمال بنجاح ✨')
    } catch (err: unknown) {
      console.error('Failed to upload portfolio item:', err)
      showError(getErrorMessage(err, 'حدث خطأ أثناء رفع الصورة. يرجى التثبت من الاتصال والمحاولة مجدداً.'))
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      handleUploadFile(selectedFile)
    }
  }

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFile(e.dataTransfer.files[0])
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return

    const targetId = deleteConfirmItem.id
    setDeletingId(targetId)
    setError(null)

    try {
      await portfolioService.delete(targetId)
      setItems(prev => prev.filter(item => item.id !== targetId))
      showSuccess('تم حذف الصورة من معرض الأعمال.')
      setDeleteConfirmItem(null)
    } catch (err: unknown) {
      console.error('Failed to delete portfolio item:', err)
      showError(getErrorMessage(err, 'تعذّر حذف الصورة. يرجى المحاولة لاحقاً.'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-20 max-w-6xl">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-2">
            <Sparkles className="size-4" />
            معرض النماذج والأعمال
          </span>
          <h1 className="font-serif text-3xl font-bold text-foreground mt-1">
            معرض الأعمال
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            استعرض وادارة الصور والتطبيقات التي تعكس جودة احترافيتك للعملاء.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md transition-all disabled:opacity-60 shrink-0"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          {uploading ? 'جاري الرفع...' : 'إضافة صورة جديدة'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileInputChange}
        />
      </div>

      {/* Notifications / Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive animate-in fade-in">
          <AlertCircle className="size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success/5 p-4 text-sm text-success animate-in fade-in">
          <CheckCircle2 className="size-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-all ${
          dragActive
            ? 'border-primary bg-primary/5 scale-[1.01]'
            : 'border-border bg-card/50 hover:border-primary/50 hover:bg-card'
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="rounded-2xl bg-primary/10 p-4 text-primary">
            {uploading ? (
              <Loader2 className="size-8 animate-spin" />
            ) : (
              <Upload className="size-8" />
            )}
          </div>
          <div>
            <p className="font-bold text-sm text-foreground">
              انقري هنا لرفع صورة أو اسحبي الملف وأسقطيه مباشرة
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              يدعم الصور من نوع PNG, JPG, WEBP بحجم يصل إلى 10 ميجابايت
            </p>
          </div>
        </div>
      </div>

      {/* Portfolio Gallery Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-foreground flex items-center gap-2">
            <ImageIcon className="size-5 text-primary" />
            الصور الحالية ({items.length})
          </h2>

          <button
            onClick={loadPortfolio}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            تحديث
          </button>
        </div>

        {loading ? (
          /* Skeletons Loading Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(idx => (
              <div
                key={idx}
                className="aspect-square rounded-3xl bg-muted/60 animate-pulse border border-border"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-4">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-muted-foreground">
              <ImageIcon className="size-8" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">لا توجد صور في معرض أعمالك حتى الآن</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                قومي بإضافة صور نماذج عملك لزيادة ثقة العملاء وإبراز مهاراتك بشكل جذّاب.
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm"
            >
              <Plus className="size-4" />
              إضافة أول صورة
            </button>
          </div>
        ) : (
          /* Portfolio Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map(item => (
              <div
                key={item.id}
                onClick={() => item.imageUrl && setPreviewItem(item)}
                className={`group relative aspect-square ${item.imageUrl ? 'cursor-pointer' : ''} rounded-3xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-xl hover:border-primary/50 transition-all duration-300`}
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt="عمل خبيرة"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-secondary/40">
                    <ImageIcon className="size-10 text-muted-foreground" />
                  </div>
                )}

                {/* Dark Hover Overlay with Actions */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleteConfirmItem(item)
                      }}
                      title="حذف الصورة"
                      className="rounded-full bg-destructive/90 text-primary-foreground p-2 hover:bg-destructive/90 transition-colors shadow-sm"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-2xl bg-card/25 backdrop-blur-md text-primary-foreground px-3.5 py-1.5 text-xs font-semibold shadow-xs">
                      <Eye className="size-4" />
                      تكبير الصورة
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-foreground/90 backdrop-blur-md animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[92vh] w-full flex flex-col items-center justify-center animate-in zoom-in-95"
          >
            <button
              onClick={() => setPreviewItem(null)}
              className="absolute -top-12 end-0 rounded-full bg-card/20 text-primary-foreground p-2.5 hover:bg-card/40 transition-colors shadow-lg"
              title="إغلاق"
            >
              <X className="size-6" />
            </button>

            <div className="overflow-hidden rounded-3xl border border-card/20 bg-foreground/40 shadow-2xl p-2 max-h-[85vh] flex items-center justify-center">
              {previewItem.imageUrl && (
                <img
                  src={previewItem.imageUrl}
                  alt="معاينة العمل بالحجم الكامل"
                  className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-card border border-border p-6 shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-destructive/10 p-3 text-destructive shrink-0">
                <Trash2 className="size-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">تأكيد حذف الصورة</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  هل أنتِ متأكدة من رغبتك في حذف هذه الصورة من معرض أعمالك؟ لا يمكن التراجع عن هذه الخطوة.
                </p>
              </div>
            </div>

            <div className="aspect-video rounded-2xl overflow-hidden border border-border bg-secondary">
              {deleteConfirmItem.imageUrl ? (
                <img
                  src={deleteConfirmItem.imageUrl}
                  alt="الصورة المراد حذفها"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center">
                  <ImageIcon className="size-10 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                disabled={deletingId !== null}
                className="rounded-2xl border border-border px-5 py-2.5 text-xs font-semibold text-muted-foreground hover:bg-secondary transition-colors disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deletingId !== null}
                className="inline-flex items-center gap-2 rounded-2xl bg-destructive px-5 py-2.5 text-xs font-bold text-destructive-foreground hover:bg-destructive/90 shadow-md transition-all disabled:opacity-50"
              >
                {deletingId ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                {deletingId ? 'جاري الحذف...' : 'حذف الصورة'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
