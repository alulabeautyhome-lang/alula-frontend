'use client'

import { LockKeyhole } from 'lucide-react'

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 py-14 lg:px-10">
      <div className="w-full max-w-md rounded-[32px] border border-border bg-card p-8 shadow-xl">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <LockKeyhole className="size-8 text-primary" />
        </div>
        
        <h1 className="text-center font-serif text-2xl font-bold">كلمة مرور جديدة</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          الرجاء إدخال كلمة المرور الجديدة وتأكيدها.
        </p>

        <form className="mt-8 space-y-5" onSubmit={(e) => e.preventDefault()}>
          <div className="space-y-2">
            <label className="text-sm font-medium">كلمة المرور الجديدة</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full rounded-xl border border-border bg-background px-4 py-3.5 text-sm transition-colors focus:border-primary focus:outline-none" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">تأكيد كلمة المرور</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full rounded-xl border border-border bg-background px-4 py-3.5 text-sm transition-colors focus:border-primary focus:outline-none" 
            />
          </div>

          <button 
            type="submit" 
            className="mt-2 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
          >
            حفظ التغييرات
          </button>
        </form>
      </div>
    </div>
  )
}
