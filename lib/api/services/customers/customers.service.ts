import { httpClient } from '@/lib/api/http/http.client'
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'
import type { AdminCustomer, AdminCustomerDetails, AdminCustomersResponse } from './customers.type'

export async function getAdminCustomers(
  params: PaginationParams & { search?: string; isActive?: boolean } = {},
): Promise<AdminCustomersResponse> {
  const response = await httpClient.get<AdminCustomersResponse>('/users/admin/customers', {
    params: {
      ...normalizePaginationParams({ page: params.page, limit: 20 }),
      ...(params.search?.trim() ? { search: params.search.trim() } : {}),
      ...(params.isActive !== undefined ? { isActive: String(params.isActive) } : {}),
    },
  })
  return response.data
}

export async function getAdminCustomer(id: string): Promise<AdminCustomerDetails> {
  const response = await httpClient.get<AdminCustomerDetails>(`/users/admin/customers/${id}`)
  return response.data
}

export async function setAdminCustomerActive(id: string, isActive: boolean): Promise<AdminCustomer> {
  const response = await httpClient.patch<AdminCustomer>(`/users/admin/customers/${id}/status`, { isActive })
  return response.data
}
