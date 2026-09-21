'use client'

import React from 'react'
import { useAuth } from '@/lib/context/auth-context'
import { LayoutDashboard, CalendarDays, Briefcase, MapPin, User, Image as ImageIcon, Star } from 'lucide-react'
import Link from 'next/link'

export default function ProviderDashboardPage() {
  const { user } = useAuth()

  const quickLinks = [
    {
      href: '/provider/calendar',
      icon: CalendarDays,
      title: 'أوقات العمل',
      desc: 'إدارة أيام وساعات العمل الأسبوعية',
      color: 'text-blue-600 bg-blue-500/10',
    },
    {
      href: '/provider/services',
      icon: Briefcase,
      title: 'خدماتي',
      desc: 'إضافة وتعديل وتفعيل خدماتي',
      color: 'text-emerald-600 bg-emerald-500/10',
    },
    {
      href: '/provider/reviews',
      icon: Star,
      title: 'التقييمات والتعليقات',
      desc: 'مراجعة التعليقات المعلقة والموافقة أو الرفض عليها',
      color: 'text-amber-600 bg-amber-500/10',
    },
    {
      href: '/provider/areas',
      icon: MapPin,
      title: 'المدينة ومكان الخدمة',
      desc: 'تحديد المدينة وطريقة تقديم الخدمة',
      color: 'text-rose-600 bg-rose-500/10',
    },
    {
      href: '/provider/portfolio',
      icon: ImageIcon,
      title: 'معرض الأعمال',
      desc: 'رفع صور ومعرض نماذج أعمالك واستعراضها وحذفها',
      color: 'text-purple-600 bg-purple-500/10',
    },
    {
      href: '/provider/profile',
      icon: User,
      title: 'الملف الشخصي',
      desc: 'بيانات الخبيرة الشخصية والنبذة التعريفية',
      color: 'text-sky-600 bg-sky-500/10',
    },
  ]

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <span className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-2">
            <LayoutDashboard className="size-4" />
            لوحة تحكم الخبيرة
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mt-1">
            أهلاً بك، {user?.name} 👋
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            من هنا يمكنك إدارة كافة تفاصيل حسابك وخدماتك وأوقات عملك.
          </p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickLinks.map(link => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-start gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm hover:border-primary/40 hover:shadow-md transition-all group"
            >
              <div className={`rounded-2xl p-3 shrink-0 ${link.color}`}>
                <Icon className="size-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                  {link.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{link.desc}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
