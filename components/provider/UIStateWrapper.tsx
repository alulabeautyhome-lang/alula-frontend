'use client'

import React from 'react'
import { AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react'

interface LoadingProps {
  count?: number
}

export function LoadingSkeleton({ count = 3 }: LoadingProps) {
  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 rounded-3xl bg-muted/60" />
      ))}
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  icon?: React.FC<{ className?: string }>
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon: Icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card p-10 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-secondary/80 text-primary mb-4">
        {Icon ? <Icon className="size-8" /> : <AlertCircle className="size-8" />}
      </div>
      <h3 className="font-serif text-xl font-bold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs text-muted-foreground leading-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 rounded-2xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  message = 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6 text-center space-y-3">
      <AlertCircle className="size-8 text-destructive mx-auto" />
      <p className="text-xs font-bold text-destructive">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-destructive px-4 py-2 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90"
        >
          <RefreshCw className="size-3.5" />
          إعادة المحاولة
        </button>
      )}
    </div>
  )
}

export function ToastNotification({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground px-5 py-3 text-xs font-semibold text-background shadow-2xl animate-in slide-in-from-bottom-5">
      <CheckCircle2 className="size-4 text-success" />
      <span>{message}</span>
    </div>
  )
}
