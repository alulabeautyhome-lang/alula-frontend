'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useProviderStore } from '@/lib/providers/provider-context'
import { Clock, CheckCircle2, XCircle, ShieldAlert, LogOut, Home, Sparkles, MapPin, Phone, Mail } from 'lucide-react'

export default function ProviderPendingPage() {
  const router = useRouter()
  const { provider, setProviderStatus } = useProviderStore()

  const handleLogout = () => {
    router.push('/')
  }

  const handleDemoApprove = () => {
    setProviderStatus('approved')
    router.push('/provider/dashboard')
  }

  return (
    <div className="relative min-h-[85vh] flex items-center justify-center p-4 sm:p-6">
      {/* Background Ornaments */}
      <div className="pointer-events-none absolute -top-20 start-1/2 size-[500px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative w-full max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-xl text-center space-y-6">
        {/* Status Icon */}
        <div className="relative mx-auto size-24">
          <div className="grid size-24 place-items-center rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-inner">
            <Clock className="size-12 animate-pulse" />
          </div>
        </div>

        {/* Title */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-3.5 py-1 text-xs font-bold text-amber-700">
            حالة الطلب: قيد المراجعة
          </span>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-foreground">
            حسابك قيد المراجعة
          </h1>
          <p className="mt-2.5 max-w-md mx-auto text-xs sm:text-sm text-muted-foreground leading-7">
            تم استلام بياناتك بنجاح، وسيتم مراجعة طلب الانضمام من قبل إدارة المنصة. سيتم تفعيل حسابك بعد الموافقة.
          </p>
        </div>

        {/* Basic Account Summary Box */}
        <div className="rounded-2xl border border-border bg-muted/30 p-5 text-start space-y-3 text-xs">
          <h3 className="font-bold text-foreground border-b border-border pb-2 flex items-center justify-between">
            <span>تفاصيل حساب الطلب</span>
            <span className="text-[11px] text-muted-foreground font-normal">تاريخ التقديم: {provider.createdAt}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-muted-foreground block text-[11px]">اسم الخبيرة:</span>
              <span className="font-bold text-foreground">{provider.name}</span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">البريد الإلكتروني:</span>
              <span className="font-semibold text-foreground">{provider.email}</span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">رقم الجوال:</span>
              <span className="font-semibold text-foreground">{provider.phone}</span>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">المدينة والتغطية:</span>
              <span className="font-semibold text-foreground">{provider.cityName} ({provider.serviceAreas.length} مناطق)</span>
            </div>
          </div>
        </div>

        {/* Interactive Demo Action for Reviewing */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs text-primary space-y-2 text-start">
          <p className="font-bold flex items-center gap-1.5">
            <Sparkles className="size-4" />
            اختبار نموذج النظام (Demo Controls)
          </p>
          <p className="text-[11px] text-primary/80">
            يمكنك محاكاة موافقة الإدارة وتفعيل الحساب فوراً للانتقال إلى لوحة تحكم الخبيرة:
          </p>
          <button
            onClick={handleDemoApprove}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-all"
          >
            <CheckCircle2 className="size-4" />
            تفعيل الحساب والانتقال للوحة التحكم (موافقة تجريبية)
          </button>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => router.push('/')}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-border py-3 text-xs font-bold hover:bg-muted transition-colors"
          >
            <Home className="size-4" />
            العودة للرئيسية
          </button>

          <button
            onClick={handleLogout}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 py-3 text-xs font-bold hover:bg-rose-100 transition-colors"
          >
            <LogOut className="size-4" />
            تسجيل الخروج
          </button>
        </div>
      </div>
    </div>
  )
}
