import Link from 'next/link'
import { Home, ArrowRight } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* Subtle background glow */}
      <div className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 size-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative w-full max-w-lg text-center space-y-6">
        {/* Large simple 404 */}
        <div className="relative inline-block">
          <span className="font-serif text-8xl sm:text-9xl font-black tracking-tight text-primary/15 select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="whitespace-nowrap text-xl sm:text-2xl font-bold text-foreground">
              الصفحة غير موجودة
            </span>
          </div>
        </div>

        {/* Short description */}
        <p className="text-sm sm:text-base text-muted-foreground max-w-sm mx-auto leading-relaxed">
          عذراً، لم نتمكن من العثور على الصفحة المطلوبة. قد تكون حُذفت أو نُقلت إلى عنوان آخر.
        </p>

        {/* Action button */}
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all active:scale-95"
          >
            <Home className="size-4" />
            <span>العودة إلى الرئيسية</span>
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-all active:scale-95"
          >
            <span>استعراض الخدمات</span>
            <ArrowRight className="size-4 rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  )
}
