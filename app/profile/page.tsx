'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function ProfileRootPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/profile/personal')
  }, [router])

  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="size-8 animate-spin text-primary" />
    </div>
  )
}
