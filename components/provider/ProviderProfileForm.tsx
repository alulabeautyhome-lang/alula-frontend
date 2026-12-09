'use client'

import React, { useState } from 'react'
import { Provider } from '@/lib/mock/types'
import {
  User,
  Phone,
  Mail,
  Award,
  Sparkles,
  MapPin,
  Clock,
  ImageIcon,
  Save,
  Upload,
  CheckCircle2,
} from 'lucide-react'

interface ProviderProfileFormProps {
  provider: Provider
  onSave: (updated: Partial<Provider>) => void
}

export function ProviderProfileForm({ provider, onSave }: ProviderProfileFormProps) {
  const [activeTab, setActiveTab] = useState<'personal' | 'portfolio'>('personal')

  // Form states
  const [name, setName] = useState(provider.name)
  const [email, setEmail] = useState(provider.email)
  const [phone, setPhone] = useState(provider.phone)
  const [bio, setBio] = useState(provider.bio)
  const [experience, setExperience] = useState(provider.experience)
  const [portfolio, setPortfolio] = useState<string[]>(provider.portfolio || [])

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ name, email, phone, bio, experience, portfolio })
  }

  const handleAddSamplePortfolio = () => {
    const samples = ['/مكياج.jpg', '/شعر.jpg', '/عناية باالجسم.jpg', '/حنا.jpg']
    const nextSample = samples[portfolio.length % samples.length]
    setPortfolio([...portfolio, nextSample])
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-primary/30 bg-secondary">
          {provider.image ? (
            <img src={provider.image} alt={provider.name} className="h-full w-full object-cover" />
          ) : (
            <User className="size-10 text-primary" />
          )}
          <button className="absolute bottom-0 inset-x-0 bg-foreground/60 py-1 text-center text-2xs text-primary-foreground hover:bg-foreground/80">
            تغيير
          </button>
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-start">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-2xl font-bold">{provider.name}</h2>
            <span className="rounded-full bg-success/10 border border-success/20 px-2.5 py-0.5 text-xs font-semibold text-success">
              معتمدة
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{provider.cityName} • {provider.experience}</p>
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span>⭐ {provider.rating} ({provider.reviewsCount} تقييم)</span>
            <span>📍 {provider.serviceAreas.length} مناطق مخدومة</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-card rounded-2xl p-1.5 gap-2 shadow-xs">
        <button
          onClick={() => setActiveTab('personal')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'personal'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          المعلومات الشخصية والمهنية
        </button>
        <button
          onClick={() => setActiveTab('portfolio')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'portfolio'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          معرض الأعمال والشهادات ({portfolio.length})
        </button>
      </div>

      {/* Form Content */}
      {activeTab === 'personal' ? (
        <form onSubmit={handleSavePersonal} className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-card py-3.5 ps-10 pe-4 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">رقم الجوال</label>
              <div className="relative">
                <Phone className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  dir="ltr"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-card py-3.5 ps-10 pe-4 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-card py-3.5 ps-10 pe-4 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">سنوات الخبرة</label>
              <div className="relative">
                <Award className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={experience}
                  onChange={e => setExperience(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-card py-3.5 ps-10 pe-4 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">نبذة تعريفية بالخبيرة</label>
            <textarea
              rows={4}
              value={bio}
              onChange={e => setBio(e.target.value)}
              className="w-full rounded-2xl border border-border bg-card p-4 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-md"
          >
            <Save className="size-4" />
            حفظ التغييرات
          </button>
        </form>
      ) : (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-lg font-bold">صور المعرض والحافظة</h4>
            <button
              onClick={handleAddSamplePortfolio}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-secondary/60 px-4 py-2 text-xs font-semibold hover:bg-secondary"
            >
              <Upload className="size-3.5 text-primary" />
              إضافة صورة جديدة
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {portfolio.map((img, i) => (
              <div key={i} className="relative group aspect-square rounded-2xl overflow-hidden border border-border">
                <img src={img} alt={`عمل ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  onClick={() => setPortfolio(portfolio.filter((_, idx) => idx !== i))}
                  className="absolute top-2 end-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
