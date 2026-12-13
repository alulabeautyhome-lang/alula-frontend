import { httpClient } from '@/lib/api/http/http.client'
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'
import type { PrivacyPolicyList, PrivacyPolicyVersion } from './privacy.type'

export async function getPrivacyVersions(params: PaginationParams = {}): Promise<PrivacyPolicyList> {
  const response = await httpClient.get<PrivacyPolicyList>('/privacy', { params: normalizePaginationParams(params) })
  return response.data
}

export async function createPrivacyVersion(content: string): Promise<PrivacyPolicyVersion> {
  const response = await httpClient.post<PrivacyPolicyVersion>('/privacy', { content })
  return response.data
}

export async function getCurrentPrivacyPolicy(): Promise<PrivacyPolicyVersion> {
  const response = await httpClient.get<PrivacyPolicyVersion>('/privacy/current')
  return response.data
}
