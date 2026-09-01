'use client'

import { useState } from 'react'
import Image from 'next/image'
import { PageWrap } from '@/components/shared-components'
import { User, Settings, CreditCard, Shield, MapPin, Bell, Plus, Trash2, Edit3, KeyRound, Smartphone, Globe, Moon } from 'lucide-react'

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('المعلومات الشخصية')

  const tabs = [
    { icon: User, label: 'المعلومات الشخصية' },
    { icon: MapPin, label: 'العناوين المحفوظة' },
    { icon: CreditCard, label: 'طرق الدفع' },
    { icon: Bell, label: 'الإشعارات' },
    { icon: Shield, label: 'الأمان والخصوصية' },
    { icon: Settings, label: 'الإعدادات' },
  ]

  return (
    <PageWrap eyebrow="حسابي" title="الملف الشخصي">
      <div className="grid gap-8 md:grid-cols-3">
        {/* Sidebar */}
        <div className="col-span-1 flex flex-col gap-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm text-center">
            <div className="relative mx-auto size-24 overflow-hidden rounded-full border-4 border-background shadow-md">
              <img src="/s1.png" alt="Profile" className="h-full w-full object-cover" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold">نورة محمد</h2>
            <p className="mt-1 text-sm text-muted-foreground">noura@example.com</p>
            <p className="text-sm text-muted-foreground">+966 50 123 4567</p>
            <button className="mt-6 w-full rounded-full bg-primary/10 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
              تعديل الصورة
            </button>
          </div>
          
          <div className="rounded-3xl border border-border bg-card shadow-sm overflow-hidden flex flex-col">
            {tabs.map((item, idx) => (
              <button 
                key={idx} 
                onClick={() => setActiveTab(item.label)}
                className={`flex w-full items-center gap-3 px-6 py-4 text-start text-sm transition-colors ${
                  activeTab === item.label 
                    ? 'bg-primary/5 font-semibold text-primary border-r-2 border-primary' 
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                <item.icon className="size-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-2">
          
          {/* Personal Info Tab */}
          {activeTab === 'المعلومات الشخصية' && (
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <h3 className="font-serif text-lg font-semibold border-b border-border pb-4 mb-6">تحديث المعلومات الشخصية</h3>
              <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">الاسم الأول</label>
                    <input type="text" defaultValue="نورة" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-primary focus:outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">اسم العائلة</label>
                    <input type="text" defaultValue="محمد" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-primary focus:outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">البريد الإلكتروني</label>
                  <input type="email" defaultValue="noura@example.com" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-primary focus:outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">رقم الجوال</label>
                  <input type="tel" defaultValue="+966 50 123 4567" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-left focus:border-primary focus:outline-none" dir="ltr" />
                </div>
                <div className="pt-4">
                  <button type="submit" className="rounded-2xl bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg">
                    حفظ التغييرات
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Saved Addresses Tab */}
          {activeTab === 'العناوين المحفوظة' && (
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
                <h3 className="font-serif text-lg font-semibold">العناوين المحفوظة</h3>
                <button className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
                  <Plus className="size-3.5" /> إضافة عنوان
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { title: 'المنزل', address: 'العلا، حي العزيزية، شارع الملك فهد، مبنى 12', primary: true },
                  { title: 'العمل', address: 'العلا، حي المطار، مجمع الأعمال، مكتب 4B', primary: false }
                ].map((addr, idx) => (
                  <div key={idx} className="flex items-start justify-between rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary/40">
                    <div className="flex gap-4">
                      <div className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <MapPin className="size-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{addr.title}</h4>
                          {addr.primary && <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-bold text-foreground">الأساسي</span>}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{addr.address}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 text-muted-foreground hover:text-primary"><Edit3 className="size-4" /></button>
                      <button className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Methods Tab */}
          {activeTab === 'طرق الدفع' && (
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
                <h3 className="font-serif text-lg font-semibold">طرق الدفع</h3>
                <button className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
                  <Plus className="size-3.5" /> إضافة بطاقة
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-inner">
                      <span className="text-xs font-bold italic">VISA</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">Visa تنتهي بـ 4242</h4>
                      <p className="text-xs text-muted-foreground">صلاحية 12/28</p>
                    </div>
                  </div>
                  <button className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-[#000] text-white shadow-inner">
                      <span className="text-xs font-bold">Apple Pay</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">Apple Pay</h4>
                      <p className="text-xs text-muted-foreground">مفعل</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'الإشعارات' && (
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <h3 className="font-serif text-lg font-semibold border-b border-border pb-4 mb-6">إعدادات الإشعارات</h3>
              <div className="space-y-6">
                {[
                  { title: 'إشعارات المواعيد', desc: 'تذكيرات قبل موعد الجلسة وتحديثات الحجز.', active: true },
                  { title: 'العروض الترويجية', desc: 'أحدث العروض والخصومات الخاصة من المنصة.', active: false },
                  { title: 'تنبيهات الأمان', desc: 'إشعارات عند تسجيل الدخول من جهاز جديد.', active: true },
                  { title: 'الرسائل التسويقية (SMS)', desc: 'استقبال العروض عبر الرسائل النصية.', active: false },
                ].map((notif, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm">{notif.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{notif.desc}</p>
                    </div>
                    <button className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notif.active ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
                      <span className={`inline-block size-4 transform rounded-full bg-white transition-transform ${notif.active ? '-translate-x-6' : '-translate-x-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'الأمان والخصوصية' && (
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <h3 className="font-serif text-lg font-semibold border-b border-border pb-4 mb-6">الأمان والخصوصية</h3>
              
              <div className="space-y-6">
                <div className="rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <KeyRound className="size-5 text-primary" />
                    <h4 className="font-semibold">تغيير كلمة المرور</h4>
                  </div>
                  <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">كلمة المرور الحالية</label>
                      <input type="password" placeholder="••••••••" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">كلمة المرور الجديدة</label>
                      <input type="password" placeholder="••••••••" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
                    </div>
                    <button className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90">
                      تحديث كلمة المرور
                    </button>
                  </form>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-3">
                    <Smartphone className="size-5 text-primary" />
                    <div>
                      <h4 className="font-semibold text-sm">المصادقة الثنائية (2FA)</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">إضافة طبقة حماية إضافية لحسابك.</p>
                    </div>
                  </div>
                  <button className="rounded-full bg-secondary px-4 py-2 text-xs font-semibold hover:bg-secondary/80">تفعيل</button>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'الإعدادات' && (
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <h3 className="font-serif text-lg font-semibold border-b border-border pb-4 mb-6">إعدادات التطبيق</h3>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-6">
                  <div className="flex items-center gap-3">
                    <Globe className="size-5 text-primary" />
                    <div>
                      <h4 className="font-semibold text-sm">لغة التطبيق</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">تغيير لغة الواجهة.</p>
                    </div>
                  </div>
                  <select className="rounded-xl border border-border bg-background px-4 py-2 text-sm focus:border-primary focus:outline-none">
                    <option>العربية</option>
                    <option>English</option>
                  </select>
                </div>

                <div className="flex items-center justify-between border-b border-border pb-6">
                  <div className="flex items-center gap-3">
                    <Moon className="size-5 text-primary" />
                    <div>
                      <h4 className="font-semibold text-sm">المظهر</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">تفعيل الوضع الليلي أو الفاتح.</p>
                    </div>
                  </div>
                  <select className="rounded-xl border border-border bg-background px-4 py-2 text-sm focus:border-primary focus:outline-none">
                    <option>فاتح (Light)</option>
                    <option>ليلي (Dark)</option>
                    <option>حسب النظام</option>
                  </select>
                </div>
                
                <div className="pt-2">
                  <button className="text-sm font-semibold text-destructive hover:underline">
                    حذف الحساب نهائياً
                  </button>
                  <p className="text-xs text-muted-foreground mt-1">بمجرد حذف الحساب لا يمكن استعادته.</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </PageWrap>
  )
}
