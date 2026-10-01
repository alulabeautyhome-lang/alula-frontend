import type { Metadata } from 'next'
import { ProviderContracts } from '@/components/provider/ProviderContracts'

export const metadata: Metadata = {
  title: 'العقود والاتفاقيات | العلا بيوتي هوم',
  description: 'إدارة وتوقيع العقود والاتفاقيات الخاصة بالخبيرة',
}

export default function ProviderContractsPage() {
  return <ProviderContracts />
}
