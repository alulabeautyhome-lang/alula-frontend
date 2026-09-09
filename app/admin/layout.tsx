import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin/AdminShell'

export const metadata: Metadata = {
  title: 'إدارة المنصة | العلا بيوتي هوم',
  description: 'لوحة إدارة منصة العلا بيوتي هوم',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>
}
