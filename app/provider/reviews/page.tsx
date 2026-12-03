'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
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
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readPaginatedData } from '@/lib/api/pagination'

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
  const [hasLoadError, setHasLoadError] = useState(false)
  const [pendingPage, setPendingPage] = useState(1)
  const [allPage, setAllPage] = useState(1)
  const [pendingMeta, setPendingMeta] = useState<PaginationMeta | null>(null)
  const [allMeta, setAllMeta] = useState<PaginationMeta | null>(null)
  const loadRequestId = useRef(0)

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const loadData = useCallback(async () => {
    const requestId = ++loadRequestId.current
    if (!user?.id) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    setHasLoadError(false)

    try {
      const [pendingRes, summaryRes, allRes] = await Promise.all([
        ratingsReviewsService.getMyPendingReviews({ page: pendingPage }),
        ratingsReviewsService.getProviderRatingSummary(user.id),
        ratingsReviewsService.getProviderReviews(user.id, { page: allPage }),
      ])
      if (requestId !== loadRequestId.current) return

      setPendingReviews(readPaginatedData(pendingRes))
      setPendingMeta(pendingRes.meta)
      setSummary(summaryRes)
      setAllReviews(readPaginatedData(allRes))
      setAllMeta(allRes.meta)
    } catch (err) {
      if (requestId !== loadRequestId.current) return
      console.error('Failed to load reviews:', err)
      setError('تعذّر تحميل بيانات التقييمات والتعليقات. يرجى إعادة المحاولة.')
      setHasLoadError(true)
    } finally {
      if (requestId === loadRequestId.current) setLoading(false)
    }
  }, [user?.id, pendingPage, allPage])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleApprove = async (reviewId: string) => {
    setActionId(reviewId)

    try {
      await ratingsReviewsService.approveComment(reviewId)
      notify('تمت الموافقة على التعليق ونشره بنجاح ✨')
      await loadData()
    } catch (err) {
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
      await loadData()
    } catch (err) {
      console.error('Failed to reject review:', err)
      notify('حدث خطأ أثناء رفض التعليق')
    } finally {
      setActionId(null)
    }
  }

  const averageRating = summary ? Number(summary.averageRating) || 0 : 0
  const totalReviewsCount = summary
    ? summary.totalReviews
    : (allMeta?.total ?? allReviews.length)

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in pb-20">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
            <MessageSquare className="size-4" />
            إدارة آراء العميلات
          </span>

          <h1 className="mt-1 font-serif text-3xl font-bold text-foreground">
            التقييمات والتعليقات
          </h1>

          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            مراجعة التعليقات المعلقة بانتظار الموافقة أو الرفض، واستعراض كافة التقييمات.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading || !user?.id}
          className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
        >
          <RefreshCw
            className={`size-3.5 text-primary ${loading ? 'animate-spin' : ''}`}
          />
          <span>تحديث</span>
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-bold text-emerald-700 animate-in fade-in dark:bg-emerald-950/40 dark:text-emerald-400"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-700 animate-in fade-in dark:bg-rose-950/40 dark:text-rose-400"
        >
          <div className="flex items-center gap-2">
            <XCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>

          {hasLoadError && (
            <button
              type="button"
              onClick={loadData}
              disabled={loading || !user?.id}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-rose-300 px-3 py-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              إعادة المحاولة
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-2xl font-extrabold text-amber-500">
            {loading || hasLoadError || !summary
              ? '—'
              : averageRating.toFixed(1)}
          </div>

          <div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`size-4 ${!loading &&
                      !hasLoadError &&
                      summary &&
                      star <= Math.round(averageRating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-muted-foreground/30'
                    }`}
                />
              ))}
            </div>

            <p className="mt-1 text-xs font-bold text-foreground">
              إجمالي{' '}
              {loading || hasLoadError ? '—' : totalReviewsCount}{' '}
              تقييم معتمد
            </p>

            <p className="text-[11px] text-muted-foreground">
              التعليقات تظهر للعميلات فور اعتمادك لها
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-border bg-secondary/50 px-4 py-3 text-xs font-semibold">
          <Clock3 className="size-4 text-amber-600" />
          <span>
            {loading || hasLoadError ? '—' : (pendingMeta?.total ?? pendingReviews.length)}{' '}
            تعليقات بانتظار مراجعتك
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-border pb-2">
        <button
          type="button"
          onClick={() => { setActiveTab('PENDING'); setPendingPage(1) }}
          className={`flex items-center gap-2 border-b-2 px-4 pb-2.5 text-xs font-bold transition-all sm:text-sm ${activeTab === 'PENDING'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          <Clock3 className="size-4" />
          <span>التعليقات المعلقة</span>

          {!loading && !hasLoadError && (pendingMeta?.total ?? pendingReviews.length) > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
              {pendingMeta?.total ?? pendingReviews.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => { setActiveTab('ALL'); setAllPage(1) }}
          className={`flex items-center gap-2 border-b-2 px-4 pb-2.5 text-xs font-bold transition-all sm:text-sm ${activeTab === 'ALL'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          <Star className="size-4" />
          <span>
            جميع التقييمات والتعليقات (
            {loading || hasLoadError ? '—' : (allMeta?.total ?? allReviews.length)})
          </span>
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-xs font-medium text-muted-foreground">
            جاري تحميل البيانات...
          </p>
        </div>
      ) : hasLoadError ? null : activeTab === 'PENDING' ? (
        pendingReviews.length === 0 ? (
          <div className="space-y-3 rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center">
            <CheckCircle2 className="mx-auto size-10 text-emerald-500/70" />
            <p className="text-sm font-bold text-foreground">
              لا توجد تعليقات معلقة حالياً
            </p>
            <p className="text-xs text-muted-foreground">
              لقد قمت بمراجعة كافة التعليقات الواردة على خدماتك.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingReviews.map((rev) => {
              const customerName = rev.customer?.name || 'عميلة'
              const dateStr = new Date(rev.createdAt).toLocaleDateString(
                'ar-SA',
                {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                },
              )

              return (
                <div
                  key={rev.id}
                  className="space-y-4 rounded-3xl border border-amber-200 bg-card p-5 shadow-xs dark:border-amber-900/40"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-border/60 pb-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-xs font-bold text-primary">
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
                        <p className="text-sm font-bold text-foreground">
                          {customerName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {dateStr}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`size-4 ${star <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-muted-foreground/30'
                              }`}
                          />
                        ))}
                      </div>

                      <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                        معلق
                      </span>
                    </div>
                  </div>

                  {rev.comment ? (
                    <div className="rounded-2xl bg-secondary/40 p-4 text-xs leading-6 text-foreground sm:text-sm">
                      &ldquo;{rev.comment}&rdquo;
                    </div>
                  ) : (
                    <p className="text-xs italic text-muted-foreground">
                      (العميلة أرسلت تقييماً بالنجوم فقط بدون نص تعليق)
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleReject(rev.id)}
                      disabled={actionId !== null}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-300 bg-background px-4 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950/30"
                    >
                      {actionId === rev.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <XCircle className="size-3.5" />
                      )}
                      <span>رفض التعليق</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApprove(rev.id)}
                      disabled={actionId !== null}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md transition-all hover:bg-emerald-700 disabled:opacity-50"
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
      ) : allReviews.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center text-xs text-muted-foreground">
          لا توجد تقييمات مسجلة بعد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {allReviews.map((rev) => {
            const customerName = rev.customer?.name || 'عميلة'
            const dateStr = new Date(rev.createdAt).toLocaleDateString(
              'ar-SA',
              {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              },
            )

            return (
              <div
                key={rev.id}
                className="flex flex-col justify-between space-y-3 rounded-3xl border border-border bg-card p-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-xs font-bold text-primary">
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
                        <p className="text-xs font-bold text-foreground">
                          {customerName}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {dateStr}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`size-3.5 ${star <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-muted-foreground/30'
                            }`}
                        />
                      ))}
                    </div>
                  </div>

                  {rev.comment && (
                    <p className="rounded-xl bg-secondary/30 p-3 text-xs leading-5 text-muted-foreground">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[10px] font-semibold text-muted-foreground">
                  <span>حالة التعليق:</span>
                  <span
                    className={`rounded-full px-2 py-0.5 ${rev.commentStatus === 'APPROVED'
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
      )}
      {!loading && !hasLoadError && activeTab === 'PENDING' && <PaginationControls meta={pendingMeta} onPageChange={setPendingPage} />}
      {!loading && !hasLoadError && activeTab === 'ALL' && <PaginationControls meta={allMeta} onPageChange={setAllPage} />}
    </div>
  )
}
