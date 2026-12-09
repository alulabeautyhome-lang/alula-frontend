import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  Clock,
  MapPin,
  ArrowRight,
  Star,
  Home,
  CheckCircle2,
} from 'lucide-react'
import { PageWrap } from '@/components/shared-components'
// test
export const metadata: Metadata = {
  title: 'عن المنصة | العلا بيوتي هوم',
  description:
    'تعرفي على منصة العلا بيوتي هوم، وجهتك الأولى لربط العميلات بأفضل خبيرات التجميل والعناية المنزلية في العلا.',
}

export default function AboutPage() {
  const values = [
    {
      icon: Home,
      title: 'الراحة والخصوصية',
      description:
        'خدمات عناية وتجميل متكاملة تصلك مباشرة إلى منزلك، لتستمتعي بتجربة مريحة ومصممة خصيصاً لتناسب وقتك وخصوصيتك.',
    },
    {
      icon: ShieldCheck,
      title: 'خبيرات موثوقات',
      description:
        'نحرص على ربطك بنخبة من خبيرات التجميل المستقلات في العلا، واللواتي يمتلكن الخبرة والشغف لتقديم أفضل مستويات الخدمة.',
    },
    {
      icon: Clock,
      title: 'مرونة وسهولة الحجز',
      description:
        'تجربة رقمية واضحة وميسرة تتيح لك اختيار الخدمة المناسبة والوقت الملائم لجدولك دون الحاجة للانتظار في الصالونات.',
    },
    {
      icon: HeartHandshake,
      title: 'دعم الكفاءات المحلية',
      description:
        'نفخر بتمكين خبيرات التجميل في محافظة العلا وإبراز مهاراتهن وتسهيل وصول العميلات إليهن باحترافية وأمان.',
    },
  ]

  const highlights = [
    'ربط مباشر بين العميلة والخبيرة المستقلة داخل العلا',
    'استعراض واضح لتفاصيل الخدمات والأسعار وسنوات الخبرة',
    'متابعة لحظية ومباشرة لحالة الحجوزات والزيارات المنزلية',
    'الالتزام بأعلى معايير النظافة والاحترافية في تقديم الخدمة',
  ]

  return (
    <PageWrap eyebrow="عن المنصة" title="جمالكِ في راحة منزلكِ">
      <div className="mx-auto max-w-5xl space-y-12">
        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -start-20 -top-20 size-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -end-20 size-72 rounded-full bg-accent/15 blur-3xl" />

          <div className="relative space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary">
              <Sparkles className="size-3.5" />
              <span>منصة الجمال الأولى في العلا</span>
            </div>

            <h2 className="font-serif text-2xl font-bold leading-snug sm:text-3xl text-foreground">
              نصلكِ بأمهر خبيرات التجميل والعناية، لتعيشي تجربة راقية دون مغادرة منزلك
            </h2>

            <p className="text-sm leading-8 text-muted-foreground sm:text-base sm:leading-8">
              انطلقت منصة <strong className="font-semibold text-foreground">«العلا بيوتي هوم»</strong> برؤية واضحة: إعادة صياغة تجربة العناية الشخصية والتجميل في محافظة العلا التاريخية. نحن نوفر منصة ذكية وموثوقة تجمع العميلات الراغبات في الحصول على خدمات منزلية راقية مع خبيرات التجميل المحترفات، لنقدم لك الراحة والخصوصية والجودة العالية تحت سقف واحد.
            </p>
          </div>
        </div>

        {/* Our Purpose & Mission */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-4">
            <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="size-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-foreground">رسالتنا</h3>
            <p className="text-sm leading-7 text-muted-foreground">
              تيسير وصول كل امرأة في العلا إلى خدمات تجميلية استثنائية تناسب ذوقها، مع تمكين الكفاءات النسائية المحلية في مجال التجميل وتوفير بيئة عمل مرنة واحترافية تدعم نموهن واستقلاليتهن.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-4">
            <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MapPin className="size-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-foreground">من قلب العلا</h3>
            <p className="text-sm leading-7 text-muted-foreground">
              صُممت المنصة خصيصاً لتلبي احتياجات مجتمع العلا وأحيائها ومراكزها، لنكون حلقة الوصل المباشرة التي تقرب المسافات وتضمن وصول الخدمة بأعلى معايير الدقة والالتزام.
            </p>
          </div>
        </div>

        {/* Values Grid */}
        <div className="space-y-6">
          <div className="text-center sm:text-start">
            <p className="text-xs font-bold tracking-[0.16em] text-primary">قيمنا ومميزاتنا</p>
            <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl text-foreground">
              لماذا العلا بيوتي هوم؟
            </h3>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {values.map((v, i) => (
              <div
                key={i}
                className="group rounded-3xl border border-border bg-card p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-8"
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <v.icon className="size-6" />
                </div>
                <h4 className="mt-5 font-serif text-lg font-bold text-foreground">{v.title}</h4>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{v.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Highlights */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm">
          <h3 className="font-serif text-xl font-bold text-foreground mb-6">
            ما نلتزم به تجاه عميلاتنا وخبيراتنا
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle2 className="size-5 shrink-0 text-primary mt-0.5" />
                <span className="text-sm leading-6 text-foreground/90">{h}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA section */}
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8 text-center sm:p-12">
          <h3 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            جاهزة لتجربة جمال منزلية فريدة؟
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
            تصفحي خدماتنا المتنوعة أو استكشفي ملفات الخبيرات المتميزات في العلا واختاري ما يناسبك اليوم.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95"
            >
              <span>استعراض الخدمات</span>
              <ArrowRight className="size-4 rotate-180" />
            </Link>
            <Link
              href="/providers"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-all hover:bg-secondary active:scale-95"
            >
              <span>استكشاف الخبيرات</span>
            </Link>
          </div>
        </div>
      </div>
    </PageWrap>
  )
}
