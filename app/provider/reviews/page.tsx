'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  Star,
  CheckCircle2,
  XCircle,
  Clock3,
  Loader2,
  MessageSquare,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '@/lib/context/auth-context'
import { ratingsReviewsService } from '@/lib/api/services/ratings-review/ratings-reviews.service'
import type {
  ProviderReview,
  ProviderRatingSummary,
} from '@/lib/api/services/ratings-review/ratings-reviews.type'

export default function ProviderReviewsPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'PENDING' | 'ALL'>('PENDING')
  
  const [pendingReviews, setPendingReviews] = useState<ProviderReview[]>([])
  const [allReviews, setAllReviews] = useState<ProviderReview[]>([])
  const [summary, setSummary] = useState<ProviderRatingSummary | null>(null)
  
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [pendingRes, summaryRes] = await Promise.all([
        ratingsReviewsService.getMyPendingReviews().catch(() => []),
        user?.id ? ratingsReviewsService.getProviderRatingSummary(user.id).catch(() => null) : Promise.resolve(null),
      ])

      setPendingReviews(pendingRes || [])
      setSummary(summaryRes)

      if (user?.id) {
        const allRes = await ratingsReviewsService.getProviderReviews(user.id).catch(() => [])
        setAllReviews(allRes || [])
      }
    } catch (err: any) {
      console.error('Failed to load reviews:', err)
      setError('تعذّر تحميل قائمة التقييمات والتعليقات')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleApprove = async (reviewId: string) => {
    setActionId(reviewId)
    try {
      await ratingsReviewsService.approveComment(reviewId)
      notify('تمت الموافقة على التعليق ونشره بنجاح ✨')
      setPendingReviews((prev) => prev.filter((r) => r.id !== reviewId))
      if (user?.id) {
        const allRes = await ratingsReviewsService.getProviderReviews(user.id).catch(() => [])
        setAllReviews(allRes || [])
      }
    } catch (err: any) {
      console.error('Failed to approve review:', err)
      notify('حدث خطأ أثناء موافقة التعليق')
    } finally {
      setActionId(null)
    }
  }

  const handleReject = async (reviewId: string) => {
    setActionId(reviewId)
    try {
      await ratingsReviewsService.rejectComment(reviewId)
      notify('تم رفض التعليق')
      setPendingReviews((prev) => prev.filter((r) => r.id !== reviewId))
    } catch (err: any) {
      console.error('Failed to reject review:', err)
      notify('حدث خطأ أثناء رفض التعليق')
    } finally {
      setActionId(null)
    }
  }

  const averageRating = summary ? Number(summary.averageRating) || 0 : 0
  const totalReviewsCount = summary ? summary.totalReviews : allReviews.length

  return (
    <div className="space-y-6 animate-fade-in pb-20 max-w-4xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <span className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-2">
            <MessageSquare className="size-4" />
            إدارة آراء العميلات
          </span>
          <h1 className="font-serif text-3xl font-bold text-foreground mt-1">
            التقييمات والتعليقات
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            مراجعة التعليقات المعلقة بانتظار الموافقة أو الرفض، واستعراض كافة التقييمات.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 text-primary ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* Toast alert */}
      {toast && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 p-4 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 p-4 text-xs font-bold text-rose-700 dark:text-rose-400 animate-in fade-in">
          {error}
        </div>
      )}

      {/* Summary Score Card */}
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 font-extrabold text-2xl">
            {averageRating > 0 ? averageRating.toFixed(1) : '5.0'}
          </div>
          <div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`size-4 ${
                    star <= Math.round(averageRating || 5)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs font-bold text-foreground mt-1">
              إجمالي {totalReviewsCount} تقييم معتمد
            </p>
            <p className="text-[11px] text-muted-foreground">
              التعليقات تظهر للعميلات فور اعتمادك لها
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-secondary/50 rounded-2xl px-4 py-3 border border-border text-xs font-semibold">
          <Clock3 className="size-4 text-amber-600" />
          <span>{pendingReviews.length} تعليقات بانتظار مراجعتك</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <button
          onClick={() => setActiveTab('PENDING')}
          className={`flex items-center gap-2 border-b-2 px-4 pb-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'PENDING'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Clock3 className="size-4" />
          <span>التعليقات المعلقة</span>
          {pendingReviews.length > 0 && (
            <span className="rounded-full bg-amber-500 text-white px-2 py-0.5 text-[10px] font-bold">
              {pendingReviews.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('ALL')}
          className={`flex items-center gap-2 border-b-2 px-4 pb-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'ALL'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Star className="size-4" />
          <span>جميع التقييمات والتعليقات ({allReviews.length})</span>
        </button>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-4 text-xs font-medium text-muted-foreground">جاري تحميل البيانات...</p>
        </div>
      ) : activeTab === 'PENDING' ? (
        /* Pending Comments List */
        pendingReviews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center space-y-3">
            <CheckCircle2 className="mx-auto size-10 text-emerald-500/70" />
            <p className="text-sm font-bold text-foreground">لا توجد تعليقات معلقة حالياً</p>
            <p className="text-xs text-muted-foreground">
              لقد قمت بمراجعة كافة التعليقات الواردة على خدماتك.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingReviews.map((rev) => {
              const customerName = rev.customer?.name || 'عميلة'
              const dateStr = new Date(rev.createdAt).toLocaleDateString('ar-SA', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })

              return (
                <div
                  key={rev.id}
                  className="rounded-3xl border border-amber-200 dark:border-amber-900/40 bg-card p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-full bg-secondary border border-border overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-primary">
                        {rev.customer?.profileImage ? (
                          <img
                            src={rev.customer.profileImage}
                            alt={customerName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          customerName.charAt(0)
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-foreground">{customerName}</p>
                        <p className="text-[11px] text-muted-foreground">{dateStr}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`size-4 ${
                              s <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-muted-foreground/30'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                        معلق
                      </span>
                    </div>
                  </div>

                  {rev.comment ? (
                    <div className="rounded-2xl bg-secondary/40 p-4 text-xs sm:text-sm text-foreground leading-6">
                      &ldquo;{rev.comment}&rdquo;
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      (العميلة أرسلت تقييماً بالنجوم فقط بدون نص تعليق)
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => handleReject(rev.id)}
                      disabled={actionId === rev.id}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-300 bg-background px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors disabled:opacity-50"
                    >
                      {actionId === rev.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <XCircle className="size-3.5" />
                      )}
                      <span>رفض التعليق</span>
                    </button>

                    <button
                      onClick={() => handleApprove(rev.id)}
                      disabled={actionId === rev.id}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 text-xs font-bold shadow-md transition-all disabled:opacity-50"
                    >
                      {actionId === rev.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="size-3.5" />
                      )}
                      <span>موافقة ونشر التعليق ✨</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : (
        /* All Reviews Tab */
        allReviews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center text-xs text-muted-foreground">
            لا توجد تقييمات مسجلة بعد.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allReviews.map((rev) => {
              const customerName = rev.customer?.name || 'عميلة'
              const dateStr = new Date(rev.createdAt).toLocaleDateString('ar-SA', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })

              return (
                <div
                  key={rev.id}
                  className="rounded-3xl border border-border bg-card p-4 shadow-xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-full bg-secondary border border-border overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-primary">
                          {rev.customer?.profileImage ? (
                            <img
                              src={rev.customer.profileImage}
                              alt={customerName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            customerName.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-xs text-foreground">{customerName}</p>
                          <p className="text-[10px] text-muted-foreground">{dateStr}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`size-3.5 ${
                              s <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-muted-foreground/30'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {rev.comment && (
                      <p className="text-xs leading-5 text-muted-foreground bg-secondary/30 rounded-xl p-3">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                    <span>حالة التعليق:</span>
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        rev.commentStatus === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : rev.commentStatus === 'REJECTED'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                      }`}
                    >
                      {rev.commentStatus === 'APPROVED'
                        ? 'معتمد ومقبول'
                        : rev.commentStatus === 'REJECTED'
                        ? 'مرفوض'
                        : 'معلق'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}
