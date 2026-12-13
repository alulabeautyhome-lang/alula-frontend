import type { PaginationMeta } from '@/lib/api/pagination'

export interface PrivacyPolicyVersion {
  id: string
  version: number
  content: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PrivacyPolicyList {
  items: PrivacyPolicyVersion[]
  meta: PaginationMeta
}
