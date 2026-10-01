import type { Metadata } from 'next'
import { AdminContractsManagement } from '@/components/admin/AdminContractsManagement'

export const metadata: Metadata = {
  title: 'إدارة العقود والاتفاقيات | العلا بيوتي هوم',
  description: 'إدارة عقود الخبيرات ورفع ملفات PDF وصلاحيات التوقيع',
}

export default function AdminContractsPage() {
  return <AdminContractsManagement />
}
