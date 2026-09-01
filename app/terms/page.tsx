import { PageWrap } from '@/components/shared-components'
import { FileText, ShieldCheck, Scale, Info } from 'lucide-react'

export default function TermsPage() {
  const sections = [
    {
      icon: Info,
      title: 'مقدمة',
      content: 'مرحباً بك في منصة "العلا بيوتي هوم". باستخدامك لمنصتنا، فإنك توافقين على هذه الشروط والأحكام. تهدف المنصة إلى ربط العميلات بخبيرات التجميل المستقلات لتقديم خدمات العناية بالمنزل داخل مدينة العلا.'
    },
    {
      icon: ShieldCheck,
      title: 'سياسة الحجز والإلغاء',
      content: 'يمكن للعميلة إلغاء الحجز مجاناً قبل الموعد بـ 24 ساعة. في حالة الإلغاء المتأخر، قد يتم خصم نسبة من مبلغ الخدمة. تلتزم الخبيرة بالوصول في الوقت المحدد، وفي حال التأخير يحق للعميلة تقديم شكوى للإدارة.'
    },
    {
      icon: FileText,
      title: 'التزامات الخبيرة والعميلة',
      content: 'تلتزم الخبيرة بتقديم الخدمات باحترافية عالية واستخدام أدوات نظيفة ومعقمة. كما تلتزم العميلة بتوفير بيئة مناسبة للخبيرة لأداء عملها باحترام وتقدير متبادل.'
    },
    {
      icon: Scale,
      title: 'الدفع والرسوم',
      content: 'يتم الدفع عبر الطرق المتاحة في المنصة (البطاقات الائتمانية، مدى، Apple Pay) أو الدفع نقداً عند وصول الخبيرة إذا توفر ذلك الخيار. الأسعار المعروضة شاملة لضريبة القيمة المضافة ما لم يذكر خلاف ذلك.'
    }
  ]

  return (
    <PageWrap eyebrow="السياسات" title="الشروط والأحكام">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
          <p className="mb-10 text-sm leading-7 text-muted-foreground">
            تاريخ آخر تحديث: 1 أكتوبر 2024. يرجى قراءة الشروط والأحكام بعناية قبل استخدام المنصة.
          </p>

          <div className="space-y-8">
            {sections.map((section, idx) => (
              <div key={idx} className="group flex gap-4 sm:gap-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <section.icon className="size-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold">{section.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {section.content}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl bg-secondary p-6 text-center">
            <h4 className="font-semibold text-foreground">لديك استفسارات أخرى؟</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              فريق الدعم الفني متواجد لمساعدتك في أي وقت.
            </p>
            <button className="mt-4 rounded-full bg-background px-6 py-2.5 text-sm font-semibold shadow-sm transition-colors hover:text-primary">
              تواصل معنا
            </button>
          </div>
        </div>
      </div>
    </PageWrap>
  )
}
